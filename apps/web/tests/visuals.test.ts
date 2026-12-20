import type { LayerSpecification, StyleSpecification } from "maplibre-gl";

import { describe, expect, it } from "vitest";

import { readHistoricalIcon } from "@/features/answer/components/icon-map";
import { vintageStyle } from "@/features/answer/components/map-style";
import { iconCount, pictogramUnit } from "@/features/answer/components/pictogram";
import type { RealmFile } from "@/features/answer/territories";
import {
  choosePeriod,
  geometryBounds,
  normalizeRealmName,
  realmFileSchema,
  realmSlug,
} from "@/features/answer/territories";
import { validateOpenUI } from "@workspace/answer/program";

const square = (west: number, south: number, size: number): [number, number][][] => [
  [
    [west, south],
    [west + size, south],
    [west + size, south + size],
    [west, south + size],
    [west, south],
  ],
];

const rome: RealmFile = {
  title: "Roman Empire",
  periods: [
    {
      name: "Roman Principate",
      from: -27,
      to: 117,
      geometry: { type: "Polygon", coordinates: square(0, 30, 20) },
    },
    {
      name: "Roman Dominate",
      from: 284,
      to: 395,
      geometry: { type: "Polygon", coordinates: square(5, 32, 18) },
    },
  ],
};

describe("history icons", () => {
  it("reads known icon names in any case and ignores the rest", () => {
    expect(readHistoricalIcon("ship")).toBe("ship");
    expect(readHistoricalIcon(" Crown ")).toBe("crown");
    expect(readHistoricalIcon("spaceship")).toBeUndefined();
    expect(readHistoricalIcon(3)).toBeUndefined();
  });
});

describe("pictogram scale", () => {
  it("makes each icon worth 1, 2 or 5 times a power of ten so the largest row fits 20 icons", () => {
    expect(pictogramUnit([5, 1])).toBe(1);
    expect(pictogramUnit([270, 18])).toBe(20);
    expect(pictogramUnit([2224, 705])).toBe(200);
    expect(pictogramUnit([])).toBe(1);
  });

  it("splits a value into whole icons and a part icon, and never hides a small real value", () => {
    expect(iconCount(270, 20)).toEqual({ whole: 13, part: 0.5 });
    expect(iconCount(40, 20)).toEqual({ whole: 2, part: 0 });
    expect(iconCount(1, 20)).toEqual({ whole: 0, part: 0.1 });
    expect(iconCount(0, 20)).toEqual({ whole: 0, part: 0 });
  });
});

describe("realm borders", () => {
  it("folds names and Wikipedia titles into one key", () => {
    expect(normalizeRealmName("Roman_Empire")).toBe("roman empire");
    expect(normalizeRealmName("https://en.wikipedia.org/wiki/Roman_Empire#Height")).toBe(
      "roman empire",
    );
    expect(normalizeRealmName("  Ayyūbid   Sultanate ")).toBe("ayyubid sultanate");
    expect(realmSlug("ayyubid sultanate")).toBe("ayyubid-sultanate");
    expect(realmSlug("中国")).toBe("");
  });

  it("picks the period covering a year, or the nearest one within 150 years", () => {
    expect(choosePeriod(rome, 117)).toMatchObject({
      period: { name: "Roman Principate" },
      isExact: true,
    });
    expect(choosePeriod(rome, 200)).toMatchObject({
      period: { name: "Roman Principate" },
      isExact: false,
    });
    expect(choosePeriod(rome, 395)?.period.name).toBe("Roman Dominate");
    expect(choosePeriod(rome, 1453)).toBeNull();
  });

  it("draws every border that covers a year and names the narrowest one", () => {
    const split: RealmFile = {
      title: "Roman Empire",
      periods: [
        ...rome.periods,
        {
          name: "Western Roman Empire",
          from: 396,
          to: 476,
          geometry: { type: "Polygon", coordinates: square(-5, 35, 15) },
        },
        {
          name: "Eastern Roman Empire",
          from: 396,
          to: 1453,
          geometry: { type: "Polygon", coordinates: square(20, 30, 15) },
        },
      ],
    };
    const chosen = choosePeriod(split, 400);
    expect(chosen?.period.name).toBe("Western Roman Empire");
    expect(chosen?.shapes).toHaveLength(2);
    expect(chosen?.isExact).toBe(true);
    expect(choosePeriod(split, 1000)?.shapes).toHaveLength(1);
  });

  it("names the realm itself rather than an alliance it was part of", () => {
    const han: RealmFile = {
      title: "Han dynasty",
      periods: [
        {
          name: "Han Dynasty",
          from: -202,
          to: 220,
          geometry: { type: "Polygon", coordinates: square(100, 20, 20) },
        },
        {
          name: "(Alliance between Han Dynasty and Xiongnu)",
          from: 91,
          to: 105,
          geometry: { type: "Polygon", coordinates: square(100, 40, 10) },
        },
      ],
    };
    const chosen = choosePeriod(han, 100);
    expect(chosen?.period.name).toBe("Han Dynasty");
    expect(chosen?.shapes).toHaveLength(2);
  });

  it("fits bounds to every shape and widens a realm that spans the date line", () => {
    const geometries = rome.periods.map((period) => period.geometry);
    expect(geometryBounds(geometries)).toEqual([
      [0, 30],
      [23, 50],
    ]);
    expect(geometryBounds([])).toBeUndefined();
    expect(
      geometryBounds([
        {
          type: "MultiPolygon",
          coordinates: [square(-179, 50, 5), square(170, 55, 9)],
        },
      ]),
    ).toEqual([
      [-170, 50],
      [170, 64],
    ]);
  });

  it("accepts a built border file and rejects a broken one", () => {
    expect(realmFileSchema.safeParse(rome).success).toBe(true);
    expect(realmFileSchema.safeParse({ title: "Rome", periods: [{ name: "Rome" }] }).success).toBe(
      false,
    );
  });
});

