"use client";

import type { ReactNode } from "react";

import { useState } from "react";

import { Badge } from "@workspace/ui/components/badge";
import { SeriesAreaChart } from "@workspace/ui/components/historical-charts";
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

const stepMs = 450;

/** Interactive shadcn + Recharts area chart revealing a quantitative historical trend. */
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

  const activeIndex =
    selectedIndex !== null && selectedIndex < points.length ? selectedIndex : playback.step;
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
      <div className="rounded-3xl bg-accent p-3">
        <SeriesAreaChart data={points} unit={unit} activeIndex={activeIndex} onSelect={pick} />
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
