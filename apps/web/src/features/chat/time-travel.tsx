"use client";

import type { ReactNode } from "react";

import { useEffect, useEffectEvent, useRef } from "react";

/** One trip to the past. A `null` year means Saga does not know where the answer is yet. */
export type Trip =
  | { readonly status: "traveling"; readonly year: number | null }
  | { readonly status: "arrived"; readonly year: number | null };

const durationMs = 2400;
const yearsRolledWithoutDestination = 600;

function formatYear(year: number): string {
  if (year <= 0) return `${Math.max(1, -year)} BC`;
  if (year < 1000) return `${year} AD`;
  return String(year);
}

function travel(
  year: number | null,
  counter: HTMLElement | null,
  onArrive: () => void,
): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const from = new Date().getFullYear();
  const to = year ?? from - yearsRolledWithoutDestination;
  const start = performance.now();
  let frame = 0;

  const roll = (now: number): void => {
    const progress = Math.min(1, Math.max(0, (now - start) / durationMs));
    const eased = 1 - (1 - progress) ** 4;
    if (counter) counter.textContent = formatYear(Math.round(from + (to - from) * eased));
    if (progress < 1) frame = requestAnimationFrame(roll);
  };

  if (!reduced) frame = requestAnimationFrame(roll);
  const backgroundSafeTimer = window.setTimeout(onArrive, reduced ? 0 : durationMs);

  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(backgroundSafeTimer);
  };
}

/** The wait for an answer: the hourglass turns over while the year rolls back to it. */
export function TimeTravel({
  trip,
  onArrive,
}: {
  readonly trip: Trip;
  readonly onArrive: () => void;
}): ReactNode {
  const counter = useRef<HTMLParagraphElement>(null);
  const arrive = useEffectEvent(onArrive);
  const { status, year } = trip;

  useEffect(() => {
    const stop = status === "traveling" ? travel(year, counter.current, () => arrive()) : null;
    return () => stop?.();
  }, [status, year]);

  const traveling = status === "traveling";

  return (
    <div className="flex min-h-48 flex-col items-center justify-center text-center">
      <svg
        aria-hidden
        viewBox="0 0 32 32"
        fill="currentColor"
        className={traveling ? "size-16 motion-safe:animate-hourglass" : "size-16"}
      >
        <path d="M10.5 4.6h11c3.6 0 4.7 4.4 1.5 6.4l-5.3 3.7a3 3 0 0 1-3.4 0L9 11C5.8 9 6.9 4.6 10.5 4.6Z" />
        <path
          opacity="0.45"
          d="M10.5 27.4h11c3.6 0 4.7-4.4 1.5-6.4l-5.3-3.7a3 3 0 0 0-3.4 0L9 21c-3.2 2-2.1 6.4 1.5 6.4Z"
        />
      </svg>
      {(traveling || year !== null) && (
        <p ref={counter} aria-hidden={traveling} className="mt-3 type-headline tabular-nums">
          {!traveling && year !== null && formatYear(year)}
        </p>
      )}
      <p role="status" className="mt-2 text-sm text-balance text-muted-foreground">
        {traveling ? "Going back..." : "Saga can't answer yet. We haven't connected the chat."}
      </p>
    </div>
  );
}
