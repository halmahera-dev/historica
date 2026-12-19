"use client";

import type { ReactNode } from "react";

import { ArrowDown01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRenderNode } from "@openuidev/react-lang";
import { createContext, useContext, useMemo, useState } from "react";

import type { HistoricalIconId } from "@workspace/answer/icons";
import { Badge } from "@workspace/ui/components/badge";
import { cn } from "@workspace/ui/lib/utils";

import { HistoricalIcon, readHistoricalIcon } from "./icon-map";
import { WitnessPortrait } from "./images";
import { usePlayback, useView } from "./playback";
import {
  DetailBar,
  VisualPanel,
  computeSuccessionDepths,
  isRecord,
  readArray,
  readBoolean,
  readText,
} from "./shared";

type AnswerMode = "story" | "person" | "record" | "plain";

interface BeatSlotContextValue {
  readonly index: number;
  readonly mode: AnswerMode;
  readonly hasNext: boolean;
  readonly witnessNames: readonly string[];
}

const emptyNames: readonly string[] = [];

type SelectFollowUp = ((prompt: string) => void) | null;

const FollowUpContext = createContext<SelectFollowUp | undefined>(undefined);

/** Lets Spread follow-up pills submit the next question directly. `null` hides the pills. */
export function FollowUpProvider({
  onSelect,
  children,
}: {
  readonly onSelect?: SelectFollowUp;
  readonly children: ReactNode;
}): ReactNode {
  return <FollowUpContext.Provider value={onSelect}>{children}</FollowUpContext.Provider>;
}

const BeatSlotContext = createContext<BeatSlotContextValue>({
  index: 0,
  mode: "story",
  hasNext: false,
  witnessNames: emptyNames,
});

interface SuccessionNode {
  readonly name: string;
  readonly role?: string;
  readonly span?: string;
  readonly parent?: string;
  readonly highlight: boolean;
  readonly icon?: HistoricalIconId;
}

interface CauseStep {
  readonly title: string;
  readonly year?: string;
  readonly outcome?: string;
  readonly icon?: HistoricalIconId;
}

function parseSuccessionNode(raw: unknown): SuccessionNode | null {
  if (!isRecord(raw)) {
    return null;
  }
  const name = readText(raw["name"]);
  if (!name) {
    return null;
  }
  return {
    name,
    role: readText(raw["role"]),
    span: readText(raw["span"]),
    parent: readText(raw["parent"]),
    highlight: readBoolean(raw["highlight"]),
    icon: readHistoricalIcon(raw["icon"]),
  };
}

function parseCauseStep(raw: unknown): CauseStep | null {
  if (!isRecord(raw)) {
    return null;
  }
  const title = readText(raw["title"]);
  if (!title) {
    return null;
  }
  return {
    title,
    year: readText(raw["year"]),
    outcome: readText(raw["outcome"]),
    icon: readHistoricalIcon(raw["icon"]),
  };
}

function computeInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);
  if (words.length === 0) {
    return "?";
  }
  if (words.length === 1) {
    return (words[0]?.[0] ?? "?").toUpperCase();
  }
  return `${words[0]?.[0] ?? ""}${words.at(-1)?.[0] ?? ""}`.toUpperCase();
}

