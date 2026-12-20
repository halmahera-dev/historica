import type { Library } from "@openuidev/lang-core";

import { createLibrary, defineComponent } from "@openuidev/lang-core";
import { z } from "zod";

/** Distinguishes visual-first graphic components from compact editorial text cards. */
export type VisualTier = "graphic" | "editorial";

interface ComponentSpec<TSchema extends z.ZodObject = z.ZodObject> {
  readonly name: string;
  readonly description: string;
  readonly props: TSchema;
}

interface LeafComponentSpec<
  TSchema extends z.ZodObject = z.ZodObject,
> extends ComponentSpec<TSchema> {
  readonly visualTier: VisualTier;
}

const certaintySchema = z.enum(["exact", "approx", "disputed"]);

const iconSchema = z.string().optional();

const routeStopSchema = z.object({
  name: z.string(),
  place: z.string().optional(),
  lat: z.number().optional(),
  lon: z.number().optional(),
  year: z.string().optional(),
  detail: z.string().optional(),
  value: z.number().optional(),
  icon: iconSchema,
});

const worldPinSchema = z.object({
  name: z.string(),
  place: z.string().optional(),
  lat: z.number().optional(),
  lon: z.number().optional(),
  era: z.string().optional(),
  note: z.string().optional(),
  highlight: z.boolean().optional(),
  icon: iconSchema,
});

const timelineEventSchema = z.object({
  label: z.string(),
  title: z.string(),
  detail: z.string().optional(),
  highlight: z.boolean().optional(),
  certainty: certaintySchema.optional(),
  icon: iconSchema,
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
  icon: iconSchema,
});

const successionNodeSchema = z.object({
  name: z.string(),
  role: z.string().optional(),
  span: z.string().optional(),
  parent: z.string().optional(),
  highlight: z.boolean().optional(),
  icon: iconSchema,
});

const causeStepSchema = z.object({
  title: z.string(),
  year: z.string().optional(),
  outcome: z.string().optional(),
  icon: iconSchema,
});

const seriesPointSchema = z.object({
  label: z.string(),
  value: z.number(),
  displayValue: z.string().optional(),
  note: z.string().optional(),
  highlight: z.boolean().optional(),
});

const pictogramGroupSchema = z.object({
  label: z.string(),
  value: z.number(),
  displayValue: z.string().optional(),
  note: z.string().optional(),
  highlight: z.boolean().optional(),
});

const realmSchema = z.object({
  name: z.string(),
  year: z.number().optional(),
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

const rankItemSchema = z.object({
  name: z.string(),
  value: z.number(),
  displayValue: z.string().optional(),
  note: z.string().optional(),
  icon: iconSchema,
  highlight: z.boolean().optional(),
});

const matrixCellSchema = z.object({
  text: z.string(),
  state: z.enum(["yes", "no", "partial", "neutral"]).optional(),
});

const matrixRowSchema = z.object({
  label: z.string(),
  icon: iconSchema,
  cells: z.array(matrixCellSchema),
});

const flowNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  icon: iconSchema,
  group: z.enum(["origin", "hub", "destination"]).optional(),
  highlight: z.boolean().optional(),
});

const flowEdgeSchema = z.object({
  from: z.string(),
  to: z.string(),
  label: z.string().optional(),
  weight: z.number().optional(),
});

const routeMapSpec = {
  name: "RouteMap",
  visualTier: "graphic",
  description:
    "Vintage atlas map with an animated route and interactive waypoints, fitted to the stops. Optional value on stops scales leg thickness Minard-style as ships, crew, or armies change, and icon adds a curated glyph. The app places each stop from Wikidata: write name as its English Wikipedia article title, or add place with that title when name differs. Give decimal lat (-90..90) and lon (-180..180) only for a spot with no article, such as open sea.",
  props: z.object({
    title: z.string(),
    stops: z.array(routeStopSchema),
    closedLoop: z.boolean().optional(),
    metricLabel: z.string().optional(),
  }),
} satisfies LeafComponentSpec;

