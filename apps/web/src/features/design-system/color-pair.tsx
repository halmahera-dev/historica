"use client";

import type { ReactNode } from "react";

import { useEffect, useRef, useState } from "react";

type Rgb = readonly [number, number, number];

function paint(layers: readonly string[]): Rgb | null {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    return null;
  }
  for (const layer of layers) {
    context.fillStyle = layer;
    context.fillRect(0, 0, 1, 1);
  }
  const [red = 0, green = 0, blue = 0] = context.getImageData(0, 0, 1, 1).data;
  return [red, green, blue];
}

function channel(value: number): number {
  const unit = value / 255;
  return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
}

function luminance([red, green, blue]: Rgb): number {
  return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
}

function contrast(one: Rgb, other: Rgb): number {
  const [a, b] = [luminance(one), luminance(other)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function level(ratio: number): string {
  if (ratio >= 7) {
    return "AAA";
  }
  if (ratio >= 4.5) {
    return "AA";
  }
  return ratio >= 3 ? "Large text only" : "Fail";
}

export function ColorPair({
  name,
  tokens,
  swatch,
}: {
  readonly name: string;
  readonly tokens: string;
  readonly swatch: string;
}): ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState<number | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return undefined;
    }
    const measure = (): void => {
      const style = getComputedStyle(element);
      const page = getComputedStyle(document.body).backgroundColor;
      const surface = paint([page, style.backgroundColor]);
      const ink = paint([page, style.backgroundColor, style.color]);
      if (surface && ink) {
        setRatio(contrast(surface, ink));
      }
    };
    measure();
    const observer = new MutationObserver(measure);
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-4xl border">
      <div ref={ref} className={swatch}>
        <div className="flex h-24 items-end p-4">
          <span className="text-2xl font-medium">Aa</span>
        </div>
      </div>
      <div className="flex flex-col gap-1 border-t p-3">
        <span className="text-sm font-medium">{name}</span>
        <span className="font-mono text-xs text-muted-foreground">{tokens}</span>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {ratio === null ? "Measuring" : `${ratio.toFixed(2)}:1 ${level(ratio)}`}
        </span>
      </div>
    </div>
  );
}
