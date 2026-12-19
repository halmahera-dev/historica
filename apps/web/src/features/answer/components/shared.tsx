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

/** Unified detail readout rendered below interactive answer drawings. */
export function DetailBar({
  eyebrow,
  title,
  meta,
  note,
}: {
  readonly eyebrow?: string;
  readonly title: string;
  readonly meta?: string;
  readonly note?: string;
}): ReactNode {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl bg-surface-raised px-3.5 py-2.5">
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
        {eyebrow ? (
          <span className="text-xs font-medium text-brand-text tabular-nums">{eyebrow}</span>
        ) : null}
        <span className="text-sm font-medium text-foreground">{title}</span>
        {note ? <span className="type-caption text-muted-foreground">{note}</span> : null}
      </div>
      {meta ? (
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{meta}</span>
      ) : null}
    </div>
  );
}

/** Computes clamped tree depth per succession node, tolerating out-of-order parents and cycles. */
export function computeSuccessionDepths(
  nodes: readonly { readonly name: string; readonly parent?: string }[],
): readonly number[] {
  const indexByKey = new Map<string, number>();
  for (const [index, node] of nodes.entries()) {
    const key = node.name.trim().toLowerCase();
    if (!indexByKey.has(key)) {
      indexByKey.set(key, index);
    }
  }
  const memo = new Map<number, number>();
  const resolveDepth = (index: number, visiting: Set<number>): number => {
    const cached = memo.get(index);
    if (cached !== undefined) {
      return cached;
    }
    if (visiting.has(index)) {
      return 0;
    }
    const parentName = nodes[index]?.parent?.trim().toLowerCase();
    const parentIndex = parentName ? indexByKey.get(parentName) : undefined;
    if (parentIndex === undefined || parentIndex === index) {
      memo.set(index, 0);
      return 0;
    }
    visiting.add(index);
    const depth = Math.min(3, resolveDepth(parentIndex, visiting) + 1);
    visiting.delete(index);
    memo.set(index, depth);
    return depth;
  };
  return nodes.map((_, index) => resolveDepth(index, new Set()));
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
