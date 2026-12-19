"use client";

import type { ReactNode } from "react";

import { Renderer } from "@openuidev/react-lang";

import { sagaLibrary } from "@/features/answer/library";
import { lastDrawable } from "@/features/answer/program";

import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert";

const unanswered = {
  title: "Historica couldn't answer",
  detail: "Something went wrong on the way. Try asking again.",
};
const undrawn = {
  title: "Historica couldn't draw this answer",
  detail: "The response could not be rendered visually. Try asking again.",
};

/**
 * What the agent said, gated to valid OpenUI Lang once streaming finishes. When the latest question
 * gets nothing drawable, the last answer that was stays on screen with the reason above it.
 */
export function Answer({
  replies,
  isStreaming,
  failed,
}: {
  readonly replies: readonly string[];
  readonly isStreaming: boolean;
  readonly failed: boolean;
}): ReactNode {
  const latest = replies.at(-1);
  const drawn = isStreaming ? latest : lastDrawable(replies);
  const problem = failed ? unanswered : drawn === latest ? null : undrawn;

  return (
    <div className="flex flex-col gap-6">
      {problem && (
        <div className="appear">
          <Alert variant="destructive">
            <AlertTitle>{problem.title}</AlertTitle>
            <AlertDescription>{problem.detail}</AlertDescription>
          </Alert>
        </div>
      )}
      {drawn !== undefined && (
        <Renderer response={drawn} library={sagaLibrary} isStreaming={isStreaming} />
      )}
    </div>
  );
}
