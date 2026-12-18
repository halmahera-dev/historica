"use client";

import type { ReactNode } from "react";

import { useState } from "react";

import { Badge } from "@workspace/ui/components/badge";
import { cn } from "@workspace/ui/lib/utils";

import { useView } from "./playback";
import {
  VisualPanel,
  isRecord,
  readArray,
  readBoolean,
  readNumber,
  readText,
  staggerClass,
} from "./shared";

type SilhouetteKind = "ship" | "statue" | "building" | "person" | "monument" | "bar";

interface ScaleItem {
  readonly name: string;
  readonly value: number;
  readonly displayValue?: string;
  readonly note?: string;
  readonly silhouette: SilhouetteKind;
  readonly highlight: boolean;
}

interface StatItem {
  readonly label: string;
  readonly value: string;
  readonly sublabel?: string;
  readonly highlight: boolean;
}

function parseSilhouette(raw: unknown): SilhouetteKind {
  if (
    raw === "ship" ||
    raw === "statue" ||
    raw === "building" ||
    raw === "person" ||
    raw === "monument" ||
    raw === "bar"
  ) {
    return raw;
  }
  return "bar";
}

function parseScaleItem(raw: unknown): ScaleItem | null {
  if (!isRecord(raw)) {
    return null;
  }
  const name = readText(raw["name"]);
  const value = readNumber(raw["value"]);
  if (!name || value === undefined || value <= 0) {
    return null;
  }
  return {
    name,
    value,
    displayValue: readText(raw["displayValue"]),
    note: readText(raw["note"]),
    silhouette: parseSilhouette(raw["silhouette"]),
    highlight: readBoolean(raw["highlight"]),
  };
}

function parseStatItem(raw: unknown): StatItem | null {
  if (!isRecord(raw)) {
    return null;
  }
  const label = readText(raw["label"]);
  const value = readText(raw["value"]);
  if (!label || !value) {
    return null;
  }
  return {
    label,
    value,
    sublabel: readText(raw["sublabel"]),
    highlight: readBoolean(raw["highlight"]),
  };
}

function formatMetric(item: ScaleItem, unit: string): string {
  if (item.displayValue) {
    return item.displayValue;
  }
  const formatted = Number.isInteger(item.value) ? String(item.value) : item.value.toFixed(1);
  return `${formatted} ${unit}`;
}

