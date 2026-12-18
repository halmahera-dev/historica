"use client";

import type { ReactNode } from "react";

import { Add01Icon, HistoryIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useIsMobile } from "@workspace/ui/hooks/use-mobile";

import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@workspace/ui/components/popover";
import { Rail, RailButton } from "@workspace/ui/components/rail";

/** A past chat, as it is listed in the history panel. */
export interface ChatSummary {
  readonly id: string;
  readonly href: string;
  readonly title: string;
  readonly question: string;
  readonly thumbnail: ReactNode;
}

function ChatList({
  chats,
  emptyNote,
  onPick,
}: {
  readonly chats: readonly ChatSummary[];
  readonly emptyNote: string;
  readonly onPick: () => void;
}): ReactNode {
  if (chats.length === 0) {
    return <p className="px-2 pt-2 pb-1 text-sm text-pretty text-muted-foreground">{emptyNote}</p>;
  }

  return (
    <ul className="mt-2 flex flex-col">
      {chats.map((chat) => (
        <li key={chat.id}>
          <Link
            href={chat.href}
            onClick={onPick}
            className="flex items-center gap-3 rounded-3xl p-2 transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-accent">
              {chat.thumbnail}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-base">{chat.title}</span>
              {chat.question !== chat.title && (
                <span className="truncate text-sm text-muted-foreground">{chat.question}</span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The floating navigation: start a new chat, or open a past one. */
export function ChatRail({
  className,
  chats,
  emptyNote = "No chats yet. The questions you ask will show up here.",
  onHistoryOpen,
  onNewChat,
  children,
}: {
  readonly children?: ReactNode;
  readonly className?: string;
  readonly chats: readonly ChatSummary[];
  readonly emptyNote?: string;
  readonly onHistoryOpen?: () => void;
  readonly onNewChat: () => void;
}): ReactNode {
  const router = useRouter();
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);

  return (
    <Rail aria-label="Chats" className={className}>
      <RailButton
        tooltip="New chat"
        onClick={() => {
          onNewChat();
          router.push("/");
        }}
      >
        <HugeiconsIcon icon={Add01Icon} strokeWidth={1.8} />
      </RailButton>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) onHistoryOpen?.();
        }}
      >
        <PopoverTrigger render={<RailButton tooltip="Chat history" />}>
          <HugeiconsIcon icon={HistoryIcon} strokeWidth={1.8} />
        </PopoverTrigger>
        <PopoverContent
          side={mobile ? "bottom" : "right"}
          align={mobile ? "start" : "center"}
          sideOffset={12}
          alignOffset={mobile ? 0 : -24}
          collisionPadding={12}
        >
          <PopoverTitle>Chats</PopoverTitle>
          <ChatList chats={chats} emptyNote={emptyNote} onPick={() => setOpen(false)} />
        </PopoverContent>
      </Popover>
      {children}
    </Rail>
  );
}
