import { describe, expect, it } from "vitest";

import {
  coordinatesByItem,
  coordinatesQuery,
  itemIdsByTitle,
  readPlaceTitles,
} from "@/features/answer/place-lookup";
import { locate, placeDrafts, placedIndexOf, placeQuery } from "@/features/answer/places";
import { validateOpenUI } from "@workspace/answer/program";

function sparqlRow(id: string, lat: number, lon: number): Record<string, unknown> {
  const double = "http://www.w3.org/2001/XMLSchema#double";
  return {
    item: { type: "uri", value: `http://www.wikidata.org/entity/${id}` },
    lat: { type: "literal", datatype: double, value: String(lat) },
    lon: { type: "literal", datatype: double, value: String(lon) },
  };
}

function sparqlResponse(rows: readonly Record<string, unknown>[]): Record<string, unknown> {
  return { head: { vars: ["item", "lat", "lon"] }, results: { bindings: rows } };
}

describe("finding the Wikidata item behind a Wikipedia title", () => {
  it("follows normalized titles and redirects back to the title that was asked for", () => {
    const response = {
      query: {
        normalized: [{ from: "seville", to: "Seville" }],
        redirects: [{ from: "Tenochtitlán", to: "Tenochtitlan" }],
        pages: [
          { title: "Seville", pageprops: { wikibase_item: "Q8717" } },
          { title: "Tenochtitlan", pageprops: { wikibase_item: "Q13695" } },
          { title: "Nowhere Bay", missing: true },
        ],
      },
    };
    const ids = itemIdsByTitle(response, ["seville", "Tenochtitlán", "Nowhere Bay"]);
    expect(ids.get("seville")).toBe("Q8717");
    expect(ids.get("Tenochtitlán")).toBe("Q13695");
    expect(ids.has("Nowhere Bay")).toBe(false);
  });

  it("returns nothing for a response it can't read", () => {
    expect(itemIdsByTitle({ error: "bad" }, ["Seville"]).size).toBe(0);
  });

  it("treats a reply with no pages as unreadable, so it isn't cached as places with no coordinates", () => {
    expect(itemIdsByTitle({ query: {} }, ["Seville"]).size).toBe(0);
    expect(itemIdsByTitle({ query: { pages: [] } }, ["Seville"]).size).toBe(0);
  });
});

describe("reading coordinates from Wikidata", () => {
  it("asks only for Earth coordinates of well-formed item ids", () => {
    const query = coordinatesQuery(["Q8717", "Q16635", "Q1 } DROP"]);
    expect(query).toContain("VALUES ?item { wd:Q8717 wd:Q16635 }");
    expect(query).toContain("wikibase:geoGlobe wd:Q2");
    expect(query).not.toContain("DROP");
    expect(coordinatesQuery(["not an id"])).toBeNull();
  });

  it("takes the first coordinate of each item", () => {
    const coordinates = coordinatesByItem(
      sparqlResponse([
        sparqlRow("Q8717", 37.3828, -5.9731),
        sparqlRow("Q8717", 37.4, -6),
        sparqlRow("Q16635", 13.5, 144.8),
      ]),
    );
    expect(coordinates.get("Q8717")).toEqual({ lat: 37.3828, lon: -5.9731 });
    expect(coordinates.get("Q16635")).toEqual({ lat: 13.5, lon: 144.8 });
  });

  it("skips coordinates that fall off the globe", () => {
    expect(coordinatesByItem(sparqlResponse([sparqlRow("Q1", 95, 10)])).size).toBe(0);
  });

  it("returns nothing for a response it can't read", () => {
    expect(coordinatesByItem({ head: "bad" }).size).toBe(0);
  });
});

describe("reading the titles a map asks for", () => {
  it("trims, drops duplicates, sorts, and refuses a request it can't serve", () => {
    expect(readPlaceTitles([" Seville ", "Seville", "Guam"])).toEqual(["Guam", "Seville"]);
    expect(readPlaceTitles(["Seville|Guam", "Rome"])).toEqual(["Rome"]);
    expect(readPlaceTitles([])).toBeNull();
    expect(readPlaceTitles(["Seville|Guam"])).toBeNull();
    expect(readPlaceTitles(Array.from({ length: 40 }, (_, index) => `Place ${index}`))).toBeNull();
  });
});

describe("placing a stop on the map", () => {
  const resolved = new Map([
    ["Seville", { lat: 37.3828, lon: -5.9731 }],
    ["Cebu City", null],
    ["Guam", { lat: 13.5, lon: 144.8 }],
  ]);

  it("looks up the article when there is one, and the name only when nothing else places it", () => {
    expect(placeQuery({ name: "Sevilla", place: "Seville" })).toBe("Seville");
    expect(placeQuery({ name: "Guam" })).toBe("Guam");
    expect(placeQuery({ name: "Mid-Pacific", lat: 0, lon: -160 })).toBeUndefined();
  });

  it("prefers Wikidata, then the model's own coordinates, and drops a stop nothing can place", () => {
    expect(locate({ name: "Sevilla", place: "Seville", lat: 1, lon: 1 }, resolved)).toEqual({
      lat: 37.3828,
      lon: -5.9731,
    });
    expect(locate({ name: "Cebu", place: "Cebu City", lat: 10.31, lon: 123.89 }, resolved)).toEqual(
      { lat: 10.31, lon: 123.89 },
    );
    expect(locate({ name: "Guam" }, resolved)).toEqual({ lat: 13.5, lon: 144.8 });
    expect(locate({ name: "Cebu", place: "Cebu City" }, resolved)).toBeNull();
    expect(locate({ name: "Unknown isle" }, resolved)).toBeNull();
  });

  it("keeps a picked stop picked when an earlier stop is placed later", () => {
    const drafts = [{ name: "Seville" }, { name: "Guam" }];
    const before = placeDrafts(drafts, new Map([["Guam", { lat: 13.5, lon: 144.8 }]]));
    const pickedDraft = before[0]?.draftIndex ?? null;
    const after = placeDrafts(drafts, resolved);

    expect(before.map((stop) => stop.name)).toEqual(["Guam"]);
    expect(after[placedIndexOf(after, pickedDraft)]?.name).toBe("Guam");
    expect(placedIndexOf(after, null)).toBe(-1);
    expect(placedIndexOf(before, 0)).toBe(-1);
  });
});

describe("maps written with places instead of coordinates", () => {
  it("accepts stops and pins that name a Wikipedia article and leave out lat and lon", () => {
    const program = [
      `root = Spread("Magellan's fleet went west around the world", "story", opening, middle, closing)`,
      `opening = Beat("Five ships left Seville in 1519, and only one returned three years later.", voyage)`,
      `voyage = RouteMap("The westward track", [{ name: "Seville", year: "1519" }, { name: "Guam", year: "1521" }], true)`,
      `middle = Beat("Spain sailed west to avoid Portuguese waters and entered the Pacific in 1520.", ports)`,
      `ports = WorldPin("Where the fleet stopped", [{ name: "Cebu", place: "Cebu City" }, { name: "Mactan", highlight: true }])`,
      `closing = Beat("Magellan died halfway in 1521, so Juan Sebastian Elcano brought the last ship home.", stats)`,
      `stats = StatGrid([{ label: "Ships", value: "5", highlight: true }])`,
    ].join("\n");
    expect(validateOpenUI(program).errors).toEqual([]);
  });
});
