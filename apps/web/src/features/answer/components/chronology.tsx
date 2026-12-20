"use client";

import type { ReactNode } from "react";

import { useState } from "react";

import { Badge } from "@workspace/ui/components/badge";
import { cn } from "@workspace/ui/lib/utils";

import type { IconName } from "@workspace/answer/spec";

import { HistoryIcon, readIcon } from "./icons";
import { usePlayback, useView } from "./playback";
import {
  DetailBar,
  VisualPanel,
  formatYear,
  isRecord,
  readArray,
  readBoolean,
  readNumber,
  readText,
  staggerClass,
} from "./shared";

type DateCertainty = "exact" | "approx" | "disputed";

interface TimelineEvent {
  readonly label: string;
  readonly title: string;
  readonly detail?: string;
  readonly highlight: boolean;
  readonly certainty: DateCertainty;
  readonly icon?: IconName;
}

interface LifespanItem {
  readonly name: string;
  readonly start: number;
  readonly end: number;
  readonly label?: string;
  readonly highlight: boolean;
  readonly certainty: DateCertainty;
}

function parseCertainty(raw: unknown): DateCertainty {
  if (raw === "approx" || raw === "disputed") {
    return raw;
  }
  return "exact";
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
    certainty: parseCertainty(raw["certainty"]),
    icon: readIcon(raw["icon"]),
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
    certainty: parseCertainty(raw["certainty"]),
  };
}

