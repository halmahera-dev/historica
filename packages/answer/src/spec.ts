import type { Library } from "@openuidev/lang-core";

import { createLibrary, defineComponent } from "@openuidev/lang-core";
import { z } from "zod";

interface ComponentSpec<TSchema extends z.ZodObject = z.ZodObject> {
  readonly name: string;
  readonly description: string;
  readonly props: TSchema;
}

const certaintySchema = z.enum(["exact", "approx", "disputed"]);

const routeStopSchema = z.object({
  name: z.string(),
  lat: z.number(),
  lon: z.number(),
  year: z.string().optional(),
  detail: z.string().optional(),
  value: z.number().optional(),
});

const worldPinSchema = z.object({
  name: z.string(),
  lat: z.number(),
  lon: z.number(),
  era: z.string().optional(),
  note: z.string().optional(),
  highlight: z.boolean().optional(),
});

const timelineEventSchema = z.object({
  label: z.string(),
  title: z.string(),
  detail: z.string().optional(),
  highlight: z.boolean().optional(),
  certainty: certaintySchema.optional(),
});

const lifespanSchema = z.object({
  name: z.string(),
  start: z.number(),
  end: z.number(),
  label: z.string().optional(),
  highlight: z.boolean().optional(),
  certainty: certaintySchema.optional(),
});

const scaleItemSchema = z.object({
  name: z.string(),
  value: z.number(),
  displayValue: z.string().optional(),
  note: z.string().optional(),
  silhouette: z.enum(["ship", "statue", "building", "person", "monument", "bar"]).optional(),
  highlight: z.boolean().optional(),
});

const statItemSchema = z.object({
  label: z.string(),
  value: z.string(),
  sublabel: z.string().optional(),
  highlight: z.boolean().optional(),
});

const successionNodeSchema = z.object({
  name: z.string(),
  role: z.string().optional(),
  span: z.string().optional(),
  parent: z.string().optional(),
  highlight: z.boolean().optional(),
});

const causeStepSchema = z.object({
  title: z.string(),
  year: z.string().optional(),
  outcome: z.string().optional(),
});

const seriesPointSchema = z.object({
  label: z.string(),
  value: z.number(),
  displayValue: z.string().optional(),
  note: z.string().optional(),
  highlight: z.boolean().optional(),
});

const splitSegmentSchema = z.object({
  label: z.string(),
  value: z.number(),
  displayValue: z.string().optional(),
  note: z.string().optional(),
  highlight: z.boolean().optional(),
});

const routeMapSpec = {
  name: "RouteMap",
  description:
    "Map with an animated route and interactive waypoints, fitted to the stops. Optional value on stops scales leg thickness Minard-style as ships, crew, or armies change. Stops use decimal lat (-90..90) and lon (-180..180).",
  props: z.object({
    title: z.string(),
    stops: z.array(routeStopSchema),
    closedLoop: z.boolean().optional(),
    metricLabel: z.string().optional(),
  }),
} satisfies ComponentSpec;

const worldPinSpec = {
  name: "WorldPin",
  description:
    "Locator map fitted to the pins showing where places, empires, battles, or discoveries sat without a route line. Pins use decimal lat and lon.",
  props: z.object({
    title: z.string(),
    pins: z.array(worldPinSchema),
  }),
} satisfies ComponentSpec;

const timelineSpec = {
  name: "Timeline",
  description:
    "Interactive chronological scrubber and milestone list for sequences of events, eruptions, battles, reigns, or turning points. Each event can set its own certainty ('exact', 'approx', 'disputed') to mark an approximate date with a dashed hollow ring.",
  props: z.object({
    title: z.string(),
    events: z.array(timelineEventSchema),
  }),
} satisfies ComponentSpec;

const periodZoomSpec = {
  name: "PeriodZoom",
  description:
    "Macro-to-micro timeline pairing a bird's-eye era bar (macroStart..macroEnd) with a highlighted bracket zooming into a focused turning point (focusStart..focusEnd) and 2 to 4 events.",
  props: z.object({
    title: z.string(),
    macroLabel: z.string(),
    macroStart: z.number(),
    macroEnd: z.number(),
    focusLabel: z.string(),
    focusStart: z.number(),
    focusEnd: z.number(),
    events: z.array(timelineEventSchema),
  }),
} satisfies ComponentSpec;

const lifespansSpec = {
  name: "Lifespans",
  description:
    "Horizontal bar chart on a shared year axis that reveals durations and overlaps for lives, reigns, dynasties, or empires. Use integer years (negative for BC). Each span can set its own certainty ('exact', 'approx', 'disputed') to soften it.",
  props: z.object({
    title: z.string(),
    spans: z.array(lifespanSchema),
    unit: z.string().optional(),
  }),
} satisfies ComponentSpec;

const scaleCompareSpec = {
  name: "ScaleCompare",
  description:
    "Proportional visual size or scale comparison with silhouettes and a ruler. Ideal for ships, statues, buildings, people, monuments, or distances.",
  props: z.object({
    title: z.string(),
    unit: z.string(),
    items: z.array(scaleItemSchema),
  }),
} satisfies ComponentSpec;