function extractWitnessNames(fullName: string | undefined): readonly string[] {
  if (!fullName) {
    return emptyNames;
  }
  const trimmed = fullName.trim();
  if (trimmed === "") {
    return emptyNames;
  }
  const words = trimmed.split(/\s+/).filter((word) => word.length > 0);
  const candidates = new Set<string>([trimmed]);
  const epithetIndex = words.findIndex(
    (word) => word.toLowerCase() === "the" || word.toLowerCase() === "of",
  );
  if (epithetIndex > 0) {
    const given = words[0];
    if (given && given.length >= 4) {
      candidates.add(given);
    }
  } else if (words.length >= 2) {
    const last = words.at(-1) ?? "";
    const isRegnalOrSuffix = /^[IVXLCDM]+$/u.test(last) || /^(?:Jr|Sr)\.?$/i.test(last);
    const primary = isRegnalOrSuffix ? words[0] : last;
    if (primary && primary.length >= 4) {
      candidates.add(primary);
    }
  }
  return [...candidates].toSorted((a, b) => b.length - a.length);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const numberCuePattern = /\b\d[\d,]*(?:\.\d+)?(?:\s?(?:AD|BC|%|km|m|ft))?\b/g;

function highlightNumbers(text: string, keyPrefix: string): ReactNode {
  const parts: Array<{ readonly key: string; readonly value: string; readonly hit: boolean }> = [];
  let cursor = 0;
  numberCuePattern.lastIndex = 0;
  let match = numberCuePattern.exec(text);
  while (match !== null) {
    if (match.index > cursor) {
      parts.push({
        key: `${keyPrefix}-t-${cursor}`,
        value: text.slice(cursor, match.index),
        hit: false,
      });
    }
    parts.push({ key: `${keyPrefix}-n-${match.index}`, value: match[0], hit: true });
    cursor = match.index + match[0].length;
    match = numberCuePattern.exec(text);
  }
  if (parts.length === 0) {
    return text;
  }
  if (cursor < text.length) {
    parts.push({ key: `${keyPrefix}-t-${cursor}`, value: text.slice(cursor), hit: false });
  }
  return parts.map((part) =>
    part.hit ? (
      <span key={part.key} className="font-medium text-foreground tabular-nums">
        {part.value}
      </span>
    ) : (
      part.value
    ),
  );
}

function HighlightedText({
  text,
  needles,
}: {
  readonly text: string;
  readonly needles: readonly string[];
}): ReactNode {
  if (needles.length === 0) {
    return highlightNumbers(text, "cap");
  }
  const pattern = new RegExp(`\\b(${needles.map(escapeRegex).join("|")})\\b`, "g");
  const segments: Array<{ readonly key: string; readonly value: string; readonly hit: boolean }> =
    [];
  let cursor = 0;
  let match = pattern.exec(text);
  while (match !== null) {
    if (match.index > cursor) {
      segments.push({
        key: `text-${cursor}`,
        value: text.slice(cursor, match.index),
        hit: false,
      });
    }
    segments.push({
      key: `hit-${match.index}`,
      value: match[0],
      hit: true,
    });
    cursor = match.index + match[0].length;
    match = pattern.exec(text);
  }
  if (cursor < text.length) {
    segments.push({
      key: `text-${cursor}`,
      value: text.slice(cursor),
      hit: false,
    });
  }
  if (segments.length === 0) {
    return highlightNumbers(text, "cap");
  }
  return segments.map((segment) =>
    segment.hit ? (
      <mark key={segment.key} className="rounded-sm bg-brand/12 px-1 font-medium text-foreground">
        {segment.value}
      </mark>
    ) : (
      highlightNumbers(segment.value, segment.key)
    ),
  );
}

function BeatSlotProvider({
  index,
  mode,
  hasNext,
  witnessNames,
  children,
}: {
  readonly index: number;
  readonly mode: AnswerMode;
  readonly hasNext: boolean;
  readonly witnessNames: readonly string[];
  readonly children: ReactNode;
}): ReactNode {
  const value = useMemo(
    () => ({ index, mode, hasNext, witnessNames }),
    [index, mode, hasNext, witnessNames],
  );
  return <BeatSlotContext.Provider value={value}>{children}</BeatSlotContext.Provider>;
}

const linkMs = 600;

const indentClasses = ["pl-0", "pl-5", "pl-10", "pl-14"] as const;

/** Lineage or succession tree showing rulers, dynasties, or intellectual heirs. */
export function SuccessionView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const nodes = readArray(props["nodes"], parseSuccessionNode);
  const playback = usePlayback(nodes.length, linkMs);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const hasParents = nodes.some((node) => node.parent !== undefined);
  const depths = hasParents ? computeSuccessionDepths(nodes) : nodes.map(() => 0);
  const activeIndex =
    selectedIndex !== null && selectedIndex < nodes.length ? selectedIndex : playback.step;
  const activeNode = nodes[activeIndex];
  const pick = (index: number): void => {
    setSelectedIndex(index);
    playback.finish();
  };

  return (
    <VisualPanel
      title={title}
      view={playback}
      action={
        nodes.length > 0 ? (
          <Badge variant="secondary">
            <span className="tabular-nums">{`${nodes.length} figures`}</span>
          </Badge>
        ) : null
      }
    >
      <ol className="relative flex flex-col gap-1.5 rounded-3xl bg-accent p-3.5">
        {nodes.map((node, index) => {
          const depth = depths[index] ?? 0;
          const indentClass = indentClasses[depth] ?? "pl-0";
          const active = index === activeIndex;
          const accented = active || node.highlight;
          return (
            <li
              key={`${node.name}-${index}`}
              data-reached={playback.seen && index <= playback.step}
              className={cn("relative flex story-step flex-col", indentClass)}
            >
              <button
                type="button"
                aria-pressed={active}
                onClick={() => pick(index)}
                className={cn(
                  "flex w-full pressable items-center justify-between gap-2 rounded-2xl px-3 py-2 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  accented
                    ? "bg-card shadow-card inset-ring-1 inset-ring-brand/30"
                    : "bg-card/70 hover:bg-card",
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {depth > 0 ? (
                    <span
                      className="-ml-1 h-4 w-3 shrink-0 rounded-bl-md border-b border-l border-brand/45"
                      aria-hidden
                    />
                  ) : null}
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-medium",
                      accented
                        ? "bg-brand text-brand-foreground"
                        : "bg-accent text-muted-foreground",
                    )}
                  >
                    {node.icon ? (
                      <HistoricalIcon name={node.icon} size={13} />
                    ) : (
                      computeInitials(node.name)
                    )}
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <span
                      className={cn(
                        "truncate text-sm font-medium",
                        accented ? "text-brand-text" : "text-foreground",
                      )}
                    >
                      {node.name}
                    </span>
                    {node.role ? (
                      <span className="truncate text-xs text-muted-foreground">{node.role}</span>
                    ) : null}
                  </div>
                </div>
                {node.span ? (
                  <Badge variant={accented ? "brand" : "secondary"} className="shrink-0">
                    <span className="tabular-nums">{node.span}</span>
                  </Badge>
                ) : null}
              </button>
              {!hasParents && index < nodes.length - 1 ? (
                <div className="flex justify-start py-0.5 pl-3 text-brand/60" aria-hidden>
                  <HugeiconsIcon icon={ArrowDown01Icon} size={12} strokeWidth={2} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
      {activeNode ? (
        <DetailBar
          eyebrow={activeNode.parent ? `After ${activeNode.parent}` : undefined}
          title={activeNode.name}
          note={activeNode.role}
          meta={activeNode.span}
        />
      ) : null}
    </VisualPanel>
  );
}

/** Linked cause-and-effect sequence from initial trigger to outcome. */
export function CauseChainView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const steps = readArray(props["steps"], parseCauseStep);
  const playback = usePlayback(steps.length, linkMs);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const activeIndex =
    selectedIndex !== null && selectedIndex < steps.length ? selectedIndex : playback.step;
  const pick = (index: number): void => {
    setSelectedIndex(index);
    playback.finish();
  };

  return (
    <VisualPanel title={title} view={playback}>
      <ol className="flex flex-col rounded-3xl bg-accent p-3.5">
        {steps.map((step, index) => {
          const active = index === activeIndex;
          const last = index === steps.length - 1;
          return (
            <li
              key={`${step.title}-${index}`}
              data-reached={playback.seen && index <= playback.step}
              className="relative flex story-step gap-3"
            >
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  aria-label={`Step ${index + 1}: ${step.title}`}
                  aria-pressed={active}
                  onClick={() => pick(index)}
                  className={cn(
                    "relative z-10 flex size-8 shrink-0 pressable items-center justify-center rounded-full text-xs font-medium shadow-card transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                    active ? "bg-brand text-brand-foreground" : "bg-card text-brand-text",
                  )}
                >
                  {step.icon ? (
                    <HistoricalIcon name={step.icon} size={14} />
                  ) : (
                    <span className="tabular-nums">{index + 1}</span>
                  )}
                </button>
                {!last ? (
                  <span aria-hidden className="my-1 flex flex-1 flex-col items-center justify-end">
                    <span className="w-0.5 flex-1 bg-brand/35" />
                    <HugeiconsIcon
                      icon={ArrowDown01Icon}
                      size={12}
                      strokeWidth={2}
                      className="-mt-1.5 text-brand/60"
                    />
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => pick(index)}
                className={cn(
                  "mb-2 flex min-w-0 flex-1 pressable flex-col gap-0.5 rounded-2xl px-3.5 py-2.5 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  active
                    ? "bg-card shadow-card inset-ring-1 inset-ring-brand/24"
                    : "hover:bg-card/60",
                  last && "mb-0",
                )}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-foreground">{step.title}</span>
                  {step.year ? (
                    <Badge variant={active ? "brand" : "secondary"}>
                      <span className="tabular-nums">{step.year}</span>
                    </Badge>
                  ) : null}
                </div>
                {step.outcome ? (
                  <span className="type-caption text-muted-foreground">{step.outcome}</span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
    </VisualPanel>
  );
}

/** Attributed primary-source quote or inscription card. */
export function QuoteCardView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const quote = readText(props["quote"]);
  const speaker = readText(props["speaker"]);
  const context = readText(props["context"]);

  if (!quote) {
    return null;
  }

  return (
    <blockquote className="flex flex-col gap-3 rounded-4xl bg-card surface-lit p-5 shadow-card">
      <p className="border-l-2 border-brand pl-4 text-base text-pretty text-foreground">{quote}</p>
      {speaker || context ? (
        <footer className="flex flex-wrap items-baseline justify-between gap-2 pl-4">
          {speaker ? <span className="text-sm font-medium text-foreground">{speaker}</span> : null}
          {context ? (
            <span className="text-xs text-muted-foreground tabular-nums">{context}</span>
          ) : null}
        </footer>
      ) : null}
    </blockquote>
  );
}

/** Journal-page card for the historical witness followed in person mode. */
export function WitnessView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const name = readText(props["name"]);
  const role = readText(props["role"]);
  const lived = readText(props["lived"]);
  const line = readText(props["line"]);
  const imageQuery = readText(props["imageQuery"]);

  if (!name) {
    return null;
  }

  return (
    <aside className="flex flex-col gap-4 rounded-4xl bg-card surface-lit p-5 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <span className="type-label text-muted-foreground">Witness</span>
        {lived ? (
          <Badge variant="secondary">
            <span className="tabular-nums">{lived}</span>
          </Badge>
        ) : null}
      </div>
      <div className="flex items-center gap-3.5">
        <WitnessPortrait query={imageQuery ?? name} name={name} initials={computeInitials(name)} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-base font-medium tracking-tight text-foreground">{name}</h3>
          {role ? <p className="type-caption text-muted-foreground">{role}</p> : null}
        </div>
      </div>
      {line ? (
        <blockquote className="border-t border-border pt-3.5">
          <p className="border-l-2 border-brand/45 pl-3.5 text-sm leading-relaxed text-pretty text-foreground">
            {line}
          </p>
        </blockquote>
      ) : null}
    </aside>
  );
}

const verdictLabels: Record<
  string,
  { readonly label: string; readonly variant: "destructive" | "brand" | "secondary" }
> = {
  false: { label: "Myth", variant: "destructive" },
  "mostly-false": { label: "Mostly false", variant: "destructive" },
  partial: { label: "Partly true", variant: "brand" },
  disputed: { label: "Disputed", variant: "secondary" },
};

/** Common misconception struck through to reveal the historical record below once when entering view. */
export function MythView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const belief = readText(props["belief"]);
  const record = readText(props["record"]);
  const source = readText(props["source"]);
  const rawVerdict = readText(props["verdict"]);
  const verdict = rawVerdict ? verdictLabels[rawVerdict] : undefined;
  const { ref, seen } = useView();

  if (!belief && !record) {
    return null;
  }

  const struck = record !== undefined && seen;

  return (
    <section
      ref={ref}
      className="flex flex-col gap-4 rounded-4xl bg-card surface-lit p-5 shadow-card"
    >
      {belief ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="type-label text-muted-foreground">Common belief</span>
            {verdict ? <Badge variant={verdict.variant}>{verdict.label}</Badge> : null}
          </div>
          <div className="relative">
            <p
              className={cn(
                "text-base leading-relaxed text-pretty transition-colors duration-200",
                struck ? "text-muted-foreground" : "text-foreground",
              )}
            >
              {belief}
            </p>
            <p
              aria-hidden
              data-struck={struck ? "true" : "false"}
              className="pointer-events-none absolute inset-0 text-base leading-relaxed text-pretty text-muted-foreground line-through decoration-brand decoration-2 myth-strike"
            >
              {belief}
            </p>
          </div>
        </div>
      ) : null}

      {record ? (
        <div
          data-settled={struck ? "true" : "false"}
          className="flex myth-record flex-col gap-1.5 border-t border-border pt-4"
        >
          <span className="type-label text-brand-text">What the record shows</span>
          <p className="text-base leading-relaxed text-pretty text-foreground">{record}</p>
          {source ? <p className="pt-0.5 text-xs text-muted-foreground">{source}</p> : null}
        </div>
      ) : null}
    </section>
  );
}

/** Visual-first beat pairing a narrative bridge heading, a visual, and a crisp caption below. */
export function BeatView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const renderNode = useRenderNode();
  const { index, mode, hasNext, witnessNames } = useContext(BeatSlotContext);
  const text = readText(props["text"]);
  const heading = mode !== "plain" ? readText(props["heading"]) : undefined;
  const visual = props["visual"];
  const hasVisual = isRecord(visual);
  const { ref, seen } = useView();

  if (!text && !hasVisual && !heading) {
    return null;
  }

  const captionClass =
    hasVisual || mode !== "plain"
      ? "px-1 text-sm leading-relaxed text-pretty text-muted-foreground"
      : "text-base leading-relaxed text-pretty text-foreground";

  const content = (
    <div className="flex flex-col gap-3">
      {heading ? (
        <p className="px-1 text-base leading-snug font-medium tracking-tight text-pretty text-foreground">
          {heading}
        </p>
      ) : null}
      {hasVisual ? renderNode(visual) : null}
      {text ? (
        <p className={captionClass}>
          <HighlightedText text={text} needles={mode === "person" ? witnessNames : emptyNames} />
        </p>
      ) : null}
    </div>
  );

  if (mode === "story") {
    return (
      <div
        ref={ref}
        data-seen={seen}
        className={hasNext ? "relative pb-10 pl-7 sm:pl-8" : "relative pl-7 sm:pl-8"}
      >
        <span aria-hidden className="absolute top-2 left-0 size-2 rounded-full bg-brand" />
        {hasNext ? (
          <span
            aria-hidden
            className="pointer-events-none absolute top-4.5 -bottom-2 left-1 w-px thread-draw -translate-x-1/2 bg-brand/45"
          />
        ) : null}
        {content}
      </div>
    );
  }

  if (mode === "record" && index > 0) {
    return <div className="border-t border-border pt-7">{content}</div>;
  }

  return content;
}

const beatSlots = ["opening", "middle", "closing"] as const;

/** Root spread layout rendering the answer headline, three-beat narrative, and follow-up suggestions. */
export function SpreadView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const renderNode = useRenderNode();
  const onFollowUp = useContext(FollowUpContext);
  const title = readText(props["title"]);
  const era = readText(props["era"]);
  const rawMode = props["mode"];
  const mode: AnswerMode =
    rawMode === "person" || rawMode === "record" || rawMode === "plain" ? rawMode : "story";
  const witness = props["witness"];
  const witnessName =
    isRecord(witness) && isRecord(witness["props"])
      ? readText(witness["props"]["name"])
      : undefined;
  const witnessNames = useMemo(() => extractWitnessNames(witnessName), [witnessName]);
  const followUps = useMemo((): readonly string[] => {
    const raw = props["followUps"];
    if (!Array.isArray(raw)) return [];
    const items: string[] = [];
    for (const entry of raw) {
      const text = readText(entry);
      if (text) items.push(text);
      if (items.length === 3) break;
    }
    return items;
  }, [props]);
  const beats = beatSlots.map((slot) => props[slot] ?? null);

  const beatList = beats.map((beat, index) => {
    const slot = beatSlots[index] ?? "opening";
    if (!isRecord(beat)) {
      return null;
    }
    const hasNext = index < beats.length - 1 && isRecord(beats[index + 1]);
    return (
      <BeatSlotProvider
        key={slot}
        index={index}
        mode={mode}
        hasNext={hasNext}
        witnessNames={witnessNames}
      >
        {renderNode(beat)}
      </BeatSlotProvider>
    );
  });

  return (
    <article className="mx-auto flex w-full max-w-xl flex-col gap-8">
      {title || era ? (
        <header className="flex flex-wrap items-start justify-between gap-4">
          {title ? (
            <h2 className="min-w-0 flex-1 text-xl font-medium tracking-tight text-balance text-foreground sm:text-2xl">
              {title}
            </h2>
          ) : (
            <span />
          )}
          {era ? (
            <Badge variant="brand" className="mt-1 shrink-0">
              <span className="tabular-nums">{era}</span>
            </Badge>
          ) : null}
        </header>
      ) : null}

      {mode === "person" && isRecord(witness) ? renderNode(witness) : null}
      <div className={mode === "story" ? "flex flex-col" : "flex flex-col gap-10"}>{beatList}</div>

      {onFollowUp !== null && followUps.length > 0 && mode !== "plain" ? (
        <nav
          aria-label="Follow-up questions"
          className="flex flex-col gap-2 border-t border-border pt-6"
        >
          <span className="px-1 type-label text-muted-foreground">Ask next</span>
          <div className="flex flex-col gap-1.5">
            {followUps.map((prompt, index) => (
              <button
                key={prompt}
                type="button"
                disabled={!onFollowUp}
                onClick={() => onFollowUp?.(prompt)}
                className={cn(
                  "group flex w-full pressable rise-in items-center justify-between gap-3 rounded-2xl bg-surface-raised px-4 py-3 text-left text-sm text-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-60",
                  index === 0 ? "stagger-0" : index === 1 ? "stagger-1" : "stagger-2",
                )}
              >
                <span className="min-w-0 flex-1 text-pretty">{prompt}</span>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={15}
                  strokeWidth={1.8}
                  className="shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
                />
              </button>
            ))}
          </div>
        </nav>
      ) : null}
    </article>
  );
}
