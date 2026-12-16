"use client";

import type { DotItemDotProps } from "recharts";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@workspace/ui/components/chart";
import type { ChartConfig } from "@workspace/ui/components/chart";

type TrendPoint = { label: string; value: number };

function TrendDot({
  cx,
  cy,
  index,
  lastIndex,
}: {
  cx?: number;
  cy?: number;
  index?: number;
  lastIndex: number;
}) {
  if (cx === undefined || cy === undefined) return null;
  const latest = index === lastIndex;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={latest ? 5 : 3}
      fill={latest ? "var(--brand)" : "var(--card)"}
      stroke="var(--brand)"
      strokeWidth={1.5}
    />
  );
}

function trendDots(lastIndex: number) {
  return function renderTrendDot({ cx, cy, index }: DotItemDotProps) {
    return <TrendDot key={index} cx={cx} cy={cy} index={index} lastIndex={lastIndex} />;
  };
}

function TrendChart({
  points,
  label,
  formatTick,
}: {
  points: TrendPoint[];
  label: string;
  formatTick?: (value: number) => string;
}) {
  const config = { value: { label, color: "var(--brand)" } } satisfies ChartConfig;
  const lastIndex = points.length - 1;

  return (
    <ChartContainer config={config} className="aspect-auto h-44 w-full">
      <AreaChart data={points} accessibilityLayer margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-value)" stopOpacity={0.18} />
            <stop offset="100%" stopColor="var(--color-value)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={64}
          domain={["auto", "auto"]}
          tickFormatter={formatTick}
        />
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <Area
          dataKey="value"
          type="monotone"
          baseValue="dataMin"
          stroke="var(--color-value)"
          strokeWidth={1.5}
          fill="url(#trend-fill)"
          isAnimationActive={false}
          dot={trendDots(lastIndex)}
        />
      </AreaChart>
    </ChartContainer>
  );
}

export { TrendChart };