const thenVsNowSpec = {
  name: "ThenVsNow",
  description:
    "Side-by-side contrast between an earlier historical state and a later or modern one.",
  props: z.object({
    title: z.string(),
    thenLabel: z.string(),
    thenValue: z.string(),
    nowLabel: z.string(),
    nowValue: z.string(),
    thenDetail: z.string().optional(),
    nowDetail: z.string().optional(),
  }),
} satisfies ComponentSpec;

const statGridSpec = {
  name: "StatGrid",
  description:
    "Grid of 1 to 4 big-number figures for key dates, durations, distances, populations, or dimensions.",
  props: z.object({
    stats: z.array(statItemSchema),
  }),
} satisfies ComponentSpec;

const successionSpec = {
  name: "Succession",
  description:
    "Succession line or family tree connecting rulers, dynasties, or lineages. Set parent to an earlier node's exact name to branch.",
  props: z.object({
    title: z.string(),
    nodes: z.array(successionNodeSchema),
  }),
} satisfies ComponentSpec;

const causeChainSpec = {
  name: "CauseChain",
  description: "Cause-and-effect chain showing 3 to 5 linked steps from trigger to outcome.",
  props: z.object({
    title: z.string(),
    steps: z.array(causeStepSchema),
  }),
} satisfies ComponentSpec;

const quoteCardSpec = {
  name: "QuoteCard",
  description: "Attributed primary-source quote or historical inscription.",
  props: z.object({
    quote: z.string(),
    speaker: z.string(),
    context: z.string().optional(),
  }),
} satisfies ComponentSpec;

const mythSpec = {
  name: "Myth",
  description:
    'Common wrong belief set against what the evidence shows. Required as the closing Beat visual when mode is "record". Optional verdict is "false", "mostly-false", "partial", or "disputed".',
  props: z.object({
    belief: z.string(),
    record: z.string(),
    source: z.string().optional(),
    verdict: z.enum(["false", "mostly-false", "partial", "disputed"]).optional(),
  }),
} satisfies ComponentSpec;

const splitBarSpec = {
  name: "SplitBar",
  description:
    "Proportional stacked bar showing how a whole divides into 2 to 5 parts (survived vs lost, shares, demographics, seats, or budgets). Pass positive numeric values and optional displayValue.",
  props: z.object({
    title: z.string(),
    unit: z.string().optional(),
    segments: z.array(splitSegmentSchema),
  }),
} satisfies ComponentSpec;

const seriesChartSpec = {
  name: "SeriesChart",
  description:
    "Line chart showing how a quantity rose or fell across 3 or more historical points (population, territory, coinage purity, inflation, literacy, or casualties). Pass numeric values and a short unit.",
  props: z.object({
    title: z.string(),
    unit: z.string(),
    points: z.array(seriesPointSchema),
  }),
} satisfies ComponentSpec;

const imageCardSpec = {
  name: "ImageCard",
  description:
    "Real historical photograph, painting, sculpture, manuscript, or landmark resolved from Wikipedia. Pass a concise Wikipedia article title or search phrase in query; never pass a URL.",
  props: z.object({
    title: z.string(),
    query: z.string(),
    caption: z.string().optional(),
    credit: z.string().optional(),
  }),
} satisfies ComponentSpec;

const imagePairSpec = {
  name: "ImagePair",
  description:
    "Two real historical images side by side (stacking on phones) to compare two people, artifacts, buildings, or places visually. Pass concise Wikipedia article titles in leftQuery and rightQuery; never pass URLs.",
  props: z.object({
    title: z.string(),
    leftLabel: z.string(),
    leftQuery: z.string(),
    rightLabel: z.string(),
    rightQuery: z.string(),
    leftCaption: z.string().optional(),
    rightCaption: z.string().optional(),
  }),
} satisfies ComponentSpec;

const stubRenderer = (): null => null;

const routeMapDef = defineComponent({ ...routeMapSpec, component: stubRenderer });
const worldPinDef = defineComponent({ ...worldPinSpec, component: stubRenderer });
const timelineDef = defineComponent({ ...timelineSpec, component: stubRenderer });
const periodZoomDef = defineComponent({ ...periodZoomSpec, component: stubRenderer });
const lifespansDef = defineComponent({ ...lifespansSpec, component: stubRenderer });
const scaleCompareDef = defineComponent({ ...scaleCompareSpec, component: stubRenderer });
const thenVsNowDef = defineComponent({ ...thenVsNowSpec, component: stubRenderer });
const statGridDef = defineComponent({ ...statGridSpec, component: stubRenderer });
const successionDef = defineComponent({ ...successionSpec, component: stubRenderer });
const causeChainDef = defineComponent({ ...causeChainSpec, component: stubRenderer });
const quoteCardDef = defineComponent({ ...quoteCardSpec, component: stubRenderer });
const mythDef = defineComponent({ ...mythSpec, component: stubRenderer });
const splitBarDef = defineComponent({ ...splitBarSpec, component: stubRenderer });
const seriesChartDef = defineComponent({ ...seriesChartSpec, component: stubRenderer });
const imageCardDef = defineComponent({ ...imageCardSpec, component: stubRenderer });
const imagePairDef = defineComponent({ ...imagePairSpec, component: stubRenderer });

