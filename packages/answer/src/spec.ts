import type { Library } from "@openuidev/lang-core";

import { createLibrary, defineComponent } from "@openuidev/lang-core";
import { z } from "zod";

interface ComponentSpec<TSchema extends z.ZodObject = z.ZodObject> {
  readonly name: string;
  readonly description: string;
  readonly props: TSchema;
}

const routeStopSchema = z.object({
  name: z.string(),
  lat: z.number(),
  lon: z.number(),
  year: z.string().optional(),
  detail: z.string().optional(),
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
});

const lifespanSchema = z.object({
  name: z.string(),
  start: z.number(),
  end: z.number(),
  label: z.string().optional(),
  highlight: z.boolean().optional(),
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

const routeMapSpec = {
  name: "RouteMap",
  description:
    "Map with an animated route and interactive waypoints, fitted to the stops. Use for voyages, expeditions, migrations, trade routes, or campaigns. Stops use decimal lat (-90..90) and lon (-180..180).",
  props: z.object({
    title: z.string(),
    stops: z.array(routeStopSchema),
    closedLoop: z.boolean().optional(),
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
    "Interactive chronological scrubber and milestone list for sequences of events, eruptions, battles, reigns, or turning points.",
  props: z.object({
    title: z.string(),
    events: z.array(timelineEventSchema),
  }),
} satisfies ComponentSpec;

const lifespansSpec = {
  name: "Lifespans",
  description:
    "Horizontal bar chart on a shared year axis that reveals durations and overlaps for lives, reigns, dynasties, or empires. Use integer years (negative for BC, e.g. -27 for 27 BC).",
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
    'Common wrong belief set against what the evidence shows. Required as the closing Beat visual when mode is "record".',
  props: z.object({
    belief: z.string(),
    record: z.string(),
    source: z.string().optional(),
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
const lifespansDef = defineComponent({ ...lifespansSpec, component: stubRenderer });
const scaleCompareDef = defineComponent({ ...scaleCompareSpec, component: stubRenderer });
const thenVsNowDef = defineComponent({ ...thenVsNowSpec, component: stubRenderer });
const statGridDef = defineComponent({ ...statGridSpec, component: stubRenderer });
const successionDef = defineComponent({ ...successionSpec, component: stubRenderer });
const causeChainDef = defineComponent({ ...causeChainSpec, component: stubRenderer });
const quoteCardDef = defineComponent({ ...quoteCardSpec, component: stubRenderer });
const mythDef = defineComponent({ ...mythSpec, component: stubRenderer });
const seriesChartDef = defineComponent({ ...seriesChartSpec, component: stubRenderer });
const imageCardDef = defineComponent({ ...imageCardSpec, component: stubRenderer });
const imagePairDef = defineComponent({ ...imagePairSpec, component: stubRenderer });

const leafDefinitions = [
  routeMapDef,
  worldPinDef,
  timelineDef,
  lifespansDef,
  scaleCompareDef,
  thenVsNowDef,
  statGridDef,
  successionDef,
  causeChainDef,
  quoteCardDef,
  mythDef,
  seriesChartDef,
  imageCardDef,
  imagePairDef,
];

const blockRefs = z.union([
  routeMapDef.ref,
  worldPinDef.ref,
  timelineDef.ref,
  lifespansDef.ref,
  scaleCompareDef.ref,
  thenVsNowDef.ref,
  statGridDef.ref,
  successionDef.ref,
  causeChainDef.ref,
  quoteCardDef.ref,
  mythDef.ref,
  seriesChartDef.ref,
  imageCardDef.ref,
  imagePairDef.ref,
]);

const beatSpec = {
  name: "Beat",
  description:
    "One narrative paragraph of 2 to 4 plain sentences (each longer than 3 words), plus at most one visual leaf component.",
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
    'Root of every answer. title is a plain one-line answer, not a hook. mode is "story", "person", "record", or "plain". opening, middle, and closing are three required Beats in fixed order, except that "plain" takes only opening. Optional era string and optional Witness ref (required when mode is "person"; pass null for era if era is omitted).',
  props: z.object({
    title: z.string(),
    mode: answerModeSchema,
    opening: beatDef.ref,
    middle: z.optional(beatDef.ref),
    closing: z.optional(beatDef.ref),
    era: z.string().optional(),
    witness: z.optional(witnessDef.ref),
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
  readonly Lifespans: typeof lifespansSpec;
  readonly ScaleCompare: typeof scaleCompareSpec;
  readonly ThenVsNow: typeof thenVsNowSpec;
  readonly StatGrid: typeof statGridSpec;
  readonly Succession: typeof successionSpec;
  readonly CauseChain: typeof causeChainSpec;
  readonly QuoteCard: typeof quoteCardSpec;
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
  Lifespans: lifespansSpec,
  ScaleCompare: scaleCompareSpec,
  ThenVsNow: thenVsNowSpec,
  StatGrid: statGridSpec,
  Succession: successionSpec,
  CauseChain: causeChainSpec,
  QuoteCard: quoteCardSpec,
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
