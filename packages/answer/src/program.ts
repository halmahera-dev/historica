import type { ParseResult } from "@openuidev/lang-core";

import { createParser, split, tokenize } from "@openuidev/lang-core";

import { serverSpecLibrary, visualTierByName } from "./spec";

/** Result of checking a completed reply. A `drawable` one can be shown, though its writing may still break Saga's rules. */
export interface OpenUIValidation {
  readonly valid: boolean;
  readonly drawable: boolean;
  readonly result: ParseResult | null;
  readonly errors: readonly string[];
}

interface ParsedElement {
  readonly typeName: string;
  readonly props: Record<string, unknown>;
}

const fenceLinePattern = /^\s*```/m;
const flourishPattern = /[\u2013\u2014\u2018\u2019\u201C\u201D\u2026]/u;
const tripleDotPattern = /\.\.\./;
const exclamationPattern = /!/;
const digitPattern = /\p{Nd}/u;
const sentenceBreakPattern =
  /(?<=[.!?\u061F\u0964][)"']?)\s+|(?<=[\u3002\uFF01\uFF1F][\u300D\u300F]?)(?![\u300D\u300F])\s*/u;
const unspacedScriptPattern =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;
const wordSegmenter = new Intl.Segmenter(undefined, { granularity: "word" });

const protectedAbbreviationPattern =
  /\b(?:c|ca|approx|est|vs|etc|st|mt|dr|mr|mrs|ms|jr|sr|prof|gen|col|lt|capt|rev|fig|vol|no)\.(?=\s)/gi;
const multiDotAcronymPattern = /\b(?:[A-Za-z]\.){2,}/g;
const singleInitialPattern = /\b[A-Z]\.(?=\s+[A-Z])/g;
const dotPlaceholder = "\u0000";

const beatSlots = ["opening", "middle", "closing"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asElement(node: unknown): ParsedElement | null {
  if (!isRecord(node)) return null;
  const typeName = node["typeName"];
  const props = node["props"];
  if (typeof typeName !== "string" || !isRecord(props)) return null;
  return { typeName, props };
}

function maskPeriods(match: string): string {
  return match.replaceAll(".", dotPlaceholder);
}

/** Splits paragraph text into sentences without breaking on decimals or common abbreviations. */
export function splitSentences(text: string): readonly string[] {
  const trimmed = text.trim();
  if (trimmed === "") return [];
  const masked = trimmed
    .replace(multiDotAcronymPattern, maskPeriods)
    .replace(protectedAbbreviationPattern, maskPeriods)
    .replace(singleInitialPattern, maskPeriods);
  return masked
    .split(sentenceBreakPattern)
    .map((sentence) => sentence.replaceAll(dotPlaceholder, ".").trim())
    .filter((sentence) => sentence.length > 0);
}

function countWords(sentence: string): number {
  if (unspacedScriptPattern.test(sentence)) {
    return [...wordSegmenter.segment(sentence)].filter((part) => part.isWordLike).length;
  }
  return sentence
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
}

const maxBeatWords = 45;
const maxSentenceWords = 30;

function validateBeatText(
  slot: (typeof beatSlots)[number],
  text: string,
  isPlain: boolean,
): string[] {
  const errors: string[] = [];
  if (exclamationPattern.test(text)) {
    errors.push(`Do not use "!" in Beat text (found in ${slot}).`);
  }
  if (!isPlain && slot === "opening" && !digitPattern.test(text)) {
    errors.push("The opening Beat text must include real numbers (at least one digit).");
  }
  const sentences = splitSentences(text);
  const maxSentences = isPlain ? 3 : 2;
  if (sentences.length < 1 || sentences.length > maxSentences) {
    errors.push(
      `The ${slot} Beat must have 1 to ${maxSentences} crisp caption sentences (got ${sentences.length}).`,
    );
  }
  const beatWords = countWords(text);
  if (beatWords > maxBeatWords) {
    errors.push(
      `The ${slot} Beat is ${beatWords} words. Keep it under ${maxBeatWords} by letting the visual carry the data.`,
    );
  }
  for (const sentence of sentences) {
    if (countWords(sentence) > maxSentenceWords) {
      errors.push(
        `A sentence in the ${slot} Beat runs over ${maxSentenceWords} words. Split or shorten it: "${sentence}"`,
      );
    }
    if (countWords(sentence) <= 3) {
      errors.push(
        `Every sentence in the ${slot} Beat must be longer than 3 words (short sentence: "${sentence}").`,
      );
    }
  }
  return errors;
}

function slotsOf(mode: unknown): readonly (typeof beatSlots)[number][] {
  return mode === "plain" ? ["opening"] : beatSlots;
}

function beatText(root: ParsedElement, slot: (typeof beatSlots)[number]): string | null {
  const beat = asElement(root.props[slot]);
  const text = beat?.typeName === "Beat" ? beat.props["text"] : undefined;
  return typeof text === "string" && text.trim() !== "" ? text : null;
}

function missingParts(root: ParsedElement): string[] {
  if (root.typeName !== "Spread") return [`Root must be Spread(...), got ${root.typeName}.`];
  return slotsOf(root.props["mode"])
    .filter((slot) => beatText(root, slot) === null)
    .map((slot) => `Spread is missing a valid ${slot} Beat.`);
}

function writingErrors(root: ParsedElement): string[] {
  const mode = root.props["mode"];
  const isPlain = mode === "plain";
  const seenVisuals = new Set<string>();
  let graphicCount = 0;
  const editorialNames: string[] = [];
  const errors = slotsOf(mode).flatMap((slot) => {
    const text = beatText(root, slot);
    const beatErrors = text === null ? [] : validateBeatText(slot, text, isPlain);
    if (!isPlain) {
      const beatEl = asElement(root.props[slot]);
      const rawHeading = beatEl?.props["heading"];
      if (typeof rawHeading === "string" && rawHeading.trim() !== "") {
        const heading = rawHeading.trim();
        if (exclamationPattern.test(heading)) {
          beatErrors.push(`Do not use "!" in the ${slot} Beat heading.`);
        }
        const headingWords = countWords(heading);
        if (headingWords > 14) {
          beatErrors.push(
            `The ${slot} Beat heading is ${headingWords} words. Keep it to 14 words or fewer so it reads as a short story bridge.`,
          );
        }
      }
      const visual = asElement(beatEl?.props["visual"]);
      if (visual === null) {
        beatErrors.push(`The ${slot} Beat needs a visual component.`);
      } else if (seenVisuals.has(visual.typeName)) {
        beatErrors.push(
          `Do not repeat ${visual.typeName} in the same Spread. Pick a different visual for ${slot}.`,
        );
      } else {
        seenVisuals.add(visual.typeName);
        const tier = visualTierByName[visual.typeName];
        if (tier === "graphic") {
          graphicCount += 1;
        } else if (tier === "editorial") {
          editorialNames.push(visual.typeName);
        }
      }
    }
    return beatErrors;
  });
  if (!isPlain && seenVisuals.size === beatSlots.length && graphicCount < 2) {
    errors.push(
      `Use at least 2 graphic visuals (maps, charts, diagrams, or images) and at most 1 editorial card per Spread. Found ${graphicCount} graphic and ${editorialNames.length} editorial (${editorialNames.join(", ")}).`,
    );
  }
  const closingVisual = asElement(asElement(root.props["closing"])?.props["visual"]);

  if (mode === "person" && asElement(root.props["witness"])?.typeName !== "Witness") {
    errors.push('Mode "person" requires a Witness statement as the 7th argument on Spread.');
  }
  if (mode === "record" && closingVisual?.typeName !== "Myth") {
    errors.push('Mode "record" requires a Myth visual on the closing Beat.');
  }
  if (mode === "plain" && (root.props["middle"] || root.props["closing"])) {
    errors.push('Mode "plain" takes only the opening Beat. Remove middle and closing.');
  }
  return errors;
}

function visualsOf(root: ParsedElement): readonly string[] {
  return slotsOf(root.props["mode"]).flatMap((slot) => {
    const visual = asElement(asElement(root.props[slot])?.props["visual"]);
    return visual ? [visual.typeName] : [];
  });
}

/** The visual component of each Beat, in reading order, for a parsed reply. */
export function beatVisuals(result: ParseResult | null): readonly string[] {
  const root = asElement(result?.root);
  return root ? visualsOf(root) : [];
}

const parser = createParser(serverSpecLibrary.toJSONSchema(), serverSpecLibrary.root);

function findStrayText(source: string): boolean {
  const statements = split(tokenize(source));
  if (statements.length === 0) {
    return true;
  }
  let cursor = 0;
  for (const statement of statements) {
    const start = statement.start ?? 0;
    const end = statement.end ?? source.length;
    if (source.slice(cursor, start).trim() !== "") {
      return true;
    }
    cursor = end;
  }
  return source.slice(cursor).trim() !== "";
}

function undrawable(error: string): OpenUIValidation {
  return { valid: false, drawable: false, result: null, errors: [error] };
}

/** Validates a completed reply against Saga's OpenUI library without stripping code fences. */
export function validateOpenUI(raw: string): OpenUIValidation {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return undrawable("Empty reply. Output OpenUI Lang starting with root = Spread(...).");
  }
  if (fenceLinePattern.test(trimmed)) {
    return undrawable("Do not wrap OpenUI Lang in markdown code fences.");
  }
  if (findStrayText(trimmed)) {
    return undrawable("Reply contains prose or non-statement text outside OpenUI Lang statements.");
  }

  const result = parser.parse(trimmed);
  const broken = result.root
    ? missingParts(result.root)
    : ["Missing root = Spread(...) statement."];
  if (result.meta.incomplete) {
    broken.push("Program is truncated or has unclosed strings or brackets.");
  }
  for (const error of result.meta.errors) {
    broken.push(error.message);
  }
  if (result.meta.unresolved.length > 0) {
    broken.push(`Unresolved references: ${result.meta.unresolved.join(", ")}`);
  }

  const writing = result.root ? writingErrors(result.root) : [];
  if (flourishPattern.test(trimmed) || tripleDotPattern.test(trimmed)) {
    writing.push(
      'Use plain punctuation: no em dashes, en dashes, smart quotes, or ellipses ("..." or unicode ellipsis).',
    );
  }

  return {
    valid: broken.length === 0 && writing.length === 0,
    drawable: broken.length === 0,
    result,
    errors: [...broken, ...writing],
  };
}

/** The newest reply that can be drawn, even if its writing broke a rule that repairs did not fix. */
export function lastDrawable(replies: readonly string[]): string | undefined {
  return replies.findLast((reply) => validateOpenUI(reply).drawable);
}

const dashPattern = /[\u2013\u2014]/gu;
const ellipsisPattern = /\u2026|\.{3}/gu;
const curlyQuotes = new Set(["\u2018", "\u2019", "\u201C", "\u201D"]);
const stringDelimiters = new Set(['"', "'"]);

function straightenQuotes(raw: string): string {
  let delimiter: string | null = null;
  let escaped = false;
  let text = "";
  for (const char of raw) {
    if (delimiter !== null && !escaped && curlyQuotes.has(char)) {
      text += delimiter === '"' ? "'" : "\\'";
      continue;
    }
    text += char;
    if (escaped) {
      escaped = false;
    } else if (delimiter !== null && char === "\\") {
      escaped = true;
    } else if (delimiter === null && stringDelimiters.has(char)) {
      delimiter = char;
    } else if (char === delimiter) {
      delimiter = null;
    }
  }
  return text;
}

/**
 * The program with dashes, curly quotes and ellipses swapped for the plain marks the writing rules
 * ask for. A curly quote becomes an apostrophe that can't close the string it sits in. Fixing these
 * here costs nothing, where asking the model again re-sends the whole chat.
 */
export function tidyProgram(raw: string): string {
  return straightenQuotes(raw).replace(dashPattern, "-").replace(ellipsisPattern, ".");
}

/** The headline of an answer that can be drawn, which names the chat it opens. */
export function answerTitle(raw: string): string | null {
  const { drawable, result } = validateOpenUI(tidyProgram(raw));
  const title = drawable ? result?.root?.props["title"] : undefined;
  return typeof title === "string" && title.trim() !== "" ? title.trim() : null;
}
