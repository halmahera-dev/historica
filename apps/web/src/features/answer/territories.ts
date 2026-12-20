import type { MultiPolygon, Polygon, Position } from "geojson";

import { z } from "zod";

/** Where the built border files are served from. */
export const territoriesPath = "/territories";

/** Credit the Cliopatria licence asks for, shown wherever its borders are drawn. */
export const territoryCredit =
  'Borders: <a href="https://github.com/Seshat-Global-History-Databank/cliopatria" target="_blank" rel="noreferrer">Cliopatria</a>, Seshat, CC BY 4.0, simplified';

const positionSchema = z.tuple([z.number(), z.number()]);
const ringSchema = z.array(positionSchema);

const polygonSchema = z.object({
  type: z.literal("Polygon"),
  coordinates: z.array(ringSchema),
});

const multiPolygonSchema = z.object({
  type: z.literal("MultiPolygon"),
  coordinates: z.array(z.array(ringSchema)),
});

/** The shape of a realm's land in one period. */
export const realmGeometrySchema = z.discriminatedUnion("type", [
  polygonSchema,
  multiPolygonSchema,
]);

/** One stretch of years in which a realm's land kept the same shape. */
export const realmPeriodSchema = z.object({
  name: z.string(),
  from: z.number(),
  to: z.number(),
  geometry: realmGeometrySchema,
});

/** A built border file: every period of one realm. */
export const realmFileSchema = z.object({
  title: z.string(),
  periods: z.array(realmPeriodSchema),
});

/** The built index: normalized realm names and Wikipedia titles, each pointing at a border file. */
export const realmIndexSchema = z.object({
  source: z.string(),
  realms: z.record(z.string(), z.string()),
});

/** A realm's land in one period. */
export type RealmPeriod = z.infer<typeof realmPeriodSchema>;
/** Every period of one realm. */
export type RealmFile = z.infer<typeof realmFileSchema>;
/** The index of border files. */
export type RealmIndex = z.infer<typeof realmIndexSchema>;
/** A realm's shape. */
export type RealmGeometry = Polygon | MultiPolygon;

/** The period a map shows for a year: an exact match, or the nearest one when none covers that year. */
export interface ChosenPeriod {
  readonly period: RealmPeriod;
  readonly shapes: readonly RealmGeometry[];
  readonly isExact: boolean;
}

/** West-south and east-north corners, in degrees. */
export type GeoBounds = readonly [readonly [number, number], readonly [number, number]];

const longestNearMiss = 150;
const wideSpan = 300;

/** Folds a realm name or Wikipedia title into the key the index uses. */
export function normalizeRealmName(name: string): string {
  let title = name.trim();
  try {
    title = decodeURIComponent(title);
  } catch {
    title = name.trim();
  }
  return title
    .replace(/^https?:\/\/[^/]+\//i, "")
    .replace(/^wiki\//i, "")
    .replace(/#.*$/, "")
    .replace(/_/g, " ")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Turns a normalized title into a file name made of ASCII letters, digits and hyphens. */
export function realmSlug(normalized: string): string {
  return normalized
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function isAlliance(period: RealmPeriod): boolean {
  return period.name.startsWith("(");
}

/**
 * Picks every period that covers a year, or the closest one within 150 years.
 * The realm's own period with the shortest span names the result; Cliopatria writes alliances in brackets.
 */
export function choosePeriod(file: RealmFile, year: number): ChosenPeriod | null {
  const exact = file.periods
    .filter((period) => period.from <= year && year <= period.to)
    .toSorted(
      (left, right) =>
        Number(isAlliance(left)) - Number(isAlliance(right)) ||
        left.to - left.from - (right.to - right.from),
    );
  const [narrowest] = exact;
  if (narrowest) {
    return { period: narrowest, shapes: exact.map((period) => period.geometry), isExact: true };
  }
  let best: RealmPeriod | null = null;
  let bestGap = Infinity;
  for (const period of file.periods) {
    const gap = year < period.from ? period.from - year : year - period.to;
    if (gap < bestGap) {
      best = period;
      bestGap = gap;
    }
  }
  return best && bestGap <= longestNearMiss
    ? { period: best, shapes: [best.geometry], isExact: false }
    : null;
}

function* positionsOf(geometry: RealmGeometry): Generator<Position> {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  for (const polygon of polygons) {
    for (const ring of polygon) {
      yield* ring;
    }
  }
}

/** Corners that fit every shape. A realm spread across the date line gets the whole width of the world. */
export function geometryBounds(geometries: readonly RealmGeometry[]): GeoBounds | undefined {
  let west = Infinity;
  let south = Infinity;
  let east = -Infinity;
  let north = -Infinity;
  for (const geometry of geometries) {
    for (const [lon = 0, lat = 0] of positionsOf(geometry)) {
      west = Math.min(west, lon);
      east = Math.max(east, lon);
      south = Math.min(south, lat);
      north = Math.max(north, lat);
    }
  }
  if (!Number.isFinite(west)) {
    return undefined;
  }
  if (east - west > wideSpan) {
    return [
      [-170, Math.max(-60, south)],
      [170, Math.min(75, north)],
    ];
  }
  return [
    [west, south],
    [east, north],
  ];
}
