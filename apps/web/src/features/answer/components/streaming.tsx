"use client";

import type { ReactNode } from "react";

import { useIsStreaming } from "@openuidev/react-lang";
import { createContext, useContext } from "react";

const AnswerStreamingContext = createContext(false);

/** Reads OpenUI's streaming flag once, inside the Renderer, and hands it to every visual below. */
export function AnswerStreaming({ children }: { readonly children: ReactNode }): ReactNode {
  const isStreaming = useIsStreaming();
  return <AnswerStreamingContext value={isStreaming}>{children}</AnswerStreamingContext>;
}

/** True while the answer is still streaming. Outside an answer, such as in the design system, it is false. */
export function useAnswerStreaming(): boolean {
  return useContext(AnswerStreamingContext);
}
