"use client";

import type { RefCallback } from "react";

import { useCallback, useEffect, useState } from "react";

import { useReducedMotion } from "@workspace/ui/hooks/use-reduced-motion";

/** Whether a drawing has reached the part of the screen the reader is looking at. */
export interface View {
  readonly ref: RefCallback<HTMLElement>;
  readonly seen: boolean;
}

/** Where an ordered drawing is in its story. */
export interface Playback extends View {
  readonly step: number;
  readonly finish: () => void;
}

/** Reports once when an element scrolls into the reading area, or immediately under reduced motion. */
export function useView(): View {
  const reduced = useReducedMotion();
  const [inView, setInView] = useState(false);
  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setInView(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.1 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, seen: reduced || inView };
}

/**
 * Walks through `count` steps once the drawing is in view, and waits at the end for steps that are
 * still streaming in. `finish` jumps to the last step. Under reduced motion it starts there.
 */
export function usePlayback(count: number, stepMs: number): Playback {
  const { ref, seen } = useView();
  const reduced = useReducedMotion();
  const [reached, setReached] = useState(0);
  const last = Math.max(0, count - 1);
  const step = reduced ? last : Math.min(reached, last);

  useEffect(() => {
    if (!seen || step >= last) return undefined;
    const timer = window.setTimeout(() => setReached(step + 1), stepMs);
    return () => window.clearTimeout(timer);
  }, [seen, step, last, stepMs]);

  return { ref, seen, step, finish: () => setReached(Infinity) };
}