describe("vintage basemap", () => {
  const layers: LayerSpecification[] = [
    { id: "background", type: "background", paint: { "background-color": "#fff" } },
    { id: "water", type: "fill", source: "carto", "source-layer": "water" },
    { id: "landcover", type: "fill", source: "carto", "source-layer": "landcover" },
    { id: "river", type: "line", source: "carto", "source-layer": "waterway" },
    { id: "roads", type: "line", source: "carto", "source-layer": "transportation" },
    { id: "borders", type: "line", source: "carto", "source-layer": "boundary" },
    { id: "labels", type: "symbol", source: "carto", "source-layer": "place" },
  ];
  const style: StyleSpecification = { version: 8, sources: {}, layers };

  it("keeps land, sea, rivers and forests, and drops labels, roads and today's borders", () => {
    const restyled = vintageStyle("light")(undefined, style);
    expect(restyled.layers.map((layer) => layer.id)).toEqual([
      "background",
      "water",
      "landcover",
      "river",
    ]);
    expect(restyled.layers[0]).toMatchObject({ paint: { "background-color": "#efe4c9" } });
    expect(style.layers).toHaveLength(7);
  });

  it("keeps Historica's own sources and layers when the theme changes", () => {
    const previous: StyleSpecification = {
      version: 8,
      sources: {
        carto: { type: "vector", url: "https://tiles.example/old.json" },
        "saga-areas": { type: "geojson", data: { type: "FeatureCollection", features: [] } },
      },
      layers: [...layers, { id: "saga-areas-fill", type: "fill", source: "saga-areas" }],
    };
    const restyled = vintageStyle("dark")(previous, style);
    expect(restyled.layers.at(-1)?.id).toBe("saga-areas-fill");
    expect(Object.keys(restyled.sources)).toEqual(["saga-areas"]);
  });

  it("draws the land darker in dark mode", () => {
    const restyled = vintageStyle("dark")(undefined, style);
    expect(restyled.layers[0]).toMatchObject({ paint: { "background-color": "#29231a" } });
  });
});

describe("new visuals in an answer", () => {
  it("accepts a Pictogram and a TerritoryMap with icons on the other visuals", () => {
    const program = [
      `root = Spread("Rome held the Mediterranean in 117", "story", opening, middle, closing)`,
      `opening = Beat("By 117 Rome ruled about 5 million square kilometers around the Mediterranean.", realms)`,
      `realms = TerritoryMap("Rome and Parthia in 117", 117, [{ name: "Roman Empire", highlight: true }, { name: "Parthian Empire" }])`,
      `middle = Beat("Trajan pushed the border east into Mesopotamia before he died that year.", turns)`,
      `turns = Timeline("Trajan's wars", [{ label: "106", title: "Dacia taken", icon: "army" }, { label: "116", title: "Reaches the Gulf", icon: "ship" }])`,
      `closing = Beat("The legions that held this border numbered about 30 by the end of his reign.", legions)`,
      `legions = Pictogram("Legions under Trajan", "army", "legions", [{ label: "Legions", value: 30, highlight: true }, { label: "Under Augustus", value: 28 }])`,
    ].join("\n");
    expect(validateOpenUI(program).errors).toEqual([]);
  });
});
