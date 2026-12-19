"use client";

import type { ReactNode } from "react";

import Link from "next/link";
import { useState } from "react";

import { ThemeToggle } from "@/components/theme";
import { AccountProvider } from "@/features/auth/account";
import type { Account } from "@/features/auth/account";
import { AccountButton } from "@/features/auth/account-button";
import { dropDraft } from "@/features/chat/draft";
import { HistoryRail } from "@/features/chat/history-rail";

/** The app frame: the brand mark, a floating chat rail on the left, and the page. */
export function AppShell({
  account,
  children,
}: {
  readonly account: Account | null;
  readonly children: ReactNode;
}): ReactNode {
  const [session, setSession] = useState(0);

  const startNewChat = (): void => {
    dropDraft();
    setSession((current) => current + 1);
  };

  return (
    <AccountProvider account={account}>
      <div className="flex min-h-dvh flex-col pt-20 md:px-20 md:pt-0">
        <Link
          href="/"
          onClick={startNewChat}
          className="fixed top-3 right-3 z-10 inline-flex h-11 pressable items-center gap-2.5 rounded-full px-2.5 text-sm font-medium text-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/40 md:top-4 md:right-auto md:left-4 md:h-auto md:py-1.5"
        >
          <img
            src="/historica.svg"
            alt=""
            width={28}
            height={28}
            className="size-7 shrink-0 rounded-lg"
          />
          <span>Historica</span>
        </Link>
        <HistoryRail
          key={account?.id ?? "signed-out"}
          className="fixed top-3 left-3 z-10 md:top-1/2 md:left-4 md:-translate-y-1/2"
          onNewChat={startNewChat}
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
