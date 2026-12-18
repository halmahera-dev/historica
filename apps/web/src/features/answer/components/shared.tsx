import type { ReactNode } from "react";

import type { View } from "./playback";

const staggerList = ["stagger-0", "stagger-1", "stagger-2", "stagger-3", "stagger-4"] as const;

/** Returns a static stagger utility class clamped to the supported range. */
export function staggerClass(index: number): string {
  const clamped = Math.max(0, Math.min(staggerList.length - 1, index));
  return staggerList[clamped] ?? "stagger-0";
}

/** Formats an integer year with BC or AD suffixes when appropriate. */
export function formatYear(year: number): string {
  const rounded = Math.round(year);
  if (rounded <= 0) {
    return `${Math.max(1, -rounded)} BC`;
  }
  if (rounded < 1000) {
    return `${rounded} AD`;
  }
  return String(rounded);
}

/** Reads a trimmed non-empty string from an unknown streaming prop. */
export function readText(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/** Reads a finite number from an unknown streaming prop. */
export function readNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

/** Reads a boolean from an unknown streaming prop. */
export function readBoolean(value: unknown): boolean {
  return value === true;
}

/** Checks if a streaming value is a plain non-null record. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Filters and parses an unknown array prop safely while streaming. */
export function readArray<TItem>(
  value: unknown,
  parse: (entry: unknown) => TItem | null,
): readonly TItem[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const items: TItem[] = [];
  for (const entry of value) {
    const parsed = parse(entry);
    if (parsed !== null) {
      items.push(parsed);
    }
  }
  return items;
}

/** Shared panel wrapper for OpenUI visual cards. Given a `view`, its drawing holds until it is seen. */
export function VisualPanel({
  title,
  action,
  view,
  children,
}: {
  readonly title?: string;
  readonly action?: ReactNode;
  readonly view?: View;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <section
      ref={view?.ref}
      data-seen={view?.seen}
      className="flex flex-col gap-4 rounded-4xl bg-card surface-lit p-5 shadow-card"
    >
      {title || action ? (
        <header className="flex flex-wrap items-baseline justify-between gap-2">
          {title ? <h3 className="type-title text-foreground">{title}</h3> : <span />}
          {action}
        </header>
      ) : null}
      {children}
    </section>
  );
}
