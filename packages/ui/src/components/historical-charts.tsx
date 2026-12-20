"use client";

import type { CSSProperties, ReactNode } from "react";
import type { DotItemDotProps } from "recharts";

import { useId } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceArea,
  XAxis,
  YAxis,
} from "recharts";

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@workspace/ui/components/chart";
import type { ChartConfig } from "@workspace/ui/components/chart";

/** One data point in a historical series area chart. */
export interface SeriesChartDatum {
  readonly label: string;
  readonly value: number;
  readonly highlight: boolean;
}

/** One proportional segment in a stacked horizontal split bar chart. */
export interface SplitBarDatum {
  readonly key: string;
  readonly label: string;
  readonly value: number;
  readonly color: string;
  readonly highlight: boolean;
}

/** One horizontal range span in a lifespan / era overlap chart. */
export interface SpanRangeDatum {
  readonly name: string;
  readonly start: number;
  readonly end: number;
  readonly range: readonly [number, number];
  readonly highlight: boolean;
  readonly certainty: "exact" | "approx" | "disputed";
}

/** One ranked bar entry in a sorted horizontal bar chart. */
export interface RankBarDatum {
  readonly name: string;
  readonly value: number;
  readonly displayValue: string;
  readonly highlight: boolean;
}

function SeriesDot({
  cx,
  cy,
  index,
  activeIndex,
  highlighted,
  onSelect,
}: {
  readonly cx?: number;
  readonly cy?: number;
  readonly index?: number;
  readonly activeIndex: number;
  readonly highlighted: boolean;
  readonly onSelect: (index: number) => void;
}): ReactNode {
  if (cx === undefined || cy === undefined || index === undefined) return null;
  const active = index === activeIndex;
  const accented = active || highlighted;
  return (
    <g
      onClick={() => onSelect(index)}
      onMouseEnter={() => onSelect(index)}
      className="cursor-pointer"
    >
      <circle cx={cx} cy={cy} r={14} fill="transparent" />
      {active ? <circle cx={cx} cy={cy} r={9} fill="var(--brand)" opacity={0.18} /> : null}
      <circle
        cx={cx}
        cy={cy}
        r={active ? 5 : highlighted ? 4 : 3.2}
        fill={active ? "var(--brand)" : "var(--card)"}
        stroke={accented ? "var(--brand)" : "var(--foreground)"}
        strokeWidth={2}
      />
    </g>
  );
}

function formatTick(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

/** shadcn + Recharts area chart for quantitative historical trends. */
export function SeriesAreaChart({
  data,
  unit,
  activeIndex,
  onSelect,
}: {
  readonly data: readonly SeriesChartDatum[];
  readonly unit: string;
  readonly activeIndex: number;
  readonly onSelect: (index: number) => void;
}): ReactNode {
  const gradientId = useId().replace(/:/g, "");
  const config = {
    value: { label: unit || "Value", color: "var(--brand)" },
  } satisfies ChartConfig;

  const renderDot = ({ cx, cy, index }: DotItemDotProps) => {
    const datum = index === undefined ? undefined : data[index];
    return (
      <SeriesDot
        key={datum ? `${datum.label}-${index}` : String(index)}
        cx={cx}
        cy={cy}
        index={index}
        activeIndex={activeIndex}
        highlighted={datum?.highlight ?? false}
        onSelect={onSelect}
      />
    );
  };

  return (
    <ChartContainer config={config} className="aspect-auto h-48 w-full">
      <AreaChart
        data={[...data]}
        accessibilityLayer
        margin={{ top: 12, right: 12, bottom: 0, left: 0 }}
        onClick={(state) => {
          if (typeof state?.activeTooltipIndex === "number") {
            onSelect(state.activeTooltipIndex);
          }
        }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-value)" stopOpacity={0.2} />
            <stop offset="100%" stopColor="var(--color-value)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 4" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={44}
          domain={["auto", "auto"]}
          tickFormatter={formatTick}
        />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
        <Area
          dataKey="value"
          type="monotone"
          stroke="var(--color-value)"
          strokeWidth={2}
          fill={`url(#${gradientId})`}
          isAnimationActive={false}
          dot={renderDot}
          activeDot={{ r: 5, fill: "var(--brand)", stroke: "var(--brand)" }}
        />
      </AreaChart>
    </ChartContainer>
  );
}

/** shadcn + Recharts stacked horizontal bar chart for proportional splits. */
export function ProportionalBarChart({
  segments,
  activeIndex,
  onSelect,
}: {
  readonly segments: readonly SplitBarDatum[];
  readonly activeIndex: number;
  readonly onSelect: (index: number) => void;
}): ReactNode {
  const row: Record<string, string | number> = { name: "Share" };
  const config: ChartConfig = {};
  for (const segment of segments) {
    row[segment.key] = segment.value;
    config[segment.key] = { label: segment.label, color: segment.color };
  }
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);

  return (
    <ChartContainer config={config} className="aspect-auto h-12 w-full">
      <BarChart
        data={[row]}
        layout="vertical"
        accessibilityLayer
        margin={{ top: 4, right: 0, bottom: 4, left: 0 }}
        barCategoryGap={0}
      >
        <XAxis type="number" hide domain={[0, Math.max(1, total)]} />
        <YAxis type="category" dataKey="name" hide />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel indicator="dot" />} />
        {segments.map((segment, index) => {
          const isFirst = index === 0;
          const isLast = index === segments.length - 1;
          const radius: [number, number, number, number] = [
            isFirst ? 10 : 3,
            isLast ? 10 : 3,
            isLast ? 10 : 3,
            isFirst ? 10 : 3,
          ];
          return (
            <Bar
              key={segment.key}
              dataKey={segment.key}
              stackId="share"
              fill={segment.color}
              stroke="var(--accent)"
              strokeWidth={2}
              radius={radius}
              opacity={index === activeIndex ? 1 : 0.62}
              isAnimationActive={false}
              className="cursor-pointer transition-opacity"
              onClick={() => onSelect(index)}
              onMouseEnter={() => onSelect(index)}
            />
          );
        })}
      </BarChart>
    </ChartContainer>
  );
}

