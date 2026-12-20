import { simplifySparqlResults } from "wikibase-sdk";
import { wdk } from "wikibase-sdk/wikidata.org";
import { z } from "zod";

import type { LatLon, ResolvedPlaces } from "./places";
import { isLookupTitle, maxPlacesPerLookup, titleSeparator } from "./places";
import { fetchWikimediaJson } from "./wikimedia";

const titleMoveSchema = z.object({ from: z.string(), to: z.string() });

const pagePropsSchema = z.object({
  query: z.object({
    normalized: z.array(titleMoveSchema).optional(),
    redirects: z.array(titleMoveSchema).optional(),
    pages: z
      .array(
        z.object({
          title: z.string(),
          pageprops: z.object({ wikibase_item: z.string().optional() }).optional(),
        }),
      )
      .optional(),
  }),
});

const sparqlSchema = z.object({
  head: z.object({ vars: z.array(z.string()) }),
  results: z.object({
    bindings: z.array(
      z.record(
        z.string(),
        z.object({
          type: z.enum(["uri", "bnode", "literal"]),
          value: z.string(),
          datatype: z.string().optional(),
        }),
      ),
    ),
  }),
});

const coordinateRowSchema = z.object({
  item: z.string(),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
});

/** Trims, de-duplicates and sorts the titles a map asks for; null when none are usable or there are too many. */
export function readPlaceTitles(raw: readonly string[]): readonly string[] | null {
  const titles = [...new Set(raw.map((title) => title.trim()))]
    .filter((title) => isLookupTitle(title))
    .toSorted();
  if (titles.length === 0 || titles.length > maxPlacesPerLookup) {
    return null;
  }
  return titles;
}

/** Maps each asked-for Wikipedia title to its Wikidata item, following normalization and redirects. */
export function itemIdsByTitle(
  response: unknown,
  titles: readonly string[],
): ReadonlyMap<string, string> {
  const parsed = pagePropsSchema.safeParse(response);
  if (!parsed.success) {
    return new Map();
  }
  const { normalized = [], redirects = [], pages = [] } = parsed.data.query;
  const normalizedTo = new Map(normalized.map((move) => [move.from, move.to]));
  const redirectedTo = new Map(redirects.map((move) => [move.from, move.to]));
  const itemByPage = new Map(
    pages.flatMap((page): [string, string][] => {
      const id = page.pageprops?.wikibase_item;
      return id && wdk.isItemId(id) ? [[page.title, id]] : [];
    }),
  );
  return new Map(
    titles.flatMap((title): [string, string][] => {
      const normal = normalizedTo.get(title) ?? title;
      const id = itemByPage.get(redirectedTo.get(normal) ?? normal);
      return id ? [[title, id]] : [];
    }),
  );
}

/** SPARQL for the best-ranked Earth coordinates of each item; null when no id is well formed. */
export function coordinatesQuery(ids: readonly string[]): string | null {
  const items = [...new Set(ids.filter((id) => wdk.isItemId(id)))];
  if (items.length === 0) {
    return null;
  }
  return [
    "SELECT ?item ?lat ?lon WHERE {",
    `  VALUES ?item { ${items.map((id) => `wd:${id}`).join(" ")} }`,
    "  ?item p:P625 ?statement .",
    "  ?statement a wikibase:BestRank ; ps:P625 ?coordinate .",
    "  ?statement psv:P625/wikibase:geoGlobe wd:Q2 .",
    "  BIND(geof:latitude(?coordinate) AS ?lat)",
    "  BIND(geof:longitude(?coordinate) AS ?lon)",
    "}",
  ].join("\n");
}

/** Reads the first usable coordinate of each item from a Wikidata SPARQL response. */
export function coordinatesByItem(response: unknown): ReadonlyMap<string, LatLon> {
  const parsed = sparqlSchema.safeParse(response);
  if (!parsed.success) {
    return new Map();
  }
  const rows = simplifySparqlResults(parsed.data).flatMap((row) => {
    const coordinate = coordinateRowSchema.safeParse(row);
    return coordinate.success ? [coordinate.data] : [];
  });
  return new Map(
    rows
      .filter((row, index) => rows.findIndex((other) => other.item === row.item) === index)
      .map((row): [string, LatLon] => [row.item, { lat: row.lat, lon: row.lon }]),
  );
}

function pagePropsUrl(titles: readonly string[]): string {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    redirects: "1",
    prop: "pageprops",
    ppprop: "wikibase_item",
    titles: titles.join(titleSeparator),
  });
  return `https://en.wikipedia.org/w/api.php?${params}`;
}

/** Looks up Wikidata coordinates for English Wikipedia titles; null when Wikipedia or Wikidata could not be reached. */
export async function resolvePlaces(titles: readonly string[]): Promise<ResolvedPlaces | null> {
  const pages = await fetchWikimediaJson(pagePropsUrl(titles), pagePropsSchema);
  if (pages === null) {
    return null;
  }
  const ids = itemIdsByTitle(pages, titles);
  const query = coordinatesQuery([...ids.values()]);
  const results = query ? await fetchWikimediaJson(wdk.sparqlQuery(query), sparqlSchema) : {};
  if (results === null) {
    return null;
  }
  const coordinates = coordinatesByItem(results);
  return new Map(
    titles.map((title): [string, LatLon | null] => {
      const id = ids.get(title);
      return [title, id === undefined ? null : (coordinates.get(id) ?? null)];
    }),
  );
}
