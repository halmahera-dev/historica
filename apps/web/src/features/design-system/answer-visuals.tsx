"use client";

import type { ReactNode } from "react";

import { Renderer } from "@openuidev/react-lang";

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
  CauseChainView,
  MythView,
  QuoteCardView,
  SuccessionView,
  WitnessView,
} from "@/features/answer/components/narrative";
import { PictogramView } from "@/features/answer/components/pictogram";
import { SeriesChartView } from "@/features/answer/components/series";
import { TerritoryMapView } from "@/features/answer/components/territory-map";
import { sagaLibrary } from "@/features/answer/library";
import { examplePrograms } from "@workspace/answer/examples";
import { Block, Section } from "@/features/design-system/parts";

function Column({ children }: { readonly children: ReactNode }): ReactNode {
  return <div className="w-full max-w-xl">{children}</div>;
}

/** Living showcase of all 24 OpenUI answer components using checkable historical examples. */
export function AnswerVisuals(): ReactNode {
  return (
    <Section
      id="answers"
      title="Answer visuals"
      note="The 24 OpenUI components drawn inside a max-w-xl column with vintage CARTO maps, Cliopatria borders, and curated Hugeicons."
    >
      <Block
        name="Spread and Beat"
        use="Root answer layout in story mode with opening, middle, and closing Beats rendered through OpenUI."
      >
        <div className="w-full max-w-xl rounded-4xl bg-background p-5 shadow-card">
          <Renderer response={examplePrograms[0] ?? ""} library={sagaLibrary} isStreaming={false} />
        </div>
      </Block>

      <Block name="Witness" use="Journal card introducing the person followed in person mode.">
        <Column>
          <WitnessView
            props={{
              name: "Antonio Pigafetta",
              role: "Chronicler aboard the Trinidad and Victoria",
              lived: "c. 1491 - c. 1531",
              line: "We ate biscuit, which was no longer biscuit, but powder of biscuits swarming with worms.",
            }}
          />
        </Column>
      </Block>

      <Block
        name="RouteMap"
        use="Vintage CARTO MapLibre GL map with leg-by-leg playback, Minard-style line widths, Wikidata coordinates, and curated stop icons."
      >
        <Column>
          <RouteMapView
            props={{
              title: "Magellan and Elcano's westward voyage",
              closedLoop: true,
              metricLabel: "ships",
              stops: [
                {
                  name: "Seville",
                  lat: 37.39,
                  lon: -5.98,
                  year: "1519",
                  detail: "Five ships depart down the Guadalquivir",
                  value: 5,
                  icon: "ship",
                },
                {
                  name: "Strait of Magellan",
                  lat: -53.5,
                  lon: -70.9,
                  year: "1520",
                  detail: "38 days through the southern channel",
                  value: 3,
                  icon: "compass",
                },
                {
                  name: "Guam",
                  lat: 13.44,
                  lon: 144.79,
                  year: "1521",
                  detail: "First landfall after 99 days across the Pacific",
                  value: 3,
                  icon: "anchor",
                },
                {
                  name: "Cebu",
                  lat: 10.31,
                  lon: 123.89,
                  year: "1521",
                  detail: "Magellan killed at Mactan",
                  value: 2,
                  icon: "sword",
                },
                {
                  name: "Seville",
                  lat: 37.39,
                  lon: -5.98,
                  year: "1522",
                  detail: "Victoria returns with 18 survivors",
                  value: 1,
                  icon: "flag",
                },
              ],
            }}
          />
        </Column>
      </Block>

      <Block
        name="WorldPin"
        use="Vintage CARTO locator map fitted to global or regional pins with Wikidata coordinates and optional curated icons."
      >
        <div className="flex flex-col gap-5">
          <Column>
            <WorldPinView
              props={{
                title: "Mediterranean powers, 200 BC to 100 AD",
                pins: [
                  {
                    name: "Carthage",
                    lat: 36.85,
                    lon: 10.32,
                    era: "c. 814 - 146 BC",
                    note: "Phoenician trade city in modern Tunisia",
                    highlight: true,
                    icon: "anchor",
                  },
                  {
                    name: "Rome",
                    lat: 41.9,
                    lon: 12.5,
                    era: "509 - 27 BC",
                    note: "Expanding rival republic across the sea",
                    icon: "colosseum",
                  },
                  {
                    name: "Alexandria",
                    lat: 31.2,
                    lon: 29.92,
                    era: "Founded 331 BC",
                    note: "Ptolemaic capital and major port",
                    icon: "lighthouse",
                  },
                ],
              }}
            />
          </Column>
          <Column>
            <WorldPinView
              props={{
                title: "Rengasdengklok hiding place",
                pins: [
                  {
                    name: "Jakarta",
                    lat: -6.175,
                    lon: 106.827,
                    era: "16 Aug 1945",
                    note: "Capital where Sukarno and Hatta awaited approval",
                    icon: "city",
                  },
                  {
                    name: "Rengasdengklok House",
                    lat: -6.158,
                    lon: 107.295,
                    era: "16 Aug 1945",
                    note: "Djiaw Kie Siong house where leaders stayed",
                    highlight: true,
                    icon: "flag",
                  },
                ],
              }}
            />
          </Column>
        </div>
      </Block>

      <Block
        name="TerritoryMap"
        use="Land each realm held in one year, shaded from the Cliopatria border atlas."
      >
        <Column>
          <TerritoryMapView
            props={{
              title: "Rome and Parthia at Trajan's death",
              year: 117,
              realms: [
                { name: "Roman Empire", highlight: true, note: "Largest extent under Trajan" },
                { name: "Parthian Empire" },
              ],
            }}
          />
        </Column>
      </Block>

      <Block
        name="Timeline"
        use="Interactive chronological scrubber and milestone list with story-order playback."
      >
        <Column>
          <TimelineView
            props={{
              title: "The eruption of Vesuvius hour by hour",
              events: [
                {
                  label: "Midday",
                  title: "Ash column rises",
                  icon: "flame",
                  detail: "Pliny's letters place the initial blast around noon",
                },
                {
                  label: "Afternoon",
                  title: "Pumice falls on roofs",
                  icon: "mountain",
                  detail: "Light stones rain down while roads stay passable",
                },
                {
                  label: "Night",
                  title: "Roofs give way",
                  icon: "city",
                  detail: "Heavy ash collapses buildings as many flee",
                },
                {
                  label: "Next morning",
                  title: "Pyroclastic surges hit",
                  icon: "skull",
                  detail: "Clouds of hot gas bury the town",
                  highlight: true,
                },
              ],
            }}
          />
        </Column>
      </Block>

      <Block
        name="PeriodZoom"
        use="Macro-to-micro timeline pairing a bird's-eye era bar with a zoomed-in turning point."
      >
        <Column>
          <PeriodZoomView
            props={{
              title: "The sinking inside the 20th century",
              macroLabel: "20th century",
              macroStart: 1900,
              macroEnd: 2000,
              focusLabel: "14-15 Apr 1912",
              focusStart: 1912,
              focusEnd: 1913,
              events: [
                {
                  label: "23:40",
                  title: "Strikes iceberg",
                  detail: "Lookouts spot ice dead ahead",
                },
                {
                  label: "00:45",
                  title: "First boat lowered",
                  detail: "Only 28 of 65 seats filled",
                },
                { label: "02:20", title: "Ship sinks", highlight: true },
              ],
            }}
          />
        </Column>
      </Block>

      <Block
        name="Lifespans"
        use="Overlapping lives, reigns, or dynasties on a shared year axis with negative integers for BC and optional certainty styling."
      >
        <Column>
          <LifespansView
            props={{
              title: "Late Roman Republic overlap",
              unit: "Year",
              spans: [
                {
                  name: "Julius Caesar",
                  start: -100,
                  end: -44,
                  highlight: true,
                  certainty: "exact",
                },
                {
                  name: "Cleopatra VII",
                  start: -69,
                  end: -30,
                  highlight: true,
                  certainty: "approx",
                },
                { name: "Augustus", start: -63, end: 14, label: "First emperor from 27 BC" },
              ],
            }}
          />
        </Column>
      </Block>

      <Block
        name="SeriesChart"
        use="Line chart showing how a historical quantity rose or fell across 3 or more dates."
      >
        <Column>
          <SeriesChartView
            props={{
              title: "Approx. silver content of the Roman denarius",
              unit: "% silver",
              points: [
                { label: "64 AD", value: 93.5, note: "Nero's reform slightly lowers purity" },
                { label: "107 AD", value: 89, note: "Trajan funds Dacian campaigns" },
                { label: "161 AD", value: 79, note: "Pressure under Marcus Aurelius" },
                {
                  label: "194 AD",
                  value: 50,
                  note: "Septimius Severus pays larger armies",
                  highlight: true,
                },
                {
                  label: "270 AD",
                  value: 5,
                  note: "Third-century crisis leaves thin silver wash",
                  highlight: true,
                },
              ],
            }}
          />
        </Column>
      </Block>

      <Block
        name="ScaleCompare"
        use="Proportional silhouettes with a vertical ruler, or horizontal lanes for ships."
      >
        <div className="flex flex-col gap-5">
          <Column>
            <ScaleCompareView
              props={{
                title: "Monument heights compared",
                unit: "m",
                items: [
                  {
                    name: "Great Pyramid",
                    value: 146.6,
                    note: "Original height with casing stones",
                    silhouette: "monument",
                    highlight: true,
                  },
                  {
                    name: "Colosseum",
                    value: 48,
                    note: "Outer wall height in Rome",
                    silhouette: "building",
                  },
                  { name: "Person", value: 1.7, silhouette: "person" },
                ],
              }}
            />
          </Column>
          <Column>
            <ScaleCompareView
              props={{
                title: "Ship lengths side by side",
                unit: "m",
                items: [
                  {
                    name: "Titanic",
                    value: 269,
                    note: "1912 ocean liner",
                    silhouette: "ship",
                    highlight: true,
                  },
                  { name: "Mayflower", value: 30, note: "1620 merchant ship", silhouette: "ship" },
                ],
              }}
            />
          </Column>
        </div>
      </Block>

      <Block
        name="RankBars"
        use="Sorted horizontal Recharts bar chart comparing ranked historical quantities with optional icons."
      >
        <Column>
          <RankBarsView
            props={{
              title: "Largest ancient Mediterranean cities, c. 100 AD",
              unit: "residents",
              items: [
                {
                  name: "Rome",
                  value: 1000000,
                  displayValue: "~1.0M",
                  note: "Imperial capital fed by grain fleets",
                  icon: "colosseum",
                  highlight: true,
                },
                {
                  name: "Alexandria",
                  value: 400000,
                  displayValue: "~400k",
                  note: "Port, grain hub, and center of learning",
                  icon: "lighthouse",
                },
                {
                  name: "Antioch",
                  value: 250000,
                  displayValue: "~250k",
                  note: "Eastern crossroads on the Orontes",
                  icon: "city",
                },
                {
                  name: "Carthage",
                  value: 200000,
                  displayValue: "~200k",
                  note: "Rebuilt Roman colony in North Africa",
                  icon: "anchor",
                },
              ],
            }}
          />
        </Column>
      </Block>

      <Block
        name="ComparisonMatrix"
        use="Compact visual matrix pairing icons and status glyphs to compare historical states or treaties."
      >
        <Column>
          <ComparisonMatrixView
            props={{
              title: "Athens vs Sparta, c. 450 BC",
              columns: ["Athens", "Sparta"],
              rows: [
                {
                  label: "Navy",
                  icon: "sailboat",
                  cells: [
                    { text: "Dominant fleet", state: "yes" },
                    { text: "Small until 412 BC", state: "partial" },
                  ],
                },
                {
                  label: "Land army",
                  icon: "shield",
                  cells: [
                    { text: "Citizen hoplites", state: "partial" },
                    { text: "Full-time soldiers", state: "yes" },
                  ],
                },
                {
                  label: "City walls",
                  icon: "fortress",
                  cells: [
                    { text: "Long Walls", state: "yes" },
                    { text: "Unwalled", state: "no" },
                  ],
                },
                {
                  label: "Government",
                  icon: "scale",
                  cells: [
                    { text: "Democracy", state: "neutral" },
                    { text: "Dual monarchy", state: "neutral" },
                  ],
                },
              ],
            }}
          />
        </Column>
      </Block>

      <Block
        name="FlowDiagram"
        use="Interactive directional node-link diagram for trade webs, alliances, or cultural transmission."
      >
        <Column>
          <FlowDiagramView
            props={{
              title: "Silk Road exchange network, c. 100 AD",
              nodes: [
                { id: "han", label: "Chang'an", icon: "temple", group: "origin", highlight: true },
                { id: "kushan", label: "Bactria", icon: "mountain", group: "hub" },
                { id: "parthia", label: "Ctesiphon", icon: "coins", group: "hub" },
                {
                  id: "rome",
                  label: "Rome",
                  icon: "colosseum",
                  group: "destination",
                  highlight: true,
                },
              ],
              edges: [
                { from: "han", to: "kushan", label: "Silk", weight: 3 },
                { from: "kushan", to: "parthia", label: "Spices", weight: 2 },
                { from: "parthia", to: "rome", label: "Silk & gems", weight: 3 },
                { from: "rome", to: "parthia", label: "Silver", weight: 2 },
                { from: "parthia", to: "han", label: "Glassware", weight: 1 },
              ],
            }}
          />
        </Column>
      </Block>

      <Block name="ThenVsNow" use="Side-by-side contrast with icons and proportional numeric bars.">
        <Column>
          <ThenVsNowView
            props={{
              title: "Estimated population of Rome",
              thenLabel: "c. 150 AD",
              thenValue: "1 million",
              thenIcon: "colosseum",
              thenDetail: "Grain imports from Egypt and North Africa fed the city.",
              nowLabel: "c. 500 AD",
              nowValue: "100,000",
              nowIcon: "fortress",
              nowDetail: "Lost provinces and broken aqueducts shrank urban life.",
            }}
          />
        </Column>
      </Block>

      <Block name="StatGrid" use="One to four key figures with optional curated icons.">
        <Column>
          <StatGridView
            props={{
              stats: [
                { label: "On board", value: "2,224", icon: "ship" },
                { label: "Died", value: "1,500", highlight: true, icon: "skull" },
                {
                  label: "Time to sink",
                  value: "2h 40m",
                  sublabel: "14-15 April 1912",
                  icon: "hourglass",
                },
              ],
            }}
          />
        </Column>
      </Block>

      <Block
        name="Pictogram"
        use="Rows of one repeated icon, each worth the same count, for people, ships, or soldiers."
      >
        <Column>
          <PictogramView
            props={{
              title: "Who came home from Magellan's fleet",
              icon: "people",
              unit: "men",
              groups: [
                { label: "Set out", value: 270, note: "Five ships left Seville in 1519" },
                {
                  label: "Came home",
                  value: 18,
                  highlight: true,
                  note: "Victoria reached Spain in 1522",
                },
              ],
            }}
          />
        </Column>
      </Block>

      <Block
        name="SplitBar"
        use="Proportional stacked bar showing how a whole divides into 2 to 5 parts."
      >
        <Column>
          <SplitBarView
            props={{
              title: "What happened to everyone aboard the Titanic",
              unit: "people",
              segments: [
                {
                  label: "Died",
                  value: 1517,
                  highlight: true,
                  note: "Many waited indoors until late",
                },
                {
                  label: "Survived",
                  value: 705,
                  note: "Early boats launched with empty seats",
                },
              ],
            }}
          />
        </Column>
      </Block>

      <Block
        name="Succession"
        use="Branching ruler or dynasty tree with icon badges, connector lines, and selectable nodes."
      >
        <Column>
          <SuccessionView
            props={{
              title: "Julio-Claudian emperors",
              nodes: [
                {
                  name: "Augustus",
                  role: "First emperor",
                  span: "27 BC - 14 AD",
                  highlight: true,
                  icon: "crown",
                },
                {
                  name: "Tiberius",
                  role: "Stepson",
                  span: "14 - 37 AD",
                  parent: "Augustus",
                  icon: "shield",
                },
                {
                  name: "Caligula",
                  role: "Grandnephew",
                  span: "37 - 41 AD",
                  parent: "Tiberius",
                  icon: "sword",
                },
                {
                  name: "Claudius",
                  role: "Uncle of Caligula",
                  span: "41 - 54 AD",
                  parent: "Augustus",
                  icon: "scroll",
                },
                {
                  name: "Nero",
                  role: "Stepson of Claudius",
                  span: "54 - 68 AD",
                  parent: "Claudius",
                  icon: "flame",
                },
              ],
            }}
          />
        </Column>
      </Block>

      <Block
        name="CauseChain"
        use="Connected icon-node flow showing three to five linked steps from trigger to outcome."
      >
        <Column>
          <CauseChainView
            props={{
              title: "Why the Titanic had too few lifeboat seats",
              steps: [
                {
                  title: "Old safety rules",
                  year: "1894",
                  outcome: "Tonnage brackets stopped growing at 10,000 tons.",
                  icon: "contract",
                },
                {
                  title: "Ships grew far larger",
                  year: "1912",
                  outcome: "Titanic weighed 46,328 tons but needed only 16 boats.",
                  icon: "ship",
                },
                {
                  title: "Half-empty launches",
                  year: "15 Apr",
                  outcome: "Early boats left before passengers trusted the danger.",
                  icon: "hourglass",
                },
              ],
            }}
          />
        </Column>
      </Block>

      <Block name="QuoteCard" use="Attributed primary-source quote or inscription.">
        <Column>
          <QuoteCardView
            props={{
              quote:
                "Its general appearance can best be expressed as being like a pine tree, for it rose to a great height on a sort of trunk and then split off into branches.",
              speaker: "Pliny the Younger",
              context: "Letter to Tacitus, c. 107 AD",
            }}
          />
        </Column>
      </Block>

      <Block
        name="Myth"
        use="Common belief struck through beside the historical record. Required closing visual in record mode."
      >
        <Column>
          <MythView
            props={{
              belief: "Everyone in Pompeii was frozen in place in an instant.",
              record:
                "Ash and pumice fell for roughly 18 hours before hot gas surges killed the people who had stayed or gone back the next morning.",
              source: "Pliny's letters and Pompeii excavations",
              verdict: "false",
            }}
          />
        </Column>
      </Block>

      <Block
        name="ImageCard"
        use="Single verified historical photograph, painting, or artifact resolved through /api/image."
      >
        <Column>
          <ImageCardView
            props={{
              title: "RMS Titanic leaving Southampton",
              query: "RMS Titanic",
              caption: "Photographed shortly before her maiden voyage in April 1912.",
              credit: "Wikimedia Commons",
            }}
          />
        </Column>
      </Block>

      <Block
        name="ImagePair"
        use="Two verified historical images side by side (stacking on phones) for visual comparisons."
      >
        <Column>
          <ImagePairView
            props={{
              title: "Two sides of the ancient Mediterranean",
              leftLabel: "Pompeii",
              leftQuery: "Pompeii",
              leftCaption: "Aerial view of Pompeii beneath Mount Vesuvius.",
              rightLabel: "Great Pyramid",
              rightQuery: "Great Pyramid of Giza",
              rightCaption: "The Pyramid of Khufu at Giza, Egypt.",
            }}
          />
        </Column>
      </Block>
    </Section>
  );
}
