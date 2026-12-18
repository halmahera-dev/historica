"use client";

import type { ReactNode } from "react";

import { useState } from "react";

import { Badge } from "@workspace/ui/components/badge";
import { cn } from "@workspace/ui/lib/utils";

import { usePlayback, useView } from "./playback";
import {
  VisualPanel,
  formatYear,
  isRecord,
  readArray,
  readBoolean,
  readNumber,
  readText,
  staggerClass,
} from "./shared";

interface TimelineEvent {
  readonly label: string;
  readonly title: string;
  readonly detail?: string;
  readonly highlight: boolean;
}

interface LifespanItem {
  readonly name: string;
  readonly start: number;
  readonly end: number;
  readonly label?: string;
  readonly highlight: boolean;
}

function parseTimelineEvent(raw: unknown): TimelineEvent | null {
  if (!isRecord(raw)) {
    return null;
  }
  const label = readText(raw["label"]);
  const title = readText(raw["title"]);
  if (!label || !title) {
    return null;
  }
  return {
    label,
    title,
    detail: readText(raw["detail"]),
    highlight: readBoolean(raw["highlight"]),
  };
}

function parseLifespan(raw: unknown): LifespanItem | null {
  if (!isRecord(raw)) {
    return null;
  }
  const name = readText(raw["name"]);
  const start = readNumber(raw["start"]);
  const end = readNumber(raw["end"]);
  if (!name || start === undefined || end === undefined) {
    return null;
  }
  return {
    name,
    start: Math.min(start, end),
    end: Math.max(start, end),
    label: readText(raw["label"]),
    highlight: readBoolean(raw["highlight"]),
  };
}

const trackWidth = 600;
const trackPadX = 36;
const spanAxisX = 160;
const spanBarWidth = 420;
const spanRowHeight = 38;
const spanTopOffset = 22;

function sharedWindow(spans: readonly LifespanItem[]): {
  readonly start: number;
  readonly end: number;
} | null {
  const start = Math.max(...spans.map((span) => span.start));
  const end = Math.min(...spans.map((span) => span.end));
  return start < end ? { start, end } : null;
}

function computeOverlap(spans: readonly LifespanItem[]): {
  readonly start: number;
  readonly end: number;
} | null {
  const highlighted = spans.filter((span) => span.highlight);
  const compared = highlighted.length >= 2 ? highlighted : spans;
  return compared.length >= 2 ? sharedWindow(compared) : null;
}

const eventMs = 900;