const leafDefinitions = [
  routeMapDef,
  worldPinDef,
  timelineDef,
  periodZoomDef,
  lifespansDef,
  scaleCompareDef,
  thenVsNowDef,
  statGridDef,
  successionDef,
  causeChainDef,
  quoteCardDef,
  mythDef,
  splitBarDef,
  seriesChartDef,
  imageCardDef,
  imagePairDef,
];

const blockRefs = z.union([
  routeMapDef.ref,
  worldPinDef.ref,
  timelineDef.ref,
  periodZoomDef.ref,
  lifespansDef.ref,
  scaleCompareDef.ref,
  thenVsNowDef.ref,
  statGridDef.ref,
  successionDef.ref,
  causeChainDef.ref,
  quoteCardDef.ref,
  mythDef.ref,
  splitBarDef.ref,
  seriesChartDef.ref,
  imageCardDef.ref,
  imagePairDef.ref,
]);

const beatSpec = {
  name: "Beat",
  description:
    "Visual-first beat pairing one leaf visual (required outside plain mode) with a crisp 1 to 2 sentence caption underneath (each sentence longer than 3 words).",
  props: z.object({
    text: z.string(),
    visual: blockRefs.optional(),
  }),
} satisfies ComponentSpec;

const witnessSpec = {
  name: "Witness",
  description:
    'The real historical person followed when mode is "person", with their role, years lived, an optional short quote or journal line, and an optional Wikipedia article title in imageQuery for their portrait.',
  props: z.object({
    name: z.string(),
    role: z.string(),
    lived: z.string(),
    line: z.string().optional(),
    imageQuery: z.string().optional(),
  }),
} satisfies ComponentSpec;

const beatDef = defineComponent({ ...beatSpec, component: stubRenderer });
const witnessDef = defineComponent({ ...witnessSpec, component: stubRenderer });

const answerModeSchema = z.enum(["story", "person", "record", "plain"]);

const spreadSpec = {
  name: "Spread",
  description:
    'Root of every answer. title is a plain one-line answer, not a hook. mode is "story", "person", "record", or "plain". opening, middle, and closing are three required Beats in fixed order, except that "plain" takes only opening. Optional era string, optional Witness ref (required when mode is "person"; pass null when omitted), and optional followUps array of 3 short next questions.',
  props: z.object({
    title: z.string(),
    mode: answerModeSchema,
    opening: beatDef.ref,
    middle: z.optional(beatDef.ref),
    closing: z.optional(beatDef.ref),
    era: z.string().optional(),
    witness: z.optional(witnessDef.ref),
    followUps: z.array(z.string()).optional(),
  }),
} satisfies ComponentSpec;

/** The OpenUI components Saga can answer with. Add one here, then give it a view in `apps/web/src/features/answer/library.tsx`. */
export const componentMetadata: {
  readonly Spread: typeof spreadSpec;
  readonly Beat: typeof beatSpec;
  readonly Witness: typeof witnessSpec;
  readonly Myth: typeof mythSpec;
  readonly RouteMap: typeof routeMapSpec;
  readonly WorldPin: typeof worldPinSpec;
  readonly Timeline: typeof timelineSpec;
  readonly PeriodZoom: typeof periodZoomSpec;
  readonly Lifespans: typeof lifespansSpec;
  readonly ScaleCompare: typeof scaleCompareSpec;
  readonly ThenVsNow: typeof thenVsNowSpec;
  readonly StatGrid: typeof statGridSpec;
  readonly Succession: typeof successionSpec;
  readonly CauseChain: typeof causeChainSpec;
  readonly QuoteCard: typeof quoteCardSpec;
  readonly SplitBar: typeof splitBarSpec;
  readonly SeriesChart: typeof seriesChartSpec;
  readonly ImageCard: typeof imageCardSpec;
  readonly ImagePair: typeof imagePairSpec;
} = {
  Spread: spreadSpec,
  Beat: beatSpec,
  Witness: witnessSpec,
  Myth: mythSpec,
  RouteMap: routeMapSpec,
  WorldPin: worldPinSpec,
  Timeline: timelineSpec,
  PeriodZoom: periodZoomSpec,
  Lifespans: lifespansSpec,
  ScaleCompare: scaleCompareSpec,
  ThenVsNow: thenVsNowSpec,
  StatGrid: statGridSpec,
  Succession: successionSpec,
  CauseChain: causeChainSpec,
  QuoteCard: quoteCardSpec,
  SplitBar: splitBarSpec,
  SeriesChart: seriesChartSpec,
  ImageCard: imageCardSpec,
  ImagePair: imagePairSpec,
};

/** Server-safe OpenUI library used to generate the agent's prompt and to parse its answers. */
export const serverSpecLibrary: Library<() => null, never> = createLibrary({
  components: [
    defineComponent({ ...spreadSpec, component: stubRenderer }),
    beatDef,
    witnessDef,
    ...leafDefinitions,
  ],
  root: "Spread",
});
