"use client";

import type { CSSProperties, ReactNode } from "react";

import { useState } from "react";

import type { HistoricalIconId } from "@workspace/answer/icons";
import { Badge } from "@workspace/ui/components/badge";
import { ProportionalBarChart, RankBarChart } from "@workspace/ui/components/historical-charts";
import { cn } from "@workspace/ui/lib/utils";

import { HistoricalIcon, readHistoricalIcon } from "./icon-map";
import { useView } from "./playback";
import {
  DetailBar,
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
  readonly icon?: HistoricalIconId;
}

interface RankItem {
  readonly name: string;
  readonly value: number;
  readonly displayValue?: string;
  readonly note?: string;
  readonly icon?: HistoricalIconId;
  readonly highlight: boolean;
}

interface SplitSegment {
  readonly label: string;
  readonly value: number;
  readonly displayValue?: string;
  readonly note?: string;
  readonly highlight: boolean;
}

const segmentCssVars = [
  "var(--brand)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;

const segmentColors = ["bg-brand", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"] as const;

function parseSplitSegment(raw: unknown): SplitSegment | null {
  if (!isRecord(raw)) {
    return null;
  }
  const label = readText(raw["label"]);
  const value = readNumber(raw["value"]);
  if (!label || value === undefined || value <= 0) {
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
    icon: readHistoricalIcon(raw["icon"]),
  };
}

function parseRankItem(raw: unknown): RankItem | null {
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
    icon: readHistoricalIcon(raw["icon"]),
    highlight: readBoolean(raw["highlight"]),
  };
}

function extractApproxNumber(value: string): number | null {
  const match = value
    .replaceAll(",", "")
    .match(/(\d+(?:\.\d+)?)\s*(billion|million|thousand|b|m|k)?/i);
  if (!match || !match[1]) {
    return null;
  }
  const base = Number(match[1]);
  if (!Number.isFinite(base) || base <= 0) {
    return null;
  }
  const suffix = (match[2] ?? "").toLowerCase();
  if (suffix === "billion" || suffix === "b") return base * 1_000_000_000;
  if (suffix === "million" || suffix === "m") return base * 1_000_000;
  if (suffix === "thousand" || suffix === "k") return base * 1_000;
  return base;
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
      aria-pressed={selected}
      onClick={onSelect}
      onFocus={onSelect}
      onMouseEnter={onSelect}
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
  const svgHeight = 168;
  const baseY = 156;
  const maxFigureHeight = 128;
  const startX = 96;
  const usableSpan = svgWidth - startX - 44;
  const highlightedIndex = items.findIndex((item) => item.highlight);
  const defaultIndex = highlightedIndex >= 0 ? highlightedIndex : 0;
  const activeIndex =
    selectedIndex !== null && selectedIndex < items.length ? selectedIndex : defaultIndex;
  const activeItem = items[activeIndex];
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
      <div className="flex flex-col gap-2 overflow-hidden rounded-3xl bg-accent p-3">
        <div className="flex items-center justify-between gap-2 px-1 text-xs text-muted-foreground tabular-nums">
          <span>{maxItem ? `Scale max: ${formatMetric(maxItem, unit)}` : unit}</span>
          {unit ? <span className="opacity-75">{unit}</span> : null}
        </div>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          role="img"
          aria-label={title ?? "Scale comparison"}
          className="w-full"
        >
          <g className="text-muted-foreground" stroke="currentColor" opacity="0.45">
            <line x1={30} y1={baseY - maxFigureHeight} x2={30} y2={baseY} strokeWidth="1.25" />
            <line
              x1={24}
              y1={baseY - maxFigureHeight}
              x2={36}
              y2={baseY - maxFigureHeight}
              strokeWidth="1.25"
            />
            <line x1={24} y1={baseY} x2={36} y2={baseY} strokeWidth="1.25" />
            <line
              x1={44}
              y1={baseY}
              x2={svgWidth - 16}
              y2={baseY}
              strokeWidth="1.5"
              opacity="0.6"
            />
          </g>

          {items.map((item, index) => {
            const step =
              items.length === 1 ? usableSpan / 2 : usableSpan / Math.max(1, items.length - 1);
            const x = items.length === 1 ? startX + usableSpan / 2 : startX + index * step;
            const figureHeight = (item.value / max) * maxFigureHeight;
            const active = index === activeIndex;
            const accented = active || item.highlight;
            return (
              <g
                key={`${item.name}-${index}`}
                onClick={() => setSelectedIndex(index)}
                onMouseEnter={() => setSelectedIndex(index)}
                className="cursor-pointer"
              >
                <rect x={x - 40} y={14} width={80} height={svgHeight - 16} fill="transparent" />
                <VerticalFigure
                  kind={item.silhouette}
                  x={x}
                  baseY={baseY}
                  height={figureHeight}
                  accented={accented}
                  index={index}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {activeItem ? (
        <DetailBar
          title={activeItem.name}
          note={activeItem.note}
          meta={formatMetric(activeItem, unit)}
        />
      ) : null}

      <div className="flex flex-wrap gap-1.5">
        {items.map((item, index) => {
          const active = index === activeIndex;
          return (
            <button
              key={`${item.name}-pill-${index}`}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedIndex(index)}
              onMouseEnter={() => setSelectedIndex(index)}
              onFocus={() => setSelectedIndex(index)}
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
  const thenIcon = readHistoricalIcon(props["thenIcon"]);
  const nowIcon = readHistoricalIcon(props["nowIcon"]);

  const thenNum = extractApproxNumber(thenValue);
  const nowNum = extractApproxNumber(nowValue);
  const hasRatio = thenNum !== null && nowNum !== null && thenNum > 0 && nowNum > 0;
  const maxNum = hasRatio ? Math.max(thenNum, nowNum) : 1;
  const changePct = hasRatio ? Math.round(((nowNum - thenNum) / thenNum) * 100) : null;
  const deltaText =
    changePct === null
      ? undefined
      : changePct === 0
        ? "No change"
        : `${changePct > 0 ? "+" : ""}${changePct}%`;

  const thenBarStyle: CSSProperties & { readonly "--bar-w": string } = {
    "--bar-w": `${Math.max(6, Math.round(((thenNum ?? 0) / maxNum) * 100))}%`,
  };
  const nowBarStyle: CSSProperties & { readonly "--bar-w": string } = {
    "--bar-w": `${Math.max(6, Math.round(((nowNum ?? 0) / maxNum) * 100))}%`,
  };

  return (
    <VisualPanel
      title={title}
      action={
        deltaText ? (
          <Badge variant={changePct !== null && changePct < 0 ? "destructive" : "brand"}>
            <span className="tabular-nums">{deltaText}</span>
          </Badge>
        ) : null
      }
    >
      <div className="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-3xl bg-surface-raised sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        <div className="flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="secondary">{thenLabel}</Badge>
            {thenIcon ? (
              <span className="inline-flex size-7 items-center justify-center rounded-xl bg-accent text-muted-foreground">
                <HistoricalIcon name={thenIcon} size={14} />
              </span>
            ) : null}
          </div>
          <p className="text-xl font-medium tracking-tight text-foreground tabular-nums">
            {thenValue}
          </p>
          {hasRatio ? (
            <div className="h-2 w-full overflow-hidden rounded-full bg-accent">
              <div className="h-full w-(--bar-w) rounded-full bg-chart-2" style={thenBarStyle} />
            </div>
          ) : null}
          {thenDetail ? <p className="type-caption text-muted-foreground">{thenDetail}</p> : null}
        </div>
        <div className="flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="brand">{nowLabel}</Badge>
            {nowIcon ? (
              <span className="inline-flex size-7 items-center justify-center rounded-xl bg-brand/12 text-brand-text">
                <HistoricalIcon name={nowIcon} size={14} />
              </span>
            ) : null}
          </div>
          <p className="text-xl font-medium tracking-tight text-foreground tabular-nums">
            {nowValue}
          </p>
          {hasRatio ? (
            <div className="h-2 w-full overflow-hidden rounded-full bg-accent">
              <div className="h-full w-(--bar-w) rounded-full bg-brand" style={nowBarStyle} />
            </div>
          ) : null}
          {nowDetail ? <p className="type-caption text-muted-foreground">{nowDetail}</p> : null}
        </div>
      </div>
    </VisualPanel>
  );
}

/** Proportional stacked bar showing how a historical whole divides into 2 to 5 parts. */
export function SplitBarView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const unit = readText(props["unit"]) ?? "";
  const segments = readArray(props["segments"], parseSplitSegment);
  const view = useView();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (segments.length === 0) {
    return (
      <VisualPanel title={title}>
        <div className="h-12 rounded-2xl bg-accent" />
      </VisualPanel>
    );
  }

  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const highlightedIndex = segments.findIndex((segment) => segment.highlight);
  const defaultIndex = highlightedIndex >= 0 ? highlightedIndex : 0;
  const activeIndex =
    selectedIndex !== null && selectedIndex < segments.length ? selectedIndex : defaultIndex;
  const active = segments[activeIndex];
  const formatSegmentValue = (segment: SplitSegment): string => {
    if (segment.displayValue) {
      return segment.displayValue;
    }
    const formatted = Number.isInteger(segment.value)
      ? segment.value.toLocaleString("en-US")
      : segment.value.toFixed(1);
    return unit ? `${formatted} ${unit}` : formatted;
  };
  const pct = (value: number): number => (total > 0 ? Math.round((value / total) * 100) : 0);

  const chartSegments = segments.map((segment, index) => ({
    key: `seg-${index}`,
    label: segment.label,
    value: segment.value,
    color: segment.highlight
      ? "var(--brand)"
      : (segmentCssVars[index % segmentCssVars.length] ?? "var(--chart-2)"),
    highlight: segment.highlight,
  }));

  return (
    <VisualPanel
      title={title}
      view={view}
      action={
        <Badge variant="secondary">
          <span className="tabular-nums">
            {unit ? `${total.toLocaleString("en-US")} ${unit}` : total.toLocaleString("en-US")}
          </span>
        </Badge>
      }
    >
      <div className="rounded-3xl bg-accent px-3 py-2">
        <ProportionalBarChart
          segments={chartSegments}
          activeIndex={activeIndex}
          onSelect={setSelectedIndex}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {segments.map((segment, index) => {
          const isActive = index === activeIndex;
          const dotColor = segment.highlight
            ? "bg-brand"
            : (segmentColors[index % segmentColors.length] ?? "bg-chart-2");
          return (
            <button
              key={`${segment.label}-legend-${index}`}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedIndex(index)}
              onMouseEnter={() => setSelectedIndex(index)}
              onFocus={() => setSelectedIndex(index)}
              className={cn(
                "inline-flex pressable items-center gap-2 rounded-full px-3 py-1 text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                isActive
                  ? "bg-surface-raised text-foreground inset-ring-1 inset-ring-border"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <span aria-hidden className={cn("size-2 shrink-0 rounded-full", dotColor)} />
              <span className="font-medium">{segment.label}</span>
              <span className="tabular-nums">{`${pct(segment.value)}%`}</span>
            </button>
          );
        })}
      </div>

      {active ? (
        <DetailBar
          eyebrow={`${pct(active.value)}%`}
          title={active.label}
          note={active.note}
          meta={formatSegmentValue(active)}
        />
      ) : null}
    </VisualPanel>
  );
}

/** Sorted horizontal bar chart comparing ranked historical quantities. */
export function RankBarsView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const unit = readText(props["unit"]) ?? "";
  const rawItems = readArray(props["items"], parseRankItem);
  const items = [...rawItems].toSorted((a, b) => b.value - a.value).slice(0, 6);
  const view = useView();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (items.length === 0) {
    return (
      <VisualPanel title={title}>
        <div className="h-32 rounded-2xl bg-accent" />
      </VisualPanel>
    );
  }

  const defaultIndex = Math.max(
    0,
    items.findIndex((item) => item.highlight),
  );
  const activeIndex =
    selectedIndex !== null && selectedIndex < items.length ? selectedIndex : defaultIndex;
  const active = items[activeIndex];
  const formatValue = (item: RankItem): string => {
    if (item.displayValue) {
      return item.displayValue;
    }
    const formatted = Number.isInteger(item.value)
      ? item.value.toLocaleString("en-US")
      : item.value.toFixed(1);
    return unit ? `${formatted} ${unit}` : formatted;
  };

  const chartItems = items.map((item) => ({
    name: item.name,
    value: item.value,
    displayValue: formatValue(item),
    highlight: item.highlight,
  }));

  return (
    <VisualPanel
      title={title}
      view={view}
      action={
        <Badge variant="secondary">
          <span className="tabular-nums">{unit || `${items.length} ranked`}</span>
        </Badge>
      }
    >
      <div className="rounded-3xl bg-accent p-3">
        <RankBarChart
          items={chartItems}
          unit={unit}
          activeIndex={activeIndex}
          onSelect={setSelectedIndex}
        />
      </div>

      {active ? (
        <DetailBar
          eyebrow={`Rank ${activeIndex + 1}`}
          title={active.name}
          note={active.note}
          meta={formatValue(active)}
        />
      ) : null}

      <div className="flex flex-wrap gap-1.5">
        {items.map((item, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={`${item.name}-${index}`}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedIndex(index)}
              onMouseEnter={() => setSelectedIndex(index)}
              className={cn(
                "inline-flex pressable items-center gap-1.5 rounded-full px-2.5 py-1 text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                isActive || item.highlight
                  ? "bg-brand/12 text-brand-text inset-ring-1 inset-ring-brand/24"
                  : "bg-surface-raised text-muted-foreground hover:text-foreground",
              )}
            >
              {item.icon ? <HistoricalIcon name={item.icon} size={12} /> : null}
              <span className="font-medium">{item.name}</span>
              <span className="tabular-nums">{formatValue(item)}</span>
            </button>
          );
        })}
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
            "flex min-w-0 rise-in flex-col justify-between gap-2 rounded-4xl bg-card surface-lit p-4 shadow-card",
            staggerClass(index),
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="type-label text-muted-foreground">{stat.label}</span>
            {stat.icon ? (
              <span
                className={cn(
                  "inline-flex size-6 shrink-0 items-center justify-center rounded-lg",
                  stat.highlight
                    ? "bg-brand/12 text-brand-text"
                    : "bg-accent text-muted-foreground",
                )}
              >
                <HistoricalIcon name={stat.icon} size={13} />
              </span>
            ) : null}
          </div>
          <span
            className={cn(
              "text-xl font-medium tracking-tight text-balance tabular-nums sm:text-2xl",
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
