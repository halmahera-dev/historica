"use client";

import { useEffect, useState } from "react";

import { useReducedMotion } from "@workspace/ui/hooks/use-reduced-motion";

interface Frame {
  readonly index: number;
  readonly length: number;
  readonly erasing: boolean;
}

const delayMs = { type: 48, erase: 18, read: 1800, next: 350 };

function step(frame: Frame, question: string): { readonly frame: Frame; readonly after: number } {
  if (frame.erasing) {
    return frame.length > 0
      ? { frame: { ...frame, length: frame.length - 1 }, after: delayMs.erase }
      : { frame: { index: frame.index + 1, length: 0, erasing: false }, after: delayMs.next };
  }
  return frame.length < question.length
    ? { frame: { ...frame, length: frame.length + 1 }, after: delayMs.type }
    : { frame: { ...frame, erasing: true }, after: delayMs.read };
}

/**
 * Types each question out in turn, erases it, and moves to the next, for as long as `typing` is
 * true. Otherwise, and under reduced motion, `text` is the whole current question.
 */
export function useDaydream(
  questions: readonly string[],
  typing: boolean,
): { readonly question: string; readonly text: string; readonly hold: () => void } {
  const reduced = useReducedMotion();
  const [frame, setFrame] = useState<Frame>({ index: 0, length: 0, erasing: false });
  const question = questions[frame.index % Math.max(1, questions.length)] ?? "";
  const animated = typing && !reduced && question !== "";

  useEffect(() => {
    const next = animated ? step(frame, question) : null;
    const timer = next ? window.setTimeout(() => setFrame(next.frame), next.after) : null;
    return () => {
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [animated, frame, question]);

  return {
    question,
    text: animated ? question.slice(0, frame.length) : question,
    hold: () => setFrame({ ...frame, length: question.length, erasing: false }),
  };
}