function VerticalFigure({
  kind,
  x,
  baseY,
  height,
  accented,
  index,
}: {
  readonly kind: SilhouetteKind;
  readonly x: number;
  readonly baseY: number;
  readonly height: number;
  readonly accented: boolean;
  readonly index: number;
}): ReactNode {
  const h = Math.max(8, height);
  const topY = baseY - h;
  const colorClass = accented ? "text-brand-text" : "text-muted-foreground";
  const opacity = accented ? 0.85 : 0.36;
  const animClass = cn("grow-up", staggerClass(index), colorClass);

  if (kind === "person") {
    const headR = Math.max(2.5, h * 0.14);
    const bodyW = Math.max(4, h * 0.28);
    return (
      <g className={animClass} fill="currentColor" opacity={opacity}>
        <circle cx={x} cy={topY + headR} r={headR} />
        <rect
          x={x - bodyW / 2}
          y={topY + headR * 2.3}
          width={bodyW}
          height={Math.max(3, h - headR * 2.3)}
          rx={2}
        />
      </g>
    );
  }

  if (kind === "statue") {
    const headR = Math.max(3, h * 0.08);
    const bodyW = Math.max(8, h * 0.24);
    return (
      <g className={animClass} fill="currentColor" opacity={opacity}>
        <circle cx={x} cy={topY + headR} r={headR} />
        <path
          d={`M${x - bodyW * 0.6} ${topY + headR * 2.2}h${bodyW * 1.2}l${bodyW * 0.2} ${h * 0.4}h-${bodyW * 0.35}v${h * 0.44}h-${bodyW * 0.9}v-${h * 0.44}h-${bodyW * 0.35}Z`}
        />
        <line
          x1={x + bodyW * 0.4}
          y1={topY + headR * 2.8}
          x2={x + bodyW * 0.95}
          y2={topY + headR * 0.6}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (kind === "monument") {
    const baseW = Math.max(18, h * 0.85);
    return (
      <g className={animClass} fill="currentColor" opacity={opacity}>
        <polygon points={`${x},${topY} ${x - baseW / 2},${baseY} ${x + baseW / 2},${baseY}`} />
      </g>
    );
  }

  const width = kind === "building" ? Math.max(16, Math.min(48, h * 0.36)) : 32;
  return (
    <g className={animClass} fill="currentColor" opacity={opacity}>
      <rect x={x - width / 2} y={topY} width={width} height={h} rx={6} />
    </g>
  );
}

function HorizontalShipLane({
  item,
  index,
  max,
  unit,
  selected,
  onSelect,
}: {
  readonly item: ScaleItem;
  readonly index: number;
  readonly max: number;
  readonly unit: string;
  readonly selected: boolean;
  readonly onSelect: () => void;
}): ReactNode {
  const ratio = Math.max(0.08, item.value / max);
  const shipLength = Number((ratio * 460).toFixed(1));
  const accented = selected || item.highlight;
  const hullY = 26;
  const deckY = 16;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full pressable flex-col gap-1.5 rounded-2xl px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
        selected ? "bg-surface-raised" : "hover:bg-accent",
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-foreground">{item.name}</span>
        <span
          className={cn(
            "text-xs font-medium tabular-nums",
            accented ? "text-brand-text" : "text-muted-foreground",
          )}
        >
          {formatMetric(item, unit)}
        </span>
      </div>
      <svg viewBox="0 0 500 44" aria-hidden className="w-full">
        <line x1={0} y1={38} x2={500} y2={38} stroke="currentColor" opacity="0.12" />
        <g
          className={cn(
            "bar-wipe",
            staggerClass(index),
            accented ? "text-brand-text" : "text-muted-foreground",
          )}
          fill="currentColor"
          opacity={accented ? 0.9 : 0.42}
        >
          <rect
            x={Math.max(18, shipLength * 0.16)}
            y={deckY}
            width={Math.max(14, shipLength * 0.64)}
            height={10}
            rx={3}
          />
          <rect
            x={Math.max(22, shipLength * 0.34)}
            y={9}
            width={Math.max(6, shipLength * 0.05)}
            height={8}
            rx={1.5}
          />
          <rect
            x={Math.max(30, shipLength * 0.5)}
            y={9}
            width={Math.max(6, shipLength * 0.05)}
            height={8}
            rx={1.5}
          />
          <path
            d={`M0 ${hullY}h${shipLength}l-${Math.min(18, shipLength * 0.08)} 12H${Math.min(10, shipLength * 0.04)}Z`}
          />
        </g>
      </svg>
      {item.note ? <p className="type-caption text-muted-foreground">{item.note}</p> : null}
    </button>
  );
}

/** Proportional visual comparison with silhouettes and measurement ruler. */
export function ScaleCompareView({
  props,
}: {
  readonly props: Record<string, unknown>;
}): ReactNode {
  const title = readText(props["title"]);
  const unit = readText(props["unit"]) ?? "";
  const items = readArray(props["items"], parseScaleItem);
  const view = useView();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (items.length === 0) {
    return (
      <VisualPanel title={title}>
        <div className="h-32 rounded-2xl bg-accent" />
      </VisualPanel>
    );
  }

  const values = items.map((item) => item.value);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, max);
  const ratioLabel = min > 0 && items.length >= 2 ? `${(max / min).toFixed(1)}x span` : undefined;
  const isShipComparison = items.some((item) => item.silhouette === "ship");

  if (isShipComparison) {
    return (
      <VisualPanel
        title={title}
        view={view}
        action={
          ratioLabel ? (
            <Badge variant="brand">
              <span className="tabular-nums">{ratioLabel}</span>
            </Badge>
          ) : null
        }
      >
        <div className="flex flex-col gap-2">
          {items.map((item, index) => (
            <HorizontalShipLane
              key={`${item.name}-${index}`}
              item={item}
              index={index}
              max={max}
              unit={unit}
              selected={selectedIndex === index}
              onSelect={() => setSelectedIndex(selectedIndex === index ? null : index)}
            />
          ))}
        </div>
      </VisualPanel>
    );
  }

  const svgWidth = 560;
  const svgHeight = 200;
  const baseY = 166;
  const maxFigureHeight = 132;
  const startX = 115;
  const usableSpan = svgWidth - startX - 55;
  const activeItem =
    selectedIndex !== null && selectedIndex < items.length ? items[selectedIndex] : null;
  const maxItem = items.find((item) => item.value === max) ?? items[0];

  return (
    <VisualPanel
      title={title}
      view={view}
      action={
        ratioLabel ? (
          <Badge variant="brand">
            <span className="tabular-nums">{ratioLabel}</span>
          </Badge>
        ) : null
      }
    >
      <div className="overflow-hidden rounded-3xl bg-accent p-3">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          role="img"
          aria-label={title ?? "Scale comparison"}
          className="w-full"
        >
          <g className="text-muted-foreground" stroke="currentColor" opacity="0.45">
            <line x1={38} y1={baseY - maxFigureHeight} x2={38} y2={baseY} strokeWidth="1.25" />
            <line
              x1={33}
              y1={baseY - maxFigureHeight}
              x2={43}
              y2={baseY - maxFigureHeight}
              strokeWidth="1.25"
            />
            <line x1={33} y1={baseY} x2={43} y2={baseY} strokeWidth="1.25" />
            <line
              x1={52}
              y1={baseY}
              x2={svgWidth - 20}
              y2={baseY}
              strokeWidth="1.5"
              opacity="0.6"
            />
          </g>
          {maxItem ? (
            <text
              x={38}
              y={baseY - maxFigureHeight - 8}
              textAnchor="middle"
              fill="currentColor"
              className="text-xs text-muted-foreground tabular-nums"
            >
              {formatMetric(maxItem, unit)}
            </text>
          ) : null}

          {items.map((item, index) => {
            const step =
              items.length === 1 ? usableSpan / 2 : usableSpan / Math.max(1, items.length - 1);
            const x = items.length === 1 ? startX + usableSpan / 2 : startX + index * step;
            const figureHeight = (item.value / max) * maxFigureHeight;
            const active = selectedIndex === index;
            const accented = active || item.highlight;
            return (
              <g
                key={`${item.name}-${index}`}
                onClick={() => setSelectedIndex(active ? null : index)}
                className="cursor-pointer"
              >
                <rect x={x - 36} y={18} width={72} height={svgHeight - 20} fill="transparent" />
                <VerticalFigure
                  kind={item.silhouette}
                  x={x}
                  baseY={baseY}
                  height={figureHeight}
                  accented={accented}
                  index={index}
                />
                <text
                  x={x}
                  y={baseY + 18}
                  textAnchor="middle"
                  fill="currentColor"
                  className={cn(
                    "text-xs font-medium",
                    accented ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {item.name.length > 16 ? `${item.name.slice(0, 15)}..` : item.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap gap-2">
        {items.map((item, index) => {
          const active = selectedIndex === index;
          return (
            <button
              key={`${item.name}-pill-${index}`}
              type="button"
              onClick={() => setSelectedIndex(active ? null : index)}
              className={cn(
                "inline-flex pressable items-center gap-2 rounded-full px-3 py-1 text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                active || item.highlight
                  ? "bg-brand/12 text-brand-text inset-ring-1 inset-ring-brand/24"
                  : "bg-surface-raised text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="font-medium">{item.name}</span>
              <span className="tabular-nums">{formatMetric(item, unit)}</span>
            </button>
          );
        })}
      </div>

      {activeItem?.note ? (
        <p className="type-caption text-muted-foreground">{activeItem.note}</p>
      ) : null}
    </VisualPanel>
  );
}

/** Side-by-side comparison card contrasting an earlier era against a later or modern one. */
export function ThenVsNowView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const thenLabel = readText(props["thenLabel"]) ?? "Then";
  const thenValue = readText(props["thenValue"]) ?? "";
  const nowLabel = readText(props["nowLabel"]) ?? "Now";
  const nowValue = readText(props["nowValue"]) ?? "";
  const thenDetail = readText(props["thenDetail"]);
  const nowDetail = readText(props["nowDetail"]);

  return (
    <VisualPanel title={title}>
      <div className="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-3xl bg-surface-raised sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        <div className="flex flex-col gap-1.5 p-4">
          <Badge variant="secondary">{thenLabel}</Badge>
          <p className="mt-1 text-xl font-medium tracking-tight text-foreground tabular-nums">
            {thenValue}
          </p>
          {thenDetail ? <p className="type-caption text-muted-foreground">{thenDetail}</p> : null}
        </div>
        <div className="flex flex-col gap-1.5 p-4">
          <Badge variant="brand">{nowLabel}</Badge>
          <p className="mt-1 text-xl font-medium tracking-tight text-foreground tabular-nums">
            {nowValue}
          </p>
          {nowDetail ? <p className="type-caption text-muted-foreground">{nowDetail}</p> : null}
        </div>
      </div>
    </VisualPanel>
  );
}

/** Grid of 1 to 4 concise key figures for historical measurements, dates, or counts. */
export function StatGridView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const stats = readArray(props["stats"], parseStatItem);

  if (stats.length === 0) {
    return null;
  }

  const gridClass =
    stats.length === 1
      ? "grid-cols-1"
      : stats.length === 3
        ? "grid-cols-1 sm:grid-cols-3"
        : "grid-cols-2 sm:grid-cols-2";

  return (
    <div className={cn("grid gap-3", gridClass)}>
      {stats.map((stat, index) => (
        <div
          key={`${stat.label}-${index}`}
          className={cn(
            "flex rise-in flex-col justify-between gap-2 rounded-4xl bg-card surface-lit p-4 shadow-card",
            staggerClass(index),
          )}
        >
          <span className="type-label text-muted-foreground">{stat.label}</span>
          <span
            className={cn(
              "text-2xl font-medium tracking-tight tabular-nums",
              stat.highlight ? "text-brand-text" : "text-foreground",
            )}
          >
            {stat.value}
          </span>
          {stat.sublabel ? (
            <span className="type-caption text-muted-foreground">{stat.sublabel}</span>
          ) : null}
        </div>
      ))}
    </div>
  );
}
