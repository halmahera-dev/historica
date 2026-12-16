"use client";

import type { ReactNode } from "react";

import { useState } from "react";

import { ThemeToggle } from "@/components/theme";
import { ChatRail } from "@/features/chat/chat-rail";

/** The app frame: a floating chat rail on the left, and the page. */
export function AppShell({ children }: { readonly children: ReactNode }): ReactNode {
  const [session, setSession] = useState(0);

  return (
    <div className="flex min-h-dvh flex-col pt-20 md:px-20 md:pt-0">
      <ChatRail
        className="fixed top-3 left-3 z-10 md:top-1/2 md:left-4 md:-translate-y-1/2"
        chats={[]}
        onNewChat={() => setSession((current) => current + 1)}
      />
      <div className="fixed top-3 right-3 z-10">
        <ThemeToggle />
      </div>
      <div key={session} className="flex flex-1 flex-col">
        {children}
      </div>
    </div>
  );
}
