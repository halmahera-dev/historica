import type { Position } from "geojson";

import { simplify } from "@turf/simplify";
import { strFromU8, unzipSync } from "fflate";
import { access, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { z } from "zod";

import type { RealmFile, RealmIndex, RealmPeriod } from "../src/features/answer/territories";
import { normalizeRealmName, realmSlug } from "../src/features/answer/territories";

const release = "v0.2.2";
const archiveUrl = `https://github.com/Seshat-Global-History-Databank/cliopatria/raw/${release}/cliopatria.geojson.zip`;
const cacheDirectory = new URL("../node_modules/.cache/cliopatria/", import.meta.url);
const cachedArchive = new URL(`${release}.zip`, cacheDirectory);
const outputDirectory = new URL("../public/territories/", import.meta.url);
const tolerances = [0.03, 0.06, 0.12, 0.24] as const;
const largestFileBytes = 1_500_000;
const precision = 100;
const smallestRing = 4;

const inputRing = z.array(z.array(z.number()).min(2));
const inputGeometry = z.discriminatedUnion("type", [
  z.object({ type: z.literal("Polygon"), coordinates: z.array(inputRing) }),
  z.object({ type: z.literal("MultiPolygon"), coordinates: z.array(z.array(inputRing)) }),
]);
const rowSchema = z.object({
  properties: z.object({
    Name: z.string(),
    FromYear: z.number(),
    ToYear: z.number(),
    Wikipedia: z.string().nullish(),
  }),
  geometry: inputGeometry,
});
const collectionSchema = z.object({ features: z.array(z.unknown()) });

type InputGeometry = z.infer<typeof inputGeometry>;
type Ring = [number, number][];

interface RealmRow {
  readonly name: string;
  readonly from: number;
  readonly to: number;
  readonly geometry: InputGeometry;
}

interface RealmGroup {
  readonly title: string;
  readonly names: Set<string>;
  readonly rows: RealmRow[];
}

interface BuiltRealm {
  readonly file: RealmFile;
  readonly body: string;
  readonly tolerance: number;
}

async function isCached(): Promise<boolean> {
  try {
    await access(cachedArchive);
    return true;
  } catch {
    return false;
  }
}

async function readArchive(): Promise<Uint8Array> {
  if (await isCached()) {
    console.log(`Using the cached Cliopatria ${release} archive.`);
    return new Uint8Array(await readFile(cachedArchive));
  }
  console.log(`Downloading Cliopatria ${release}...`);
  const response = await fetch(archiveUrl);
  if (!response.ok) {
    throw new Error(`Cliopatria download failed with ${response.status}`);
  }
  const archive = new Uint8Array(await response.arrayBuffer());
  await mkdir(cacheDirectory, { recursive: true });
  await writeFile(cachedArchive, archive);
  return archive;
}

async function readRows(): Promise<readonly unknown[]> {
  const files = unzipSync(await readArchive(), {
    filter: (file) => file.name.endsWith(".geojson"),
  });
  const [geojson] = Object.values(files);
  if (!geojson) {
    throw new Error("The Cliopatria archive holds no .geojson file");
  }
  return collectionSchema.parse(JSON.parse(strFromU8(geojson))).features;
}

function roundRing(ring: readonly Position[]): Ring {
  const rounded: Ring = [];
  for (const [lon = 0, lat = 0] of ring) {
    const point: [number, number] = [
      Math.round(lon * precision) / precision,
      Math.round(lat * precision) / precision,
    ];
    const last = rounded.at(-1);
    if (!last || last[0] !== point[0] || last[1] !== point[1]) {
      rounded.push(point);
    }
  }
  return rounded.length >= smallestRing ? rounded : [];
}

function simplifyOrDropSliver(coordinates: Position[][], tolerance: number): Position[][][] {
  try {
    const polygon = simplify(
      { type: "Polygon", coordinates },
      { tolerance, highQuality: false, mutate: false },
    );
    return [polygon.coordinates];
  } catch {
    return [];
  }
}

function compactGeometry(
  geometry: InputGeometry,
  tolerance: number,
): RealmPeriod["geometry"] | null {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  const simplified = polygons.flatMap((polygon) => simplifyOrDropSliver(polygon, tolerance));
  const kept = simplified.flatMap((polygon) => {
    const [outer = [], ...holes] = polygon.map(roundRing);
    return outer.length > 0 ? [[outer, ...holes.filter((hole) => hole.length > 0)]] : [];
  });
  const [only] = kept;
  if (!only) {
    return null;
  }
  return kept.length === 1
    ? { type: "Polygon", coordinates: only }
    : { type: "MultiPolygon", coordinates: kept };
}

function displayTitle(raw: string): string {
  let title = raw.trim();
  try {
    title = decodeURIComponent(title);
  } catch {
    title = raw.trim();
  }
  return title
    .replace(/^https?:\/\/[^/]+\//i, "")
    .replace(/^wiki\//i, "")
    .replace(/#.*$/, "")
    .replace(/_/g, " ")
    .trim();
}

function groupRows(rows: readonly unknown[]): ReadonlyMap<string, RealmGroup> {
  const groups = new Map<string, RealmGroup>();
  let invalid = 0;
  for (const raw of rows) {
    const row = rowSchema.safeParse(raw);
    if (!row.success) {
      invalid += 1;
      continue;
    }
    const { Name: name, FromYear: from, ToYear: to, Wikipedia: wikipedia } = row.data.properties;
    const title = displayTitle(wikipedia ?? "") || name;
    const key = normalizeRealmName(title);
    const group = groups.get(key) ?? { title, names: new Set<string>(), rows: [] };
    group.names.add(name);
    group.rows.push({ name, from, to, geometry: row.data.geometry });
    groups.set(key, group);
  }
  console.log(`Read ${rows.length} rows, skipped ${invalid} that don't match the expected shape.`);
  return groups;
}

function buildRealm(group: RealmGroup, tolerance: number): BuiltRealm {
  const periods = group.rows.flatMap((row): RealmPeriod[] => {
    const geometry = compactGeometry(row.geometry, tolerance);
    return geometry ? [{ name: row.name, from: row.from, to: row.to, geometry }] : [];
  });
  const file: RealmFile = { title: group.title, periods: [...mergePeriods(periods)] };
  return { file, body: JSON.stringify(file), tolerance };
}

function fitRealm(group: RealmGroup): BuiltRealm {
  let built = buildRealm(group, tolerances[0]);
  for (const tolerance of tolerances.slice(1)) {
    if (built.body.length <= largestFileBytes) {
      break;
    }
    built = buildRealm(group, tolerance);
  }
  return built;
}

function mergePeriods(periods: readonly RealmPeriod[]): readonly RealmPeriod[] {
  const merged: RealmPeriod[] = [];
  for (const period of periods.toSorted((left, right) => left.from - right.from)) {
    const last = merged.at(-1);
    const sameShape =
      last !== undefined &&
      last.name === period.name &&
      last.to + 1 >= period.from &&
      JSON.stringify(last.geometry) === JSON.stringify(period.geometry);
    if (last && sameShape) {
      merged[merged.length - 1] = { ...last, to: Math.max(last.to, period.to) };
    } else {
      merged.push(period);
    }
  }
  return merged;
}

function uniqueSlug(key: string, taken: Set<string>): string {
  const base = realmSlug(key) || "realm";
  let slug = base;
  for (let suffix = 2; taken.has(slug); suffix += 1) {
    slug = `${base}-${suffix}`;
  }
  taken.add(slug);
  return slug;
}

async function writeRealms(groups: ReadonlyMap<string, RealmGroup>): Promise<void> {
  await rm(outputDirectory, { recursive: true, force: true });
  await mkdir(outputDirectory, { recursive: true });
  const realms: Record<string, string> = {};
  const taken = new Set<string>();
  let bytes = 0;
  let empty = 0;
  for (const [key, group] of groups) {
    const built = fitRealm(group);
    if (built.file.periods.length === 0) {
      empty += 1;
      continue;
    }
    if (built.tolerance !== tolerances[0]) {
      const kilobytes = Math.round(built.body.length / 1000);
      console.log(`Simplified ${group.title} at ${built.tolerance} degrees to ${kilobytes} KB.`);
    }
    const slug = uniqueSlug(key, taken);
    bytes += built.body.length;
    await writeFile(new URL(`${slug}.json`, outputDirectory), built.body);
    realms[key] = slug;
    for (const name of group.names) {
      realms[normalizeRealmName(name)] ??= slug;
    }
  }
  const index: RealmIndex = { source: `Cliopatria ${release}, CC BY 4.0`, realms };
  const indexBody = JSON.stringify(index);
  await writeFile(new URL("index.json", outputDirectory), indexBody);
  const megabytes = ((bytes + indexBody.length) / 1_000_000).toFixed(1);
  const written = groups.size - empty;
  console.log(`Wrote ${written} realms and an index, ${megabytes} MB in all.`);
  console.log(`Left out ${empty} realms with no shape left to draw.`);
}

await writeRealms(groupRows(await readRows()));
