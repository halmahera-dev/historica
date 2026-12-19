"use client";

import type { ReactNode } from "react";

import { useEffect, useRef, useState } from "react";

import { Answer } from "@/features/answer/answer";
import { TimeTravel } from "@/features/chat/time-travel";
import type { Trip } from "@/features/chat/time-travel";
import { hasHeadline } from "@/features/chat/transcript";
import type { Exchange, Reply } from "@/features/chat/transcript";
import { lastDrawable } from "@workspace/answer/program";

import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert";
import { useReducedMotion } from "@workspace/ui/hooks/use-reduced-motion";
import { cn } from "@workspace/ui/lib/utils";

const unanswered = {
  title: "Historica couldn't answer",
  detail: "Something went wrong on the way. Try asking again.",
};
const undrawn = {
  title: "Historica couldn't draw this answer",
  detail: "The response could not be rendered visually. Try asking again.",
};

const readerGestures = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

function Reason({ replies }: { readonly replies: readonly Reply[] }): ReactNode {
  const { title, detail } = replies.length === 0 ? unanswered : undrawn;
  return (
    <div className="appear">
      <Alert variant="destructive">
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>{detail}</AlertDescription>
      </Alert>
    </div>
  );
}

function AnswerOrWait({
  replies,
  trip,
  onFollowUp,
}: {
  readonly replies: readonly Reply[];
  readonly trip: Trip | null;
  readonly onFollowUp: ((prompt: string) => void) | null | undefined;
}): ReactNode {
  const finished = lastDrawable(
    replies.filter((reply) => !reply.isStreaming).map((reply) => reply.text),
  );
  if (finished !== undefined) {
    return <Answer program={finished} isStreaming={false} onFollowUp={onFollowUp} />;
  }
  const arriving = replies.find((reply) => reply.isStreaming && hasHeadline(reply));
  if (arriving) return <Answer program={arriving.text} isStreaming />;
  return trip ? <TimeTravel year={trip.year} /> : <Reason replies={replies} />;
}

function holdInPlace(element: HTMLElement, list: HTMLElement): () => void {
  const observer = new ResizeObserver(() => element.scrollIntoView({ behavior: "instant" }));
  const release = (): void => observer.disconnect();
  observer.observe(list);
  for (const gesture of readerGestures) {
    window.addEventListener(gesture, release, { once: true, passive: true });
  }
  return () => {
    release();
    for (const gesture of readerGestures) window.removeEventListener(gesture, release);
  };
}

/**
 * Every question in the chat with its answer, oldest first. `trip` is set while the agent works on
 * the last one. A draft that can be drawn stays on screen until its repaired version is complete.
 * A reopened chat starts at its newest question, and stays there until the reader moves.
 */
export function Conversation({
  exchanges,
  trip,
  onFollowUp,
}: {
  readonly exchanges: readonly Exchange[];
  readonly trip: Trip | null;
  readonly onFollowUp: (prompt: string) => void;
}): ReactNode {
  const reduced = useReducedMotion();
  const list = useRef<HTMLDivElement>(null);
  const latest = useRef<HTMLElement>(null);
  const [openedWith] = useState(exchanges.length);
  const lastIndex = exchanges.length - 1;

  useEffect(() => {
    if (lastIndex < 1 || !list.current || !latest.current) return undefined;
    if (lastIndex >= openedWith) {
      latest.current.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
      return undefined;
    }
    return holdInPlace(latest.current, list.current);
  }, [lastIndex, openedWith, reduced]);

  return (
    <div ref={list} className="mx-auto flex w-full max-w-xl flex-col gap-16">
      {exchanges.map(({ id, question, replies }, index) => {
        const isLast = index === lastIndex;
        return (
          <section
            key={id}
            ref={isLast ? latest : undefined}
            className={cn("flex flex-col gap-8", isLast && index > 0 && "min-h-turn")}
          >
            {question !== null && (
              <div className="ml-auto max-w-md rise-in rounded-3xl bg-accent px-4 py-2.5 text-sm text-pretty text-foreground">
                {question}
              </div>
            )}
            <AnswerOrWait
              replies={replies}
              trip={isLast ? trip : null}
              onFollowUp={isLast ? (trip ? undefined : onFollowUp) : null}
            />
          </section>
        );
      })}
    </div>
  );
}
