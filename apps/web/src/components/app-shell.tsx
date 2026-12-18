"use client";

import type { ReactNode } from "react";

import { useState } from "react";

import { ThemeToggle } from "@/components/theme";
import { AccountProvider } from "@/features/auth/account";
import type { Account } from "@/features/auth/account";
import { AccountButton } from "@/features/auth/account-button";
import { dropDraft } from "@/features/chat/draft";
import { HistoryRail } from "@/features/chat/history-rail";

/** The app frame: a floating chat rail on the left, and the page. */
export function AppShell({
  account,
  children,
}: {
  readonly account: Account | null;
  readonly children: ReactNode;
}): ReactNode {
  const [session, setSession] = useState(0);

  return (
    <AccountProvider account={account}>
      <div className="flex min-h-dvh flex-col pt-20 md:px-20 md:pt-0">
        <HistoryRail
          key={account?.id ?? "signed-out"}
          className="fixed top-3 left-3 z-10 md:top-1/2 md:left-4 md:-translate-y-1/2"
          onNewChat={() => {
            dropDraft();
            setSession((current) => current + 1);
          }}
        >
          <ThemeToggle />
          <AccountButton />
        </HistoryRail>
        <div key={`${session}:${account?.id ?? ""}`} className="flex flex-1 flex-col">
          {children}
        </div>
      </div>
    </AccountProvider>
  );
}
