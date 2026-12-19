"use client";

import type { ReactNode } from "react";

import { useState } from "react";

import { Badge } from "@workspace/ui/components/badge";
import { cn } from "@workspace/ui/lib/utils";

import { usePlayback } from "./playback";
import {
  DetailBar,
  VisualPanel,
  isRecord,
  readArray,
  readBoolean,
  readNumber,
  readText,
} from "./shared";

interface SeriesPoint {
  readonly label: string;
  readonly value: number;
  readonly displayValue?: string;
  readonly note?: string;
  readonly highlight: boolean;
}

function parseSeriesPoint(raw: unknown): SeriesPoint | null {
  if (!isRecord(raw)) {
    return null;
  }
  const label = readText(raw["label"]);
  const value = readNumber(raw["value"]);
  if (!label || value === undefined) {
    return null;
  }
  return {
    label,
    value,
    displayValue: readText(raw["displayValue"]),
    note: readText(raw["note"]),
    highlight: readBoolean(raw["highlight"]),
  };
}

function formatUnit(value: string, unit: string): string {
  if (!unit) {
    return value;
  }
  return unit.startsWith("%") ? `${value}${unit}` : `${value} ${unit}`;
}

function formatSeriesValue(point: SeriesPoint, unit: string): string {
  if (point.displayValue) {
    return point.displayValue;
  }
  const rounded = Number.isInteger(point.value) ? String(point.value) : point.value.toFixed(1);
  return formatUnit(rounded, unit);
}

function formatBound(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

const chartWidth = 560;
const chartHeight = 152;
const padX = 20;
const padTop = 18;
const padBottom = 18;
const stepMs = 450;

/** Interactive SVG line chart revealing a quantitative historical trend across ordered points. */
export function SeriesChartView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const unit = readText(props["unit"]) ?? "";
  const points = readArray(props["points"], parseSeriesPoint);
  const playback = usePlayback(points.length, stepMs);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <VisualPanel title={title}>
        <div className="h-32 rounded-2xl bg-accent" />
      </VisualPanel>
    );
  }

  const values = points.map((point) => point.value);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const baseMin = rawMin > 0 && rawMax > 0 && rawMin / rawMax > 0.35 ? rawMin : Math.min(0, rawMin);
  const range = Math.max(1e-6, rawMax - baseMin);
  const usableW = chartWidth - padX * 2;
  const usableH = chartHeight - padTop - padBottom;
  const baselineY = chartHeight - padBottom;

  const coords = points.map((point, index) => {
    const x = points.length === 1 ? chartWidth / 2 : padX + (index / (points.length - 1)) * usableW;
    const y =
      rawMax === baseMin
        ? padTop + usableH / 2
        : padTop + (1 - (point.value - baseMin) / range) * usableH;
    return { x, y };
  });

  const activeIndex =
    selectedIndex !== null && selectedIndex < points.length ? selectedIndex : playback.step;
  const visibleCount =
    selectedIndex !== null ? points.length : Math.min(points.length, playback.step + 1);
  const visibleCoords = coords.slice(0, Math.max(1, visibleCount));

  const linePath = visibleCoords
    .map((coord, index) => `${index === 0 ? "M" : "L"}${coord.x.toFixed(1)} ${coord.y.toFixed(1)}`)
    .join(" ");
  const firstCoord = visibleCoords[0];
  const lastCoord = visibleCoords.at(-1);
  const areaPath =
    firstCoord && lastCoord && visibleCoords.length > 1
      ? `${linePath} L${lastCoord.x.toFixed(1)} ${baselineY} L${firstCoord.x.toFixed(1)} ${baselineY} Z`
      : "";

  const activePoint = points[activeIndex];
  const firstPoint = points[0];
  const lastPoint = points.at(-1);

  const pick = (index: number): void => {
    setSelectedIndex(index);
    playback.finish();
  };

  const badgeText =
    points.length >= 2 && firstPoint && lastPoint
      ? formatUnit(`${formatBound(rawMin)} - ${formatBound(rawMax)}`, unit)
      : unit || "1 point";

  return (
    <VisualPanel
      title={title}
      view={playback}
      action={
        <Badge variant="secondary">
          <span className="tabular-nums">{badgeText}</span>
        </Badge>
      }
    >
      <div className="flex flex-col gap-1.5 rounded-3xl bg-accent p-3">
        <div className="flex items-center justify-between gap-2 px-1 text-xs text-muted-foreground tabular-nums">
          <span>{formatBound(rawMax)}</span>
          {unit ? <span className="opacity-75">{unit}</span> : null}
        </div>
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-label={title ?? "Historical trend chart"}
          fill="none"
          className="w-full"
        >
          <g stroke="currentColor" opacity="0.14" className="text-muted-foreground">
            <line x1={padX} y1={padTop} x2={chartWidth - padX} y2={padTop} strokeDasharray="3 4" />
            <line
              x1={padX}
              y1={padTop + usableH / 2}
              x2={chartWidth - padX}
              y2={padTop + usableH / 2}
              strokeDasharray="3 4"
            />
            <line x1={padX} y1={baselineY} x2={chartWidth - padX} y2={baselineY} />
          </g>

          {areaPath ? (
            <path d={areaPath} fill="currentColor" opacity="0.09" className="text-brand-text" />
          ) : null}

          {visibleCoords.length > 1 ? (
            <path
              d={linePath}
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-brand-text"
            />
          ) : null}

          {coords.map((coord, index) => {
            const point = points[index];
            if (!point) {
              return null;
            }
            const active = index === activeIndex;
            const visible = index < visibleCount;
            const accented = active || point.highlight;
            return (
              <g
                key={`${point.label}-${index}`}
                onClick={() => pick(index)}
                onMouseEnter={() => pick(index)}
                className="cursor-pointer"
                opacity={visible ? 1 : 0.25}
              >
                <circle cx={coord.x} cy={coord.y} r={14} fill="transparent" />
                {active ? (
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r={10}
                    fill="currentColor"
                    opacity="0.18"
                    className="text-brand"
                  />
                ) : null}
                <circle
                  cx={coord.x}
                  cy={coord.y}
                  r={active ? 5 : point.highlight ? 4 : 3.2}
                  className={accented ? "text-brand-text" : "text-foreground"}
                  fill={active ? "currentColor" : "var(--card)"}
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </g>
            );
          })}
        </svg>
        <div className="flex items-center justify-between gap-2 px-1 text-xs text-muted-foreground tabular-nums">
          <span>{formatBound(baseMin)}</span>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-border px-1 pt-1.5 text-xs text-muted-foreground tabular-nums">
          <span>{firstPoint?.label ?? ""}</span>
          <span>{points.length > 1 ? (lastPoint?.label ?? "") : ""}</span>
        </div>
      </div>

      {activePoint ? (
        <DetailBar
          eyebrow={activePoint.label}
          title={formatSeriesValue(activePoint, unit)}
          note={activePoint.note}
        />
      ) : null}

      {points.length > 1 ? (
        <div className="flex flex-wrap gap-1.5">
          {points.map((point, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={`${point.label}-pill-${index}`}
                type="button"
                aria-pressed={active}
                onClick={() => pick(index)}
                onMouseEnter={() => pick(index)}
                onFocus={() => pick(index)}
                className={cn(
                  "inline-flex pressable items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  active || point.highlight
                    ? "bg-brand/12 text-brand-text inset-ring-1 inset-ring-brand/24"
                    : "bg-accent text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="tabular-nums">{point.label}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </VisualPanel>
  );
}