const worldPinSpec = {
  name: "WorldPin",
  visualTier: "graphic",
  description:
    "Vintage atlas locator map fitted to the pins showing where places, battles, or discoveries sat without a route line, with optional curated icons. Pins are placed like RouteMap stops: name or place is an English Wikipedia article title, and lat and lon are only for a spot with no article.",
  props: z.object({
    title: z.string(),
    pins: z.array(worldPinSchema),
  }),
} satisfies LeafComponentSpec;

const timelineSpec = {
  name: "Timeline",
  visualTier: "editorial",
  description:
    "Interactive chronological scrubber and milestone list for sequences of events, eruptions, battles, reigns, or turning points. Each event can set certainty ('exact', 'approx', 'disputed') and an optional curated icon.",
  props: z.object({
    title: z.string(),
    events: z.array(timelineEventSchema),
  }),
} satisfies LeafComponentSpec;

const periodZoomSpec = {
  name: "PeriodZoom",
  visualTier: "graphic",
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
} satisfies LeafComponentSpec;

const lifespansSpec = {
  name: "Lifespans",
  visualTier: "graphic",
  description:
    "Horizontal bar chart on a shared year axis that reveals durations and overlaps for lives, reigns, dynasties, or empires. Use integer years (negative for BC). Each span can set its own certainty ('exact', 'approx', 'disputed') to soften it.",
  props: z.object({
    title: z.string(),
    spans: z.array(lifespanSchema),
    unit: z.string().optional(),
  }),
} satisfies LeafComponentSpec;

const scaleCompareSpec = {
  name: "ScaleCompare",
  visualTier: "graphic",
  description:
    "Proportional visual size or scale comparison with silhouettes and a ruler. Ideal for ships, statues, buildings, people, monuments, or distances.",
  props: z.object({
    title: z.string(),
    unit: z.string(),
    items: z.array(scaleItemSchema),
  }),
} satisfies LeafComponentSpec;

const thenVsNowSpec = {
  name: "ThenVsNow",
  visualTier: "editorial",
  description:
    "Visual contrast pairing an earlier historical state and a later or modern one, with optional curated icons (thenIcon, nowIcon) and proportional bar when values contain numbers.",
  props: z.object({
    title: z.string(),
    thenLabel: z.string(),
    thenValue: z.string(),
    nowLabel: z.string(),
    nowValue: z.string(),
    thenDetail: z.string().optional(),
    nowDetail: z.string().optional(),
    thenIcon: iconSchema,
    nowIcon: iconSchema,
  }),
} satisfies LeafComponentSpec;

const statGridSpec = {
  name: "StatGrid",
  visualTier: "editorial",
  description:
    "Compact grid of 1 to 4 big-number figures with optional curated icons for key dates, durations, distances, populations, or dimensions.",
  props: z.object({
    stats: z.array(statItemSchema),
  }),
} satisfies LeafComponentSpec;

const successionSpec = {
  name: "Succession",
  visualTier: "editorial",
  description:
    "Visual branching lineage tree connecting rulers, dynasties, or heirs. Set parent to an earlier node's exact name to branch, and pass an optional curated icon.",
  props: z.object({
    title: z.string(),
    nodes: z.array(successionNodeSchema),
  }),
} satisfies LeafComponentSpec;

const causeChainSpec = {
  name: "CauseChain",
  visualTier: "editorial",
  description:
    "Connected icon-node flow showing 3 to 5 linked cause-and-effect steps from trigger to outcome. Keep each step title and outcome concise.",
  props: z.object({
    title: z.string(),
    steps: z.array(causeStepSchema),
  }),
} satisfies LeafComponentSpec;

const quoteCardSpec = {
  name: "QuoteCard",
  visualTier: "editorial",
  description: "Attributed primary-source quote or historical inscription.",
  props: z.object({
    quote: z.string(),
    speaker: z.string(),
    context: z.string().optional(),
  }),
} satisfies LeafComponentSpec;

