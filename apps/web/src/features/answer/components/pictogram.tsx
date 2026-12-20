"use client";

import type { CSSProperties, ReactNode } from "react";

import { useState } from "react";

import type { HistoricalIconId } from "@workspace/answer/icons";
import { Badge } from "@workspace/ui/components/badge";
import { cn } from "@workspace/ui/lib/utils";

import { HistoricalIcon, readHistoricalIcon } from "./icon-map";
import { useView } from "./playback";
import {
  DetailBar,
  VisualPanel,
  isRecord,
  readArray,
  readBoolean,
  readNumber,
  readText,
  staggerClass,
} from "./shared";

interface PictogramGroup {
  readonly label: string;
  readonly value: number;
  readonly displayValue?: string;
  readonly note?: string;
  readonly highlight: boolean;
}

/** Whole icons plus the share of one more icon that a value fills. */
export interface IconCount {
  readonly whole: number;
  readonly part: number;
}

const unitSteps = [1, 2, 5] as const;
const mostIconsInRow = 20;
const iconSize = 18;
const smallestPart = 0.1;
const fallbackIcon: HistoricalIconId = "people";

function parseGroup(raw: unknown): PictogramGroup | null {
  if (!isRecord(raw)) {
    return null;
  }
  const label = readText(raw["label"]);
  const value = readNumber(raw["value"]);
  if (!label || value === undefined || value < 0) {
    return null;
  }
  return {
    label,
    value,
    displayValue: readText(raw["displayValue"]),
    note: readText(raw["note"]),
    highlight: readBoolean(raw["highlight"]),
  };
}

/** How much one icon is worth (1, 2, 5, 10, 20, 50...) so the largest group fits in 20 icons. */
export function pictogramUnit(values: readonly number[]): number {
  const largest = Math.max(0, ...values);
  for (let power = 1; power <= 1e15; power *= 10) {
    for (const step of unitSteps) {
      if (largest / (step * power) <= mostIconsInRow) {
        return step * power;
      }
    }
  }
  return largest / mostIconsInRow;
}

/** Splits a value into icons. A small but real value still shows a sliver of one icon. */
export function iconCount(value: number, unit: number): IconCount {
  if (value <= 0 || unit <= 0) {
    return { whole: 0, part: 0 };
  }
  const exact = value / unit;
  const whole = Math.floor(exact + 1e-9);
  const part = exact - whole;
  if (whole === 0) {
    return { whole, part: Math.max(part, smallestPart) };
  }
  return { whole, part: part < 0.05 ? 0 : part };
}

function formatGroupValue(group: PictogramGroup, unit: string): string {
  return group.displayValue ?? `${group.value.toLocaleString("en-US")} ${unit}`.trim();
}

function IconRow({
  icon,
  count,
  tint,
}: {
  readonly icon: HistoricalIconId;
  readonly count: IconCount;
  readonly tint: string;
}): ReactNode {
  const partStyle: CSSProperties & { readonly "--part-w": string } = {
    "--part-w": `${Math.round(count.part * iconSize)}px`,
  };
  return (
    <span aria-hidden className={cn("flex flex-wrap gap-0.5", tint)}>
      {Array.from({ length: count.whole }, (_, index) => (
        <HistoricalIcon key={index} name={icon} size={iconSize} />
      ))}
      {count.part > 0 ? (
        <span style={partStyle} className="inline-flex w-(--part-w) overflow-hidden">
          <HistoricalIcon name={icon} size={iconSize} className="shrink-0" />
        </span>
      ) : null}
    </span>
  );
}

/** Isotype rows of one repeated icon, each icon worth the same count. */
export function PictogramView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const unit = readText(props["unit"]) ?? "";
  const icon = readHistoricalIcon(props["icon"]) ?? fallbackIcon;
  const groups = readArray(props["groups"], parseGroup);
  const view = useView();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (groups.length === 0) {
    return (
      <VisualPanel title={title}>
        <div className="h-16 rounded-2xl bg-accent" />
      </VisualPanel>
    );
  }

  const perIcon = pictogramUnit(groups.map((group) => group.value));
  const defaultIndex = Math.max(
    0,
    groups.findIndex((group) => group.highlight),
  );
  const activeIndex =
    selectedIndex !== null && selectedIndex < groups.length ? selectedIndex : defaultIndex;
  const active = groups[activeIndex];

  return (
    <VisualPanel
      title={title}
      view={view}
      action={
        <Badge variant="secondary">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <HistoricalIcon name={icon} size={12} />
            {`= ${perIcon.toLocaleString("en-US")} ${unit}`.trim()}
          </span>
        </Badge>
      }
    >
      <div className="flex flex-col gap-1.5">
        {groups.map((group, index) => {
          const isActive = index === activeIndex;
          const tint = group.highlight
            ? "text-brand-text"
            : isActive
              ? "text-foreground"
              : "text-foreground/60";
          return (
            <button
              key={`${group.label}-${index}`}
              type="button"
              aria-pressed={isActive}
              aria-label={`${group.label}: ${formatGroupValue(group, unit)}`}
              onClick={() => setSelectedIndex(index)}
              onMouseEnter={() => setSelectedIndex(index)}
              onFocus={() => setSelectedIndex(index)}
              className={cn(
                "flex w-full pressable rise-in flex-col gap-1.5 rounded-2xl px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                staggerClass(index),
                isActive ? "bg-surface-raised" : "hover:bg-accent",
              )}
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-foreground">{group.label}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatGroupValue(group, unit)}
                </span>
              </span>
              <IconRow icon={icon} count={iconCount(group.value, perIcon)} tint={tint} />
            </button>
          );
        })}
      </div>

      {active ? (
        <DetailBar
          eyebrow={formatGroupValue(active, unit)}
          title={active.label}
          note={active.note}
        />
      ) : null}
    </VisualPanel>
  );
}
