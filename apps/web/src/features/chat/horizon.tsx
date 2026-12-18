"use client";

import type { ReactNode } from "react";

import { createContext, useContext, useMemo, useState, ViewTransition } from "react";

const HorizonContext = createContext<{
  readonly started: boolean;
  readonly setStarted: (started: boolean) => void;
} | null>(null);

/** Holds whether a chat has started, so the fresh-chat backdrop can leave with the welcome. */
export function HorizonProvider({ children }: { readonly children: ReactNode }): ReactNode {
  const [started, setStarted] = useState(false);
  const value = useMemo(() => ({ started, setStarted }), [started]);

  return <HorizonContext.Provider value={value}>{children}</HorizonContext.Provider>;
}

function ignore(): void {}

/** Says whether the current chat has started. Does nothing where there is no backdrop. */
export function useSetStarted(): (started: boolean) => void {
  return useContext(HorizonContext)?.setStarted ?? ignore;
}

/** The server-rendered landscape backdrop, shown until the chat starts. */
export function BackdropLayer({ children }: { readonly children: ReactNode }): ReactNode {
  if (useContext(HorizonContext)?.started) return null;

  return (
    <ViewTransition default="none" enter="stage-return" exit="painting-leave">
      <div className="pointer-events-none fixed inset-0 -z-10">{children}</div>
    </ViewTransition>
  );
}