const trackWidth = 600;
const trackPadX = 36;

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
  const hasUncertain = events.some((event) => event.certainty !== "exact");
  const hasIcons = events.some((event) => event.icon !== undefined);
  const trackY = hasIcons ? 44 : 26;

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
            viewBox={`0 0 ${trackWidth} ${trackY + 26}`}
            role="img"
            aria-label={title ?? "Timeline scrubber"}
            fill="none"
            className="w-full"
          >
            <line
              x1={trackPadX}
              y1={trackY}
              x2={trackWidth - trackPadX}
              y2={trackY}
              stroke="currentColor"
              strokeWidth="2"
              className="text-muted-foreground"
              opacity="0.28"
            />
            <line
              x1={trackPadX}
              y1={trackY}
              x2={trackWidth - trackPadX}
              y2={trackY}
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
                  <circle cx={x} cy={trackY} r={14} fill="transparent" />
                  {event.icon ? (
                    <HistoryIcon
                      name={event.icon}
                      size={18}
                      x={x - 9}
                      y={trackY - 38}
                      className={
                        active || event.highlight ? "text-brand-text" : "text-muted-foreground"
                      }
                    />
                  ) : null}
                  {active ? (
                    <circle
                      cx={x}
                      cy={trackY}
                      r={10}
                      fill="currentColor"
                      opacity="0.18"
                      className="text-brand"
                    />
                  ) : null}
                  <circle
                    cx={x}
                    cy={trackY}
                    r={active ? 5 : event.highlight ? 4 : 3.2}
                    className={active || event.highlight ? "text-brand-text" : "text-foreground"}
                    fill={active && event.certainty === "exact" ? "currentColor" : "var(--card)"}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeDasharray={event.certainty === "exact" ? undefined : "2.2 1.8"}
                  />
                </g>
              );
            })}
          </svg>
          {hasUncertain ? (
            <div className="flex items-center justify-end gap-3 px-2 pt-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <span aria-hidden className="size-2 rounded-full bg-foreground" />
                Exact
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  aria-hidden
                  className="size-2 rounded-full border border-dashed border-foreground"
                />
                Approx or disputed
              </span>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        {events.map((event, index) => {
          const active = index === activeIndex;
          return (
            <button
              key={`${event.label}-${event.title}-${index}`}
              type="button"
              aria-pressed={active}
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
                <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                  {event.icon ? (
                    <HistoryIcon
                      name={event.icon}
                      size={14}
                      className={cn(
                        "shrink-0",
                        active || event.highlight ? "text-brand-text" : "text-muted-foreground",
                      )}
                    />
                  ) : null}
                  {event.title}
                </span>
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
  const toPercent = (year: number): number => ((year - rawMin) / totalRange) * 100;

  const overlapYears = overlap ? Math.round(overlap.end - overlap.start) : 0;
  const highlightedIndex = spans.findIndex((span) => span.highlight);
  const defaultIndex = highlightedIndex >= 0 ? highlightedIndex : 0;
  const activeIndex =
    selectedIndex !== null && selectedIndex < spans.length ? selectedIndex : defaultIndex;
  const activeSpan = spans[activeIndex];

  const badgeText = overlap
    ? `Overlap: ${formatYear(overlap.start)} - ${formatYear(overlap.end)} (${overlapYears} yrs)`
    : spans.length >= 2
      ? "No overlap"
      : `${Math.round(rawMax - rawMin)} yrs`;

  const activeRange = activeSpan
    ? `${formatYear(activeSpan.start)} - ${formatYear(activeSpan.end)}`
    : undefined;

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
      <div className="flex flex-col gap-2 rounded-3xl bg-accent p-3.5">
        <div className="flex flex-col gap-2">
          {spans.map((span, index) => {
            const left = toPercent(span.start) * 4;
            const width = Math.max(8, (toPercent(span.end) - toPercent(span.start)) * 4);
            const overlapLeft = overlap ? toPercent(overlap.start) * 4 : 0;
            const overlapWidth = overlap
              ? Math.max(4, (toPercent(overlap.end) - toPercent(overlap.start)) * 4)
              : 0;
            const active = index === activeIndex;
            const accented = active || span.highlight;
            return (
              <button
                key={`${span.name}-${index}`}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedIndex(index)}
                onMouseEnter={() => setSelectedIndex(index)}
                onFocus={() => setSelectedIndex(index)}
                className="flex pressable flex-col gap-1 rounded-xl px-1.5 py-1 text-left transition-colors outline-none hover:bg-card/50 focus-visible:ring-3 focus-visible:ring-ring/40 sm:flex-row sm:items-center sm:gap-3"
              >
                <span
                  className={cn(
                    "truncate text-xs font-medium sm:w-36 sm:shrink-0",
                    accented ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {span.name}
                </span>
                <svg
                  viewBox="0 0 400 16"
                  preserveAspectRatio="none"
                  aria-hidden
                  className="h-4 w-full sm:flex-1"
                >
                  {span.certainty === "approx" ? (
                    <defs>
                      <linearGradient id={`fuzzy-${index}`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="currentColor" stopOpacity="0.15" />
                        <stop offset="18%" stopColor="currentColor" stopOpacity="1" />
                        <stop offset="82%" stopColor="currentColor" stopOpacity="1" />
                        <stop offset="100%" stopColor="currentColor" stopOpacity="0.15" />
                      </linearGradient>
                    </defs>
                  ) : null}
                  <rect
                    x={0}
                    y={3}
                    width={400}
                    height={10}
                    rx={5}
                    fill="currentColor"
                    opacity="0.08"
                    className="text-foreground"
                  />
                  {overlap ? (
                    <rect
                      x={overlapLeft}
                      y={0}
                      width={overlapWidth}
                      height={16}
                      rx={3}
                      fill="currentColor"
                      opacity="0.14"
                      className="text-brand-text"
                    />
                  ) : null}
                  <rect
                    x={left}
                    y={2}
                    width={width}
                    height={12}
                    rx={6}
                    fill={
                      span.certainty === "approx"
                        ? `url(#fuzzy-${index})`
                        : span.certainty === "disputed"
                          ? "none"
                          : "currentColor"
                    }
                    stroke={span.certainty === "disputed" ? "currentColor" : undefined}
                    strokeWidth={span.certainty === "disputed" ? 2 : undefined}
                    strokeDasharray={span.certainty === "disputed" ? "6 4" : undefined}
                    opacity={accented ? 0.92 : 0.48}
                    className={cn(
                      "bar-wipe",
                      staggerClass(index),
                      accented ? "text-brand-text" : "text-chart-2",
                    )}
                  />
                </svg>
              </button>
            );
          })}
        </div>

        <div className="flex pt-1 sm:gap-3">
          <div className="hidden sm:block sm:w-36 sm:shrink-0" />
          <div className="flex flex-1 items-baseline justify-between gap-2 px-1.5 text-xs text-muted-foreground tabular-nums">
            <span>{formatYear(rawMin)}</span>
            <span className="opacity-75">{unit ?? formatYear((rawMin + rawMax) / 2)}</span>
            <span>{formatYear(rawMax)}</span>
          </div>
        </div>
      </div>

      {activeSpan ? (
        <DetailBar
          eyebrow={
            activeSpan.certainty === "approx"
              ? "Approximate"
              : activeSpan.certainty === "disputed"
                ? "Disputed"
                : undefined
          }
          title={activeSpan.name}
          note={activeSpan.label}
          meta={`${activeRange ?? ""} (${Math.round(activeSpan.end - activeSpan.start)} yrs)`}
        />
      ) : null}
    </VisualPanel>
  );
}

/** Macro-to-micro timeline pairing a bird's-eye era bar with a focused turning point. */
export function PeriodZoomView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const macroLabel = readText(props["macroLabel"]) ?? "Macro era";
  const rawMacroStart = readNumber(props["macroStart"]) ?? 0;
  const rawMacroEnd = readNumber(props["macroEnd"]) ?? 100;
  const macroStart = Math.min(rawMacroStart, rawMacroEnd);
  const macroEnd = Math.max(rawMacroStart, rawMacroEnd);
  const focusLabel = readText(props["focusLabel"]) ?? "Turning point";
  const rawFocusStart = readNumber(props["focusStart"]) ?? macroStart;
  const rawFocusEnd = readNumber(props["focusEnd"]) ?? macroEnd;
  const focusStart = Math.max(macroStart, Math.min(rawFocusStart, rawFocusEnd));
  const focusEnd = Math.min(macroEnd, Math.max(rawFocusStart, rawFocusEnd));
  const events = readArray(props["events"], parseTimelineEvent);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const playback = usePlayback(events.length, eventMs);

  const activeIndex =
    selectedIndex !== null && selectedIndex < events.length ? selectedIndex : playback.step;
  const pick = (index: number): void => {
    setSelectedIndex(index);
    playback.finish();
  };

  const range = Math.max(1, macroEnd - macroStart);
  const bracketLeft = ((focusStart - macroStart) / range) * 400;
  const bracketWidth = Math.max(16, ((focusEnd - focusStart) / range) * 400);

  return (
    <VisualPanel
      title={title}
      view={playback}
      action={
        <Badge variant="brand">
          <span className="tabular-nums">{focusLabel}</span>
        </Badge>
      }
    >
      <div className="flex flex-col gap-2 rounded-3xl bg-accent p-3.5">
        <div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
          <span>{macroLabel}</span>
          <span className="tabular-nums">{`${formatYear(macroStart)} - ${formatYear(macroEnd)}`}</span>
        </div>
        <svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden className="h-5 w-full">
          <rect
            x={0}
            y={5}
            width={400}
            height={10}
            rx={5}
            fill="currentColor"
            opacity="0.1"
            className="text-foreground"
          />
          <rect
            x={bracketLeft}
            y={2}
            width={bracketWidth}
            height={16}
            rx={5}
            fill="currentColor"
            className="bar-wipe text-brand-text"
          />
        </svg>
        <div className="flex items-center justify-between gap-2 text-xs text-brand-text">
          <span>{`Zoomed into ${focusLabel}`}</span>
          <span className="tabular-nums">{`${formatYear(focusStart)} - ${formatYear(focusEnd)}`}</span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        {events.map((event, index) => {
          const active = index === activeIndex;
          return (
            <button
              key={`${event.label}-${event.title}-${index}`}
              type="button"
              aria-pressed={active}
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
                  event.certainty !== "exact" && "border border-dashed border-current",
                )}
              >
                {event.label}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                  {event.icon ? (
                    <HistoryIcon
                      name={event.icon}
                      size={14}
                      className={cn(
                        "shrink-0",
                        active || event.highlight ? "text-brand-text" : "text-muted-foreground",
                      )}
                    />
                  ) : null}
                  {event.title}
                </span>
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
