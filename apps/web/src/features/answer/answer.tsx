"use client";

import type { ReactNode } from "react";

import { Renderer } from "@openuidev/react-lang";

import { ImageStreamingProvider } from "@/features/answer/components/images";
import { FollowUpProvider } from "@/features/answer/components/narrative";
import { sagaLibrary } from "@/features/answer/library";

/**
 * One answer, drawn from its OpenUI program. It fills in while the program is still streaming.
 * Without `onFollowUp` its suggested questions can't be picked, and `null` hides them.
 */
export function Answer({
  program,
  isStreaming,
  onFollowUp,
}: {
  readonly program: string;
  readonly isStreaming: boolean;
  readonly onFollowUp?: ((prompt: string) => void) | null;
}): ReactNode {
  return (
    <ImageStreamingProvider isStreaming={isStreaming}>
      <FollowUpProvider onSelect={onFollowUp}>
        <Renderer response={program} library={sagaLibrary} isStreaming={isStreaming} />
      </FollowUpProvider>
    </ImageStreamingProvider>
  );
}