interface SpanBarShapeProps {
  readonly x?: number;
  readonly y?: number;
  readonly width?: number;
  readonly height?: number;
  readonly index?: number;
  readonly payload?: SpanRangeDatum;
}

function SpanBarShape({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  index = 0,
  payload,
  activeIndex,
  gradientPrefix,
  onSelect,
}: SpanBarShapeProps & {
  readonly activeIndex: number;
  readonly gradientPrefix: string;
  readonly onSelect: (index: number) => void;
}): ReactNode {
  if (width <= 0 || height <= 0 || !payload) return null;
  const active = index === activeIndex;
  const accented = active || payload.highlight;
  const color = accented ? "var(--brand)" : "var(--chart-2)";
  const gradientId = `${gradientPrefix}-${index}`;
  const safeWidth = Math.max(8, width);

  return (
    <g
      onClick={() => onSelect(index)}
      onMouseEnter={() => onSelect(index)}
      className="cursor-pointer"
    >
      {payload.certainty === "approx" ? (
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} stopOpacity={0.16} />
            <stop offset="18%" stopColor={color} stopOpacity={1} />
            <stop offset="82%" stopColor={color} stopOpacity={1} />
            <stop offset="100%" stopColor={color} stopOpacity={0.16} />
          </linearGradient>
        </defs>
      ) : null}
      <rect
        x={x}
        y={y + 2}
        width={safeWidth}
        height={Math.max(10, height - 4)}
        rx={6}
        fill={
          payload.certainty === "approx"
            ? `url(#${gradientId})`
            : payload.certainty === "disputed"
              ? "transparent"
              : color
        }
        stroke={payload.certainty === "disputed" ? color : undefined}
        strokeWidth={payload.certainty === "disputed" ? 2 : undefined}
        strokeDasharray={payload.certainty === "disputed" ? "6 4" : undefined}
        opacity={accented ? 0.94 : 0.56}
      />
    </g>
  );
}

function createSpanTooltipFormatter(formatYear: (year: number) => string) {
  return function formatSpanTooltip(_value: unknown, _name: unknown, item: unknown): ReactNode {
    if (typeof item !== "object" || item === null || !("payload" in item)) {
      return null;
    }
    const payload: unknown = item.payload;
    if (
      typeof payload !== "object" ||
      payload === null ||
      !("start" in payload) ||
      !("end" in payload)
    ) {
      return null;
    }
    const start = Number(payload.start);
    const end = Number(payload.end);
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      return null;
    }
    return (
      <span className="font-medium text-foreground tabular-nums">
        {`${formatYear(start)} - ${formatYear(end)} (${Math.round(end - start)} yrs)`}
      </span>
    );
  };
}

