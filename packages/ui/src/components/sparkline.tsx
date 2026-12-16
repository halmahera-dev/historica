"use client";

import { Area, AreaChart, YAxis } from "recharts";

import { ChartContainer } from "@workspace/ui/components/chart";
import type { ChartConfig } from "@workspace/ui/components/chart";

const config = { value: { color: "var(--brand)" } } satisfies ChartConfig;

const SIZE = { width: 240, height: 48 };

const noDataPath =
  "M 0 21 C 12 20 20 26 32 26 S 52 21 64 24 S 82 27 96 21 S 132 27 152 25 S 180 20 196 20 S 218 30 228 28 S 237 24 240 24";

function Sparkline({
  values,
  surface = "card",
}: {
  values: number[];
  surface?: "card" | "background";
}) {
  const hasData = values.length >= 2 && values.some((value) => value !== 0);

  if (!hasData) {
    return (
      <div className="relative flex h-12 w-full items-center justify-center" aria-hidden="true">
        <svg viewBox="0 0 240 48" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <path
            d={noDataPath}
            fill="none"
            stroke="var(--border)"
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          className={`relative rounded-full border px-3 py-1 text-xs leading-none text-muted-foreground ${surface === "card" ? "bg-card" : "bg-background"}`}
        >
          No data
        </span>
      </div>
    );
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  return (
    <ChartContainer
      config={config}
      initialDimension={SIZE}
      className="aspect-auto h-12 w-full"
      aria-hidden="true"
    >
      <AreaChart
        data={values.map((value) => ({ value }))}
        margin={{ top: 6, right: 0, bottom: 0, left: 0 }}
        accessibilityLayer={false}
      >
        <YAxis hide domain={[min - span * 0.15, max + span * 0.08]} />
        <Area
          dataKey="value"
          type="linear"
          baseValue="dataMin"
          stroke="var(--color-value)"
          strokeWidth={1.5}
          fill="var(--color-value)"
          fillOpacity={0.12}
          dot={false}
          activeDot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
  );
}

export { Sparkline };
