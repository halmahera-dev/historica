"use client";

import type { ReactNode } from "react";

import { useState } from "react";

import { useAccount } from "@/features/auth/account";
import { loadChats } from "@/features/chat/actions";
import { ChatRail } from "@/features/chat/chat-rail";
import type { ChatSummary } from "@/features/chat/chat-rail";
import type { ChatRecord } from "@workspace/db/chat";

const dateTimeFormat = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function formatChatTime(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "" : dateTimeFormat.format(date);
}

function summarize({ id, title, question, updatedAt }: ChatRecord): ChatSummary {
  return {
    id,
    href: `/c/${encodeURIComponent(id)}`,
    title: title ?? question,
    question,
    updatedAt: formatChatTime(updatedAt),
  };
}

type History =
  | { readonly status: "loading" | "failed" | "expired" }
  | { readonly status: "loaded"; readonly chats: readonly ChatSummary[] };

const emptyNotes: Record<History["status"], string> = {
  loading: "Looking up your chats...",
  failed: "Your chats couldn't be loaded. Open this again to retry.",
  expired: "Your session ended. Reload the page to sign in again.",
  loaded: "No chats yet. The questions you ask will show up here.",
};

/** The chat rail filled with the signed-in person's saved chats, read each time the list opens. */
export function HistoryRail({
  className,
  onNewChat,
  children,
}: {
  readonly className?: string;
  readonly onNewChat: () => void;
  readonly children?: ReactNode;
}): ReactNode {
  const account = useAccount();
  const [history, setHistory] = useState<History>({ status: "loading" });

  const load = async (): Promise<void> => {
    try {
      const records = await loadChats();
      setHistory(
        records ? { status: "loaded", chats: records.map(summarize) } : { status: "expired" },
      );
    } catch {
      setHistory({ status: "failed" });
    }
  };

  return (
    <ChatRail
      {...(className === undefined ? {} : { className })}
      chats={history.status === "loaded" ? history.chats : []}
      emptyNote={account ? emptyNotes[history.status] : "Sign in to see your chats."}
      onHistoryOpen={() => {
        if (account) void load();
      }}
      onNewChat={onNewChat}
    >
      {children}
    </ChatRail>
  );
}