/** shadcn + Recharts horizontal range bar chart for overlapping historical lifespans and eras. */
export function SpanRangeChart({
  spans,
  domain,
  overlap,
  activeIndex,
  formatYear,
  onSelect,
}: {
  readonly spans: readonly SpanRangeDatum[];
  readonly domain: readonly [number, number];
  readonly overlap: { readonly start: number; readonly end: number } | null;
  readonly activeIndex: number;
  readonly formatYear: (year: number) => string;
  readonly onSelect: (index: number) => void;
}): ReactNode {
  const gradientPrefix = useId().replace(/:/g, "");
  const height = Math.max(96, spans.length * 36 + 28);
  const config = {
    range: { label: "Span", color: "var(--brand)" },
  } satisfies ChartConfig;

  const renderShape = (props: SpanBarShapeProps) => (
    <SpanBarShape
      {...props}
      activeIndex={activeIndex}
      gradientPrefix={gradientPrefix}
      onSelect={onSelect}
    />
  );

  const chartStyle: CSSProperties & { readonly "--span-h": string } = {
    "--span-h": `${height}px`,
  };

  return (
    <ChartContainer config={config} style={chartStyle} className="aspect-auto h-(--span-h) w-full">
      <BarChart
        data={[...spans]}
        layout="vertical"
        accessibilityLayer
        margin={{ top: 6, right: 12, bottom: 0, left: 0 }}
        barCategoryGap={8}
      >
        <CartesianGrid horizontal={false} strokeDasharray="3 4" />
        <XAxis
          type="number"
          domain={[domain[0], domain[1]]}
          tickLine={false}
          axisLine={false}
          tickFormatter={formatYear}
          tickMargin={6}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={112}
          tickLine={false}
          axisLine={false}
          tickMargin={6}
        />
        {overlap ? (
          <ReferenceArea
            x1={overlap.start}
            x2={overlap.end}
            fill="var(--brand)"
            fillOpacity={0.12}
            stroke="var(--brand)"
            strokeOpacity={0.22}
          />
        ) : null}
        <ChartTooltip
          cursor={{ fill: "var(--foreground)", opacity: 0.04 }}
          content={
            <ChartTooltipContent hideIndicator formatter={createSpanTooltipFormatter(formatYear)} />
          }
        />
        <Bar
          dataKey="range"
          barSize={18}
          isAnimationActive={false}
          shape={renderShape}
          onClick={(_data, index) => {
            if (typeof index === "number") onSelect(index);
          }}
        />
      </BarChart>
    </ChartContainer>
  );
}

/** shadcn + Recharts horizontal bar chart for ranked historical quantities. */
export function RankBarChart({
  items,
  unit,
  activeIndex,
  onSelect,
}: {
  readonly items: readonly RankBarDatum[];
  readonly unit: string;
  readonly activeIndex: number;
  readonly onSelect: (index: number) => void;
}): ReactNode {
  const height = Math.max(112, items.length * 38 + 20);
  const config = {
    value: { label: unit || "Value", color: "var(--brand)" },
  } satisfies ChartConfig;
  const maxVal = Math.max(1, ...items.map((item) => item.value));
  const chartStyle: CSSProperties & { readonly "--rank-h": string } = {
    "--rank-h": `${height}px`,
  };

  return (
    <ChartContainer config={config} style={chartStyle} className="aspect-auto h-(--rank-h) w-full">
      <BarChart
        data={[...items]}
        layout="vertical"
        accessibilityLayer
        margin={{ top: 4, right: 16, bottom: 4, left: 0 }}
        barCategoryGap={8}
      >
        <CartesianGrid horizontal={false} strokeDasharray="3 4" />
        <XAxis type="number" hide domain={[0, maxVal]} />
        <YAxis
          type="category"
          dataKey="name"
          width={118}
          tickLine={false}
          axisLine={false}
          tickMargin={6}
        />
        <ChartTooltip
          cursor={{ fill: "var(--foreground)", opacity: 0.04 }}
          content={<ChartTooltipContent hideIndicator />}
        />
        <Bar
          dataKey="value"
          barSize={18}
          radius={[4, 8, 8, 4]}
          isAnimationActive={false}
          className="cursor-pointer"
          onClick={(_data, index) => {
            if (typeof index === "number") onSelect(index);
          }}
          onMouseEnter={(_data, index) => {
            if (typeof index === "number") onSelect(index);
          }}
        >
          {items.map((item, index) => {
            const accented = index === activeIndex || item.highlight;
            return (
              <Cell
                key={`${item.name}-${index}`}
                fill={accented ? "var(--brand)" : "var(--chart-2)"}
                fillOpacity={accented ? 0.92 : 0.56}
              />
            );
          })}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}