const mythSpec = {
  name: "Myth",
  visualTier: "editorial",
  description:
    'Common wrong belief set against what the evidence shows. Required as the closing Beat visual when mode is "record". Optional verdict is "false", "mostly-false", "partial", or "disputed".',
  props: z.object({
    belief: z.string(),
    record: z.string(),
    source: z.string().optional(),
    verdict: z.enum(["false", "mostly-false", "partial", "disputed"]).optional(),
  }),
} satisfies LeafComponentSpec;

const splitBarSpec = {
  name: "SplitBar",
  visualTier: "graphic",
  description:
    "Proportional stacked bar showing how a whole divides into 2 to 5 parts (survived vs lost, shares, demographics, seats, or budgets). Pass positive numeric values and optional displayValue.",
  props: z.object({
    title: z.string(),
    unit: z.string().optional(),
    segments: z.array(splitSegmentSchema),
  }),
} satisfies LeafComponentSpec;

const seriesChartSpec = {
  name: "SeriesChart",
  visualTier: "graphic",
  description:
    "Area chart showing how a quantity rose or fell across 3 or more historical points (population, territory, coinage purity, inflation, literacy, or casualties). Pass numeric values and a short unit.",
  props: z.object({
    title: z.string(),
    unit: z.string(),
    points: z.array(seriesPointSchema),
  }),
} satisfies LeafComponentSpec;

const rankBarsSpec = {
  name: "RankBars",
  visualTier: "graphic",
  description:
    "Sorted horizontal bar chart comparing 3 to 6 ranked items (army sizes, empire areas, casualties, tonnage, wealth, or top lists) with optional icons and display values.",
  props: z.object({
    title: z.string(),
    unit: z.string(),
    items: z.array(rankItemSchema),
  }),
} satisfies LeafComponentSpec;

const comparisonMatrixSpec = {
  name: "ComparisonMatrix",
  visualTier: "graphic",
  description:
    "Compact visual matrix comparing 2 to 4 columns across 3 to 6 criteria using icon labels and yes/no/partial/neutral indicators. Keep cell text to 1 to 3 words.",
  props: z.object({
    title: z.string(),
    columns: z.array(z.string()),
    rows: z.array(matrixRowSchema),
  }),
} satisfies LeafComponentSpec;

const flowDiagramSpec = {
  name: "FlowDiagram",
  visualTier: "graphic",
  description:
    "Directional node-link diagram showing 3 to 6 nodes and weighted edges for trade webs, alliances, migrations, resource exchanges, or cultural transmission.",
  props: z.object({
    title: z.string(),
    nodes: z.array(flowNodeSchema),
    edges: z.array(flowEdgeSchema),
  }),
} satisfies LeafComponentSpec;

const pictogramSpec = {
  name: "Pictogram",
  visualTier: "graphic",
  description:
    "Isotype chart: rows of one repeated icon, each icon standing for the same count, so numbers of people, ships, soldiers, coins, or buildings read at a glance. 2 to 4 groups with positive values; the app picks how much one icon is worth.",
  props: z.object({
    title: z.string(),
    icon: z.string(),
    unit: z.string(),
    groups: z.array(pictogramGroupSchema),
  }),
} satisfies LeafComponentSpec;

const territoryMapSpec = {
  name: "TerritoryMap",
  visualTier: "graphic",
  description:
    "Historical map shading the land each realm held in one year, with borders from the Cliopatria atlas (3400 BC to 2024). Write each realm name as its English Wikipedia article title, such as Roman Empire or Mughal Empire. year is an integer, negative for BC; a realm can set its own year to show it at a second date. 1 to 4 realms.",
  props: z.object({
    title: z.string(),
    year: z.number(),
    realms: z.array(realmSchema),
  }),
} satisfies LeafComponentSpec;

const imageCardSpec = {
  name: "ImageCard",
  visualTier: "graphic",
  description:
    "Real historical photograph, painting, sculpture, manuscript, or landmark resolved from Wikipedia. Pass a concise Wikipedia article title or search phrase in query; never pass a URL.",
  props: z.object({
    title: z.string(),
    query: z.string(),
    caption: z.string().optional(),
    credit: z.string().optional(),
  }),
} satisfies LeafComponentSpec;

