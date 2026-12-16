"use client";

import type * as React from "react";

import { ArrowUp02Icon, Attachment01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRef } from "react";

import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";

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
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const empty = value.trim() === "" && files.length === 0;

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
        <textarea
          ref={textareaRef}
          rows={1}
          aria-label={label}
          placeholder={placeholder}
          value={value}
          className="field-sizing-content max-h-48 min-w-0 flex-1 resize-none self-center bg-transparent py-1.5 pl-3 text-base outline-none placeholder:text-muted-foreground"
          onChange={(event) => onValueChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }}
        />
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