/** Interactive timeline scrubber with chronological event milestones. */
export function TimelineView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const events = readArray(props["events"], parseTimelineEvent);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const playback = usePlayback(events.length, eventMs);
  const activeIndex =
    selectedIndex !== null && selectedIndex < events.length ? selectedIndex : playback.step;
  const pick = (index: number): void => {
    setSelectedIndex(index);
    playback.finish();
  };
  const usableWidth = trackWidth - trackPadX * 2;
  const progress = activeIndex / Math.max(1, events.length - 1);

  return (
    <VisualPanel
      title={title}
      view={playback}
      action={
        events.length > 0 ? (
          <Badge variant="secondary">
            <span className="tabular-nums">{`${events.length} milestones`}</span>
          </Badge>
        ) : null
      }
    >
      {events.length > 1 ? (
        <div className="rounded-3xl bg-accent px-3 py-2.5">
          <svg
            viewBox={`0 0 ${trackWidth} 52`}
            role="img"
            aria-label={title ?? "Timeline scrubber"}
            fill="none"
            className="w-full"
          >
            <line
              x1={trackPadX}
              y1={26}
              x2={trackWidth - trackPadX}
              y2={26}
              stroke="currentColor"
              strokeWidth="2"
              className="text-muted-foreground"
              opacity="0.28"
            />
            <line
              x1={trackPadX}
              y1={26}
              x2={trackWidth - trackPadX}
              y2={26}
              stroke="currentColor"
              strokeWidth="2.5"
              className="text-brand-text track-fill"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - progress}
            />
            {events.map((event, index) => {
              const x = trackPadX + (index / Math.max(1, events.length - 1)) * usableWidth;
              const active = index === activeIndex;
              return (
                <g
                  key={`${event.label}-${index}`}
                  onClick={() => pick(index)}
                  className="cursor-pointer"
                >
                  <circle cx={x} cy={26} r={14} fill="transparent" />
                  {active ? (
                    <circle
                      cx={x}
                      cy={26}
                      r={10}
                      fill="currentColor"
                      opacity="0.18"
                      className="text-brand"
                    />
                  ) : null}
                  <circle
                    cx={x}
                    cy={26}
                    r={active ? 5 : event.highlight ? 4 : 3.2}
                    className={active || event.highlight ? "text-brand-text" : "text-foreground"}
                    fill={active ? "currentColor" : "var(--card)"}
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </g>
              );
            })}
          </svg>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        {events.map((event, index) => {
          const active = index === activeIndex;
          return (
            <button
              key={`${event.label}-${event.title}-${index}`}
              type="button"
              onClick={() => pick(index)}
              className={cn(
                "flex w-full pressable items-start gap-3 rounded-2xl px-3 py-2 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                active ? "bg-surface-raised" : "hover:bg-accent",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
                  active || event.highlight
                    ? "bg-brand/12 text-brand-text"
                    : "bg-accent text-muted-foreground",
                )}
              >
                {event.label}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-sm font-medium text-foreground">{event.title}</span>
                {event.detail ? (
                  <span className="type-caption text-muted-foreground">{event.detail}</span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </VisualPanel>
  );
}

/** Shared chronological axis comparing spans, eras, reigns, or overlapping lifespans. */
export function LifespansView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const unit = readText(props["unit"]);
  const spans = readArray(props["spans"], parseLifespan);
  const view = useView();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (spans.length === 0) {
    return (
      <VisualPanel title={title}>
        <div className="h-24 rounded-2xl bg-accent" />
      </VisualPanel>
    );
  }

  const rawMin = Math.min(...spans.map((span) => span.start));
  const rawMax = Math.max(...spans.map((span) => span.end));
  const totalRange = Math.max(1, rawMax - rawMin);
  const overlap = computeOverlap(spans);
  const height = spanTopOffset + spans.length * spanRowHeight + 28;
  const toX = (year: number): number => spanAxisX + ((year - rawMin) / totalRange) * spanBarWidth;

  const overlapYears = overlap ? Math.round(overlap.end - overlap.start) : 0;
  const activeSpan =
    selectedIndex !== null && selectedIndex < spans.length ? spans[selectedIndex] : null;

  const badgeText = overlap
    ? `Overlap: ${formatYear(overlap.start)} - ${formatYear(overlap.end)} (${overlapYears} yrs)`
    : spans.length >= 2
      ? "No overlap"
      : `${Math.round(rawMax - rawMin)} yrs`;

  return (
    <VisualPanel
      title={title}
      view={view}
      action={
        <Badge variant={overlap ? "brand" : "secondary"}>
          <span className="tabular-nums">{badgeText}</span>
        </Badge>
      }
    >
      <div className="overflow-hidden rounded-3xl bg-accent px-3 py-3">
        <svg
          viewBox={`0 0 600 ${height}`}
          role="img"
          aria-label={title ?? "Lifespans chart"}
          className="w-full"
        >
          {overlap ? (
            <g className="text-brand-text">
              <rect
                x={toX(overlap.start)}
                y={8}
                width={Math.max(2, toX(overlap.end) - toX(overlap.start))}
                height={height - 34}
                rx={6}
                fill="currentColor"
                opacity="0.08"
              />
              <line
                x1={toX(overlap.start)}
                y1={8}
                x2={toX(overlap.start)}
                y2={height - 26}
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="2 4"
                opacity="0.65"
              />
              <line
                x1={toX(overlap.end)}
                y1={8}
                x2={toX(overlap.end)}
                y2={height - 26}
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="2 4"
                opacity="0.65"
              />
            </g>
          ) : null}

          {spans.map((span, index) => {
            const y = spanTopOffset + index * spanRowHeight;
            const x1 = toX(span.start);
            const x2 = toX(span.end);
            const width = Math.max(8, x2 - x1);
            const active = selectedIndex === index;
            const accented = active || span.highlight;
            return (
              <g
                key={`${span.name}-${index}`}
                onClick={() => setSelectedIndex(active ? null : index)}
                className="cursor-pointer"
              >
                <text
                  x={10}
                  y={y + 13}
                  fill="currentColor"
                  className={cn(
                    "text-xs font-medium",
                    accented ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {span.name.length > 20 ? `${span.name.slice(0, 19)}..` : span.name}
                </text>
                <rect
                  x={spanAxisX}
                  y={y + 4}
                  width={spanBarWidth}
                  height={10}
                  rx={5}
                  fill="currentColor"
                  opacity="0.08"
                  className="text-muted-foreground"
                />
                <rect
                  x={x1}
                  y={y + 2}
                  width={width}
                  height={14}
                  rx={7}
                  fill="currentColor"
                  opacity={accented ? 0.92 : 0.42}
                  className={cn(
                    "bar-wipe",
                    staggerClass(index),
                    accented ? "text-brand-text" : "text-chart-2",
                  )}
                />
              </g>
            );
          })}

          <g className="text-muted-foreground" fill="currentColor">
            <text x={spanAxisX} y={height - 6} className="text-xs tabular-nums" opacity="0.8">
              {formatYear(rawMin)}
            </text>
            <text
              x={spanAxisX + spanBarWidth / 2}
              y={height - 6}
              textAnchor="middle"
              className="text-xs tabular-nums"
              opacity="0.7"
            >
              {unit ?? formatYear((rawMin + rawMax) / 2)}
            </text>
            <text
              x={spanAxisX + spanBarWidth}
              y={height - 6}
              textAnchor="end"
              className="text-xs tabular-nums"
              opacity="0.8"
            >
              {formatYear(rawMax)}
            </text>
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap gap-2">
        {spans.map((span, index) => {
          const active = selectedIndex === index;
          const duration = Math.round(span.end - span.start);
          const label = span.label ?? `${formatYear(span.start)} - ${formatYear(span.end)}`;
          return (
            <button
              key={`${span.name}-chip-${index}`}
              type="button"
              onClick={() => setSelectedIndex(active ? null : index)}
              className={cn(
                "inline-flex pressable items-center gap-2 rounded-full px-3 py-1 text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                active || span.highlight
                  ? "bg-brand/12 text-brand-text inset-ring-1 inset-ring-brand/24"
                  : "bg-surface-raised text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="font-medium">{span.name}</span>
              <span className="tabular-nums">{`${label} (${duration} yrs)`}</span>
            </button>
          );
        })}
      </div>

      {activeSpan ? (
        <p className="type-caption text-muted-foreground tabular-nums">
          {`${activeSpan.name}: ${formatYear(activeSpan.start)} to ${formatYear(activeSpan.end)} (${Math.round(activeSpan.end - activeSpan.start)} years)`}
        </p>
      ) : null}
    </VisualPanel>
  );
}