const imagePairSpec = {
  name: "ImagePair",
  visualTier: "graphic",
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
} satisfies LeafComponentSpec;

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
const pictogramDef = defineComponent({ ...pictogramSpec, component: stubRenderer });
const territoryMapDef = defineComponent({ ...territoryMapSpec, component: stubRenderer });
const rankBarsDef = defineComponent({ ...rankBarsSpec, component: stubRenderer });
const comparisonMatrixDef = defineComponent({ ...comparisonMatrixSpec, component: stubRenderer });
const flowDiagramDef = defineComponent({ ...flowDiagramSpec, component: stubRenderer });
const imageCardDef = defineComponent({ ...imageCardSpec, component: stubRenderer });
const imagePairDef = defineComponent({ ...imagePairSpec, component: stubRenderer });

const leafDefinitions = [
  routeMapDef,
  worldPinDef,
  territoryMapDef,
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
  pictogramDef,
  rankBarsDef,
  comparisonMatrixDef,
  flowDiagramDef,
  imageCardDef,
  imagePairDef,
];

const blockRefs = z.union([
  routeMapDef.ref,
  worldPinDef.ref,
  territoryMapDef.ref,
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
  pictogramDef.ref,
  rankBarsDef.ref,
  comparisonMatrixDef.ref,
  flowDiagramDef.ref,
  imageCardDef.ref,
  imagePairDef.ref,
]);

const beatSpec = {
  name: "Beat",
  description:
    "Visual-first beat pairing an optional short narrative heading above the visual (6 to 12 words connecting the story from the previous beat) with one leaf visual (required outside plain mode) and a crisp 1 to 2 sentence caption underneath (each sentence longer than 3 words).",
  props: z.object({
    text: z.string(),
    visual: blockRefs.optional(),
    heading: z.string().optional(),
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
  readonly TerritoryMap: typeof territoryMapSpec;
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
  readonly Pictogram: typeof pictogramSpec;
  readonly RankBars: typeof rankBarsSpec;
  readonly ComparisonMatrix: typeof comparisonMatrixSpec;
  readonly FlowDiagram: typeof flowDiagramSpec;
  readonly ImageCard: typeof imageCardSpec;
  readonly ImagePair: typeof imagePairSpec;
} = {
  Spread: spreadSpec,
  Beat: beatSpec,
  Witness: witnessSpec,
  Myth: mythSpec,
  RouteMap: routeMapSpec,
  WorldPin: worldPinSpec,
  TerritoryMap: territoryMapSpec,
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
  Pictogram: pictogramSpec,
  RankBars: rankBarsSpec,
  ComparisonMatrix: comparisonMatrixSpec,
  FlowDiagram: flowDiagramSpec,
  ImageCard: imageCardSpec,
  ImagePair: imagePairSpec,
};

/** Tier lookup for every registered leaf visual component. */
export const visualTierByName: Readonly<Record<string, VisualTier>> = {
  RouteMap: routeMapSpec.visualTier,
  WorldPin: worldPinSpec.visualTier,
  TerritoryMap: territoryMapSpec.visualTier,
  Timeline: timelineSpec.visualTier,
  PeriodZoom: periodZoomSpec.visualTier,
  Lifespans: lifespansSpec.visualTier,
  ScaleCompare: scaleCompareSpec.visualTier,
  ThenVsNow: thenVsNowSpec.visualTier,
  StatGrid: statGridSpec.visualTier,
  Succession: successionSpec.visualTier,
  CauseChain: causeChainSpec.visualTier,
  QuoteCard: quoteCardSpec.visualTier,
  Myth: mythSpec.visualTier,
  SplitBar: splitBarSpec.visualTier,
  SeriesChart: seriesChartSpec.visualTier,
  Pictogram: pictogramSpec.visualTier,
  RankBars: rankBarsSpec.visualTier,
  ComparisonMatrix: comparisonMatrixSpec.visualTier,
  FlowDiagram: flowDiagramSpec.visualTier,
  ImageCard: imageCardSpec.visualTier,
  ImagePair: imagePairSpec.visualTier,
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
