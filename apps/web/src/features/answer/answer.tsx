"use client";

import type { ReactNode } from "react";

import { Renderer } from "@openuidev/react-lang";

import { FollowUpProvider } from "@/features/answer/components/narrative";
import { sagaLibrary } from "@/features/answer/library";
import { lastDrawable } from "@workspace/answer/program";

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
  question,
  replies,
  isStreaming,
  failed,
  onFollowUp,
}: {
  readonly question?: string | null;
  readonly replies: readonly string[];
  readonly isStreaming: boolean;
  readonly failed: boolean;
  readonly onFollowUp?: (prompt: string) => void;
}): ReactNode {
  const latest = replies.at(-1);
  const drawn = isStreaming ? latest : lastDrawable(replies);
  const problem = failed ? unanswered : drawn === latest ? null : undrawn;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-8">
      {question ? (
        <div className="ml-auto max-w-md rise-in rounded-3xl bg-accent px-4 py-2.5 text-sm text-pretty text-foreground">
          {question}
        </div>
      ) : null}
      {problem && (
        <div className="appear">
          <Alert variant="destructive">
            <AlertTitle>{problem.title}</AlertTitle>
            <AlertDescription>{problem.detail}</AlertDescription>
          </Alert>
        </div>
      )}
      {drawn !== undefined && (
        <FollowUpProvider onSelect={isStreaming ? undefined : onFollowUp}>
          <Renderer response={drawn} library={sagaLibrary} isStreaming={isStreaming} />
        </FollowUpProvider>
      )}
    </div>
  );
}
