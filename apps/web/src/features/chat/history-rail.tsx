"use client";

import type { ReactNode } from "react";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { useAccount } from "@/features/auth/account";
import { ChatRail } from "@/features/chat/chat-rail";
import type { ChatSummary } from "@/features/chat/chat-rail";
import { loadConversation } from "@/features/chat/load-conversation";
import { prepareTranscript } from "@/features/chat/transcript-cache";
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

function isChatRecord(value: unknown): value is ChatRecord {
  return typeof value === "object" && value !== null && "id" in value && "question" in value;
}

async function fetchHistory(): Promise<History> {
  const response = await fetch("/api/chats");
  if (response.status === 401) return { status: "expired" };
  if (!response.ok) return { status: "failed" };
  const records: unknown = await response.json();
  if (!Array.isArray(records)) return { status: "failed" };
  return { status: "loaded", chats: records.filter(isChatRecord).map(summarize) };
}

/**
 * The chat rail filled with the signed-in person's saved chats. The list is read as soon as the page
 * loads, and again each time the person reaches for it, while the last one stays on screen.
 */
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
  const router = useRouter();
  const [history, setHistory] = useState<History>({ status: "loading" });
  const loading = useRef(false);

  const load = async (): Promise<void> => {
    if (!account || loading.current) return;
    loading.current = true;
    const next = await fetchHistory().catch((): History => ({ status: "failed" }));
    loading.current = false;
    setHistory((current) =>
      next.status === "failed" && current.status === "loaded" ? current : next,
    );
  };

  const loadOnArrival = useEffectEvent(() => void load());
  useEffect(() => loadOnArrival(), []);

  return (
    <ChatRail
      {...(className === undefined ? {} : { className })}
      chats={history.status === "loaded" ? history.chats : []}
      emptyNote={account ? emptyNotes[history.status] : "Sign in to see your chats."}
      onHistoryIntent={() => void load()}
      onChatIntent={({ id, href }) => {
        router.prefetch(href, { kind: "full" });
        void loadConversation();
        if (account) void prepareTranscript(account.id, id);
      }}
      onNewChat={onNewChat}
    >
      {children}
    </ChatRail>
  );
}
