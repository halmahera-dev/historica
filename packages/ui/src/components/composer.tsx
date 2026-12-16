"use client";

import type * as React from "react";

import { ArrowUp02Icon, Attachment01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useId, useRef, useState } from "react";

import { Button } from "@workspace/ui/components/button";
import { useDaydream } from "@workspace/ui/hooks/use-daydream";
import { cn } from "@workspace/ui/lib/utils";

const noSuggestions: readonly string[] = [];

function Composer({
  className,
  label,
  placeholder,
  value,
  onValueChange,
  files,
  onFilesChange,
  onSubmit,
  textareaRef,
  suggestions = noSuggestions,
}: {
  className?: string;
  label: string;
  placeholder?: string;
  value: string;
  onValueChange: (value: string) => void;
  files: readonly File[];
  onFilesChange: (files: readonly File[]) => void;
  onSubmit: () => void;
  textareaRef?: React.Ref<HTMLTextAreaElement>;
  suggestions?: readonly string[];
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const empty = value.trim() === "" && files.length === 0;
  const hintId = useId();
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const dreaming = suggestions.length > 0 && value === "" && !dismissed;
  const daydream = useDaydream(suggestions, dreaming && !focused);
  const offering = dreaming && focused;

  return (
    <form
      data-slot="composer"
      className={cn(
        "w-full rounded-[26px] composer-fill shadow-md transition-shadow has-[textarea:focus-visible]:inset-ring-1 has-[textarea:focus-visible]:inset-ring-ring/60",
        className,
      )}
      onSubmit={(event) => {
        event.preventDefault();
        if (!empty) onSubmit();
      }}
    >
      {files.length > 0 && (
        <ul className="flex flex-wrap gap-1.5 px-3 pt-3">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
              className="flex h-7 max-w-full min-w-0 pill-in items-center gap-1 rounded-full bg-accent pr-0.5 pl-3 text-xs pointer-coarse:h-11"
            >
              <span className="max-w-48 truncate">{file.name}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                className="pointer-coarse:size-11"
                aria-label={`Remove ${file.name}`}
                onClick={(event) => {
                  event.currentTarget.closest("form")?.querySelector("textarea")?.focus();
                  onFilesChange(files.filter((_, other) => other !== index));
                }}
              >
                <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-end gap-1 p-2">
        <div className="relative flex min-w-0 flex-1 self-center">
          <textarea
            ref={textareaRef}
            rows={1}
            aria-label={label}
            aria-describedby={offering ? hintId : undefined}
            placeholder={placeholder}
            value={value}
            className={cn(
              "field-sizing-content max-h-48 w-full min-w-0 resize-none bg-transparent py-1.5 pl-3 text-base outline-none placeholder:text-muted-foreground",
              dreaming && "placeholder:text-transparent",
            )}
            onChange={(event) => onValueChange(event.currentTarget.value)}
            onFocus={() => {
              setFocused(true);
              daydream.hold();
            }}
            onBlur={() => {
              setFocused(false);
              setDismissed(false);
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              const plain = !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey;
              if (offering && event.key === "Tab" && plain) {
                event.preventDefault();
                onValueChange(daydream.question);
              } else if (offering && event.key === "Escape") {
                setDismissed(true);
              } else if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
          {dreaming && (
            <span
              aria-hidden
              data-slot="composer-suggestion"
              className="pointer-events-none absolute inset-0 flex items-center gap-2 pl-3 text-base text-muted-foreground"
            >
              <span className="min-w-0 truncate">
                {daydream.text}
                {!focused && (
                  <span className="ml-px inline-block h-4 w-0.5 translate-y-0.5 animate-caret-blink rounded-full bg-brand motion-reduce:hidden" />
                )}
              </span>
              {focused && (
                <kbd className="shrink-0 rounded-md bg-accent px-1.5 py-0.5 text-xs pointer-coarse:hidden">
                  Tab
                </kbd>
              )}
            </span>
          )}
          {offering && (
            <span id={hintId} className="sr-only">
              {`Press Tab to ask: ${daydream.question} Press Escape to dismiss.`}
            </span>
          )}
        </div>
        <input
          ref={fileInput}
          type="file"
          multiple
          hidden
          onChange={(event) => {
            onFilesChange([...files, ...Array.from(event.currentTarget.files ?? [])]);
            event.currentTarget.value = "";
          }}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-9"
          aria-label="Attach files"
          onClick={() => fileInput.current?.click()}
        >
          <HugeiconsIcon icon={Attachment01Icon} strokeWidth={1.8} className="size-5" />
        </Button>
        <Button
          type="submit"
          variant="brand"
          size="icon"
          className="size-9"
          aria-label="Send"
          disabled={empty}
        >
          <HugeiconsIcon icon={ArrowUp02Icon} strokeWidth={2} className="size-5" />
        </Button>
      </div>
    </form>
  );
}

export { Composer };
