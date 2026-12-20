"use client";

import type { ReactNode } from "react";

import { lazy, Suspense } from "react";

import { useApproach } from "./playback";

/** The MapLibre canvas, loaded only when a map is about to be seen. */
export const LazyMapCanvas = lazy(async () => ({
  default: (await import("./map-canvas")).MapCanvas,
}));

/** Shows the light SVG fallback until the map nears the screen, then swaps in the MapLibre canvas. */
export function MapSlot({
  fallback,
  children,
}: {
  readonly fallback: ReactNode;
  readonly children: ReactNode;
}): ReactNode {
  const { ref, seen } = useApproach();
  return (
    <div ref={ref}>{seen ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}</div>
  );
}
