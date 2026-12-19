"use client";

import type { ReactNode } from "react";

import { Add01Icon, ArrowDown02Icon, HistoryIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { useIsMobile } from "@workspace/ui/hooks/use-mobile";
import { cn } from "@workspace/ui/lib/utils";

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
  readonly updatedAt: string;
}

function ChatList({
  chats,
  emptyNote,
  onPick,
  onChatIntent,
}: {
  readonly chats: readonly ChatSummary[];
  readonly emptyNote: string;
  readonly onPick: () => void;
  readonly onChatIntent: ((chat: ChatSummary) => void) | undefined;
}): ReactNode {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const measure = useCallback((): void => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollDown(el.scrollHeight - el.scrollTop - el.clientHeight > 8);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return undefined;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure]);

  if (chats.length === 0) {
    return <p className="px-2 pt-2 pb-1 text-sm text-pretty text-muted-foreground">{emptyNote}</p>;
  }

  return (
    <div className="relative mt-2 min-h-0 flex-1">
      <div
        ref={scrollerRef}
        onScroll={measure}
        className="max-h-80 overflow-y-auto overscroll-contain pb-2"
      >
        <ul className="flex flex-col">
          {chats.map((chat) => (
            <li key={chat.id}>
              <Link
                href={chat.href}
                prefetch={false}
                onClick={onPick}
                onPointerEnter={() => onChatIntent?.(chat)}
                onFocus={() => onChatIntent?.(chat)}
                className="flex pressable flex-col gap-0.5 rounded-2xl px-3 py-2.5 transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                <span className="truncate text-sm font-medium text-foreground">{chat.title}</span>
                {chat.question !== chat.title && (
                  <span className="truncate text-xs text-muted-foreground">{chat.question}</span>
                )}
                {chat.updatedAt ? (
                  <span className="pt-0.5 text-xs text-faint-foreground tabular-nums">
                    {chat.updatedAt}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute -inset-x-3 -bottom-3 h-16 bg-linear-to-t from-popover via-popover/85 to-transparent transition-opacity ease-out",
          canScrollDown ? "opacity-100 duration-180" : "opacity-0 duration-140",
        )}
      />

      <button
        type="button"
        aria-label="Scroll to more chats"
        tabIndex={canScrollDown ? 0 : -1}
        onClick={() => {
          const el = scrollerRef.current;
          if (!el) return;
          el.scrollBy({ top: Math.max(180, el.clientHeight * 0.75), behavior: "smooth" });
        }}
        className={cn(
          "absolute bottom-0 left-1/2 flex size-8 -translate-x-1/2 pressable items-center justify-center rounded-full bg-popover text-foreground shadow-md inset-ring-1 inset-ring-border transition-opacity ease-out outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/40",
          canScrollDown
            ? "scale-100 opacity-100 duration-180"
            : "pointer-events-none scale-95 opacity-0 duration-140",
        )}
      >
        <HugeiconsIcon icon={ArrowDown02Icon} size={15} strokeWidth={1.9} />
      </button>
    </div>
  );
}

/**
 * The floating navigation: start a new chat, or open a past one. An intent callback runs when the
 * person reaches for the list or for a chat, before they open it.
 */
export function ChatRail({
  className,
  chats,
  emptyNote = "No chats yet. The questions you ask will show up here.",
  onHistoryIntent,
  onChatIntent,
  onNewChat,
  children,
}: {
  readonly children?: ReactNode;
  readonly className?: string;
  readonly chats: readonly ChatSummary[];
  readonly emptyNote?: string;
  readonly onHistoryIntent?: () => void;
  readonly onChatIntent?: (chat: ChatSummary) => void;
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
          if (next) onHistoryIntent?.();
        }}
      >
        <PopoverTrigger
          render={
            <RailButton
              tooltip="Chat history"
              onPointerEnter={onHistoryIntent}
              onFocus={onHistoryIntent}
            />
          }
        >
          <HugeiconsIcon icon={HistoryIcon} strokeWidth={1.8} />
        </PopoverTrigger>
        <PopoverContent
          side={mobile ? "bottom" : "right"}
          align={mobile ? "start" : "center"}
          sideOffset={12}
          alignOffset={mobile ? 0 : -24}
          collisionPadding={12}
          className="flex flex-col overflow-hidden"
        >
          <PopoverTitle className="shrink-0">Chats</PopoverTitle>
          <ChatList
            chats={chats}
            emptyNote={emptyNote}
            onPick={() => setOpen(false)}
            onChatIntent={onChatIntent}
          />
        </PopoverContent>
      </Popover>
      {children}
    </Rail>
  );
}
