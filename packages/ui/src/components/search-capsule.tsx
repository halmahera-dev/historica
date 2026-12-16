"use client";

import { Cancel01Icon, FilterIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui/components/input-group";
import {
  SdkPopover,
  SdkPopoverContent,
  SdkPopoverTitle,
  SdkPopoverTrigger,
} from "@workspace/ui/components/ui-controls";
import { cn } from "@workspace/ui/lib/utils";

type Facet = {
  id: string;
  label: string;
  options: { value: string; label: string; count: number }[];
};

type Selected = Record<string, string[]>;

type Narrow = {
  query: string;
  onQuery: (query: string) => void;
  facets: Facet[];
  selected: Selected;
  onSelect: (selected: Selected) => void;
  onClear: () => void;
};

const chipLength = 20;

function chipText(facet: Facet, values: string[]) {
  const labels = values.map(
    (value) => facet.options.find((option) => option.value === value)?.label ?? value,
  );
  const joined = labels.join(", ");
  return labels.length === 1 || joined.length <= chipLength
    ? joined
    : `${facet.label} ${labels.length}`;
}

function useSearchShortcut(input: React.RefObject<HTMLInputElement | null>) {
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("[role=dialog]")) return;
      const find =
        (event.metaKey || event.ctrlKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === "f";
      const slash = event.key === "/" && !target?.closest("input, textarea, [contenteditable]");
      if (!find && !slash) return;
      if (find && document.activeElement === input.current) return;
      event.preventDefault();
      input.current?.focus();
      input.current?.select();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [input]);
}

function SearchCapsule({
  label,
  maxLength,
  query,
  onQuery,
  facets,
  selected,
  onSelect,
  onClear,
}: Narrow & { label: string; maxLength?: number }) {
  const input = React.useRef<HTMLInputElement>(null);
  useSearchShortcut(input);

  const chosen = facets.flatMap((facet) => {
    const values = selected[facet.id] ?? [];
    return values.length ? [{ facet, values }] : [];
  });
  const total = chosen.reduce((sum, { values }) => sum + values.length, 0);

  const toggle = (id: string, value: string) => {
    const values = selected[id] ?? [];
    onSelect({
      ...selected,
      [id]: values.includes(value) ? values.filter((v) => v !== value) : [...values, value],
    });
  };

  return (
    <InputGroup variant="plain" className="h-9 pointer-coarse:h-11">
      <InputGroupAddon>
        <HugeiconsIcon icon={Search01Icon} />
      </InputGroupAddon>
      <span className="flex min-w-0 shrink items-center gap-1 overflow-hidden pl-2 empty:hidden max-md:hidden">
        {chosen.map(({ facet, values }) => (
          <button
            key={facet.id}
            type="button"
            aria-label={`Remove ${facet.label} filter: ${chipText(facet, values)}`}
            onClick={() => onSelect({ ...selected, [facet.id]: [] })}
            className="request-pill max-w-36 min-w-0 pill-in text-xs focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
          >
            <span className="truncate">{chipText(facet, values)}</span>
            <HugeiconsIcon icon={Cancel01Icon} className="size-3 shrink-0 text-muted-foreground" />
          </button>
        ))}
      </span>
      <InputGroupInput
        ref={input}
        type="search"
        autoCapitalize="none"
        autoCorrect="off"
        aria-label={label}
        placeholder="Search"
        maxLength={maxLength}
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        className="min-w-32"
      />
      <InputGroupAddon align="inline-end" className="gap-2 py-0 pr-1">
        <kbd
          data-slot="kbd"
          className="font-mono text-xs max-sm:hidden pointer-coarse:hidden"
          aria-hidden="true"
        >
          /
        </kbd>
        <span className="h-4 w-px bg-border" aria-hidden="true" />
        <SdkPopover>
          <SdkPopoverTrigger
            variant="ghost"
            aria-label={total ? `Filter, ${total} chosen` : "Filter"}
            className="h-7 gap-1.5 pointer-coarse:h-10"
          >
            <HugeiconsIcon icon={FilterIcon} className="size-4" />
            <span className="max-sm:hidden">Filter</span>
            {total ? <Badge variant="brand">{total}</Badge> : null}
          </SdkPopoverTrigger>
          <SdkPopoverContent className="max-h-[min(28rem,70dvh)] w-[min(26rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain">
            <div className="flex items-center justify-between gap-4">
              <SdkPopoverTitle className="text-sm">Filter</SdkPopoverTitle>
              <Button variant="link" size="xs" disabled={!total && !query} onClick={onClear}>
                Clear all
              </Button>
            </div>
            {facets.map((facet) => (
              <fieldset key={facet.id} className="mt-3">
                <legend className="type-label-mono text-muted-foreground">{facet.label}</legend>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {facet.options.map((option) => {
                    const on = selected[facet.id]?.includes(option.value) ?? false;
                    return (
                      <Button
                        key={option.value}
                        variant={on ? "default" : "secondary"}
                        size="sm"
                        aria-pressed={on}
                        disabled={!on && option.count === 0}
                        onClick={() => toggle(facet.id, option.value)}
                        className="max-w-full"
                      >
                        <span className="truncate">{option.label}</span>
                        <span
                          className={cn(
                            "font-mono text-[11px] tabular-nums",
                            !on && "text-muted-foreground",
                          )}
                        >
                          {option.count}
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </SdkPopoverContent>
        </SdkPopover>
      </InputGroupAddon>
    </InputGroup>
  );
}

export { SearchCapsule };
export type { Facet, Narrow, Selected };
