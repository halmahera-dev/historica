"use client";

import type { Library } from "@openuidev/react-lang";

import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { z } from "zod";

import {
  LifespansView,
  PeriodZoomView,
  TimelineView,
} from "@/features/answer/components/chronology";
import {
  RankBarsView,
  ScaleCompareView,
  SplitBarView,
  StatGridView,
  ThenVsNowView,
} from "@/features/answer/components/comparisons";
import { ComparisonMatrixView, FlowDiagramView } from "@/features/answer/components/diagrams";
import { ImageCardView, ImagePairView } from "@/features/answer/components/images";
import { RouteMapView, WorldPinView } from "@/features/answer/components/maps";
import {
  BeatView,
  CauseChainView,
  MythView,
  QuoteCardView,
  SpreadView,
  SuccessionView,
  WitnessView,
} from "@/features/answer/components/narrative";
import { PictogramView } from "@/features/answer/components/pictogram";
import { AnswerStreaming } from "@/features/answer/components/streaming";
import { SeriesChartView } from "@/features/answer/components/series";
import { TerritoryMapView } from "@/features/answer/components/territory-map";
import { componentMetadata } from "@workspace/answer/spec";

const beatComponent = defineComponent({
  ...componentMetadata.Beat,
  props: z.object({
    text: z.string().optional(),
    visual: componentMetadata.Beat.props.shape.visual,
    heading: z.string().optional(),
  }),
  component: ({ props }) => <BeatView props={props} />,
});

const witnessComponent = defineComponent({
  ...componentMetadata.Witness,
  props: z.object({
    name: z.string().optional(),
    role: z.string().optional(),
    lived: z.string().optional(),
    line: z.string().optional(),
    imageQuery: z.string().optional(),
  }),
  component: ({ props }) => <WitnessView props={props} />,
});

const mythComponent = defineComponent({
  ...componentMetadata.Myth,
  props: z.object({
    belief: z.string().optional(),
    record: z.string().optional(),
    source: z.string().optional(),
    verdict: z.enum(["false", "mostly-false", "partial", "disputed"]).optional(),
  }),
  component: ({ props }) => <MythView props={props} />,
});

const spreadComponent = defineComponent({
  ...componentMetadata.Spread,
  props: z.object({
    title: z.string().optional(),
    mode: z.enum(["story", "person", "record", "plain"]).optional(),
    opening: z.optional(beatComponent.ref),
    middle: z.optional(beatComponent.ref),
    closing: z.optional(beatComponent.ref),
    era: z.string().optional(),
    witness: z.optional(witnessComponent.ref),
    followUps: z.array(z.string()).optional(),
  }),
  component: ({ props }) => (
    <AnswerStreaming>
      <SpreadView props={props} />
    </AnswerStreaming>
  ),
});

/** The OpenUI library the renderer draws answers with, permissive on root slots so beats stream progressively. */
export const sagaLibrary: Library = createLibrary({
  components: [
    spreadComponent,
    beatComponent,
    witnessComponent,
    mythComponent,
    defineComponent({
      ...componentMetadata.RouteMap,
      component: ({ props }) => <RouteMapView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.WorldPin,
      component: ({ props }) => <WorldPinView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.TerritoryMap,
      component: ({ props }) => <TerritoryMapView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.Timeline,
      component: ({ props }) => <TimelineView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.PeriodZoom,
      component: ({ props }) => <PeriodZoomView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.Lifespans,
      component: ({ props }) => <LifespansView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.ScaleCompare,
      component: ({ props }) => <ScaleCompareView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.ThenVsNow,
      component: ({ props }) => <ThenVsNowView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.StatGrid,
      component: ({ props }) => <StatGridView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.Succession,
      component: ({ props }) => <SuccessionView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.CauseChain,
      component: ({ props }) => <CauseChainView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.QuoteCard,
      component: ({ props }) => <QuoteCardView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.SplitBar,
      component: ({ props }) => <SplitBarView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.SeriesChart,
      component: ({ props }) => <SeriesChartView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.Pictogram,
      component: ({ props }) => <PictogramView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.RankBars,
      component: ({ props }) => <RankBarsView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.ComparisonMatrix,
      component: ({ props }) => <ComparisonMatrixView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.FlowDiagram,
      component: ({ props }) => <FlowDiagramView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.ImageCard,
      component: ({ props }) => <ImageCardView props={props} />,
    }),
    defineComponent({
      ...componentMetadata.ImagePair,
      component: ({ props }) => <ImagePairView props={props} />,
    }),
  ],
  root: "Spread",
});
