import { mkdir, writeFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";

import type { BorderIndex, BorderSnapshotMeta } from "../packages/answer/src/borders";
import { formatBorderYear } from "../packages/answer/src/borders";

type LonLat = readonly [number, number];
type Ring = readonly LonLat[];
type PolygonCoords = readonly Ring[];
type MultiPolygonCoords = readonly PolygonCoords[];

interface RawFeature {
  readonly type: "Feature";
  readonly properties: {
    readonly Name?: string;
    readonly FromYear?: number;
    readonly ToYear?: number;
    readonly Area?: number;
    readonly Type?: string;
    readonly Wikipedia?: string;
  };
  readonly geometry:
    | { readonly type: "Polygon"; readonly coordinates: PolygonCoords }
    | { readonly type: "MultiPolygon"; readonly coordinates: MultiPolygonCoords }
    | null;
}

interface OutFeature {
  readonly type: "Feature";
  readonly properties: {
    readonly name: string;
    readonly fromYear: number;
    readonly toYear: number;
    readonly area: number;
    readonly wiki?: string;
  };
  readonly geometry:
    | { readonly type: "Polygon"; readonly coordinates: readonly (readonly [number, number][])[] }
    | {
        readonly type: "MultiPolygon";
        readonly coordinates: readonly (readonly (readonly [number, number][])[])[];
      };
}

const targetYears = [
  -3000, -2000, -1500, -1000, -500, -323, -200, -100, 100, 300, 500, 700, 800, 1000, 1200, 1279,
  1400, 1492, 1530, 1600, 1700, 1783, 1815, 1914, 1938, 1960,
] as const;

const simplifyTolerance = 0.22;
const minRingSpan = 0.2;

function perpendicularDistance(point: LonLat, start: LonLat, end: LonLat): number {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  if (dx === 0 && dy === 0) {
    return Math.hypot(point[0] - start[0], point[1] - start[1]);
  }
  const t = ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / (dx * dx + dy * dy);
  const clamped = Math.max(0, Math.min(1, t));
  return Math.hypot(point[0] - (start[0] + clamped * dx), point[1] - (start[1] + clamped * dy));
}

function simplifyLine(points: readonly LonLat[], tolerance: number): LonLat[] {
  if (points.length <= 2) {
    return [...points];
  }
  const stack: Array<readonly [number, number]> = [[0, points.length - 1]];
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;

  while (stack.length > 0) {
    const pair = stack.pop();
    if (!pair) continue;
    const [startIdx, endIdx] = pair;
    const start = points[startIdx];
    const end = points[endIdx];
    if (!start || !end) continue;
    let maxDist = -1;
    let splitIdx = -1;
    for (let i = startIdx + 1; i < endIdx; i += 1) {
      const point = points[i];
      if (!point) continue;
      const dist = perpendicularDistance(point, start, end);
      if (dist > maxDist) {
        maxDist = dist;
        splitIdx = i;
      }
    }
    if (maxDist > tolerance && splitIdx > startIdx && splitIdx < endIdx) {
      keep[splitIdx] = 1;
      stack.push([startIdx, splitIdx], [splitIdx, endIdx]);
    }
  }

  const out: LonLat[] = [];
  for (let i = 0; i < points.length; i += 1) {
    const point = points[i];
    if (keep[i] === 1 && point) {
      out.push(point);
    }
  }
  return out;
}

function roundCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

function ringSpan(ring: Ring): number {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of ring) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return Math.max(maxX - minX, maxY - minY);
}

function simplifyRing(ring: Ring, allowDrop: boolean): [number, number][] | null {
  if (ring.length < 4) {
    return null;
  }
  if (allowDrop && ringSpan(ring) < minRingSpan) {
    return null;
  }
  const simplified = simplifyLine(ring, simplifyTolerance);
  const rounded: [number, number][] = [];
  for (const [lon, lat] of simplified) {
    const nextLon = roundCoord(lon);
    const nextLat = roundCoord(lat);
    const prev = rounded.at(-1);
    if (!prev || prev[0] !== nextLon || prev[1] !== nextLat) {
      rounded.push([nextLon, nextLat]);
    }
  }
  const first = rounded[0];
  const last = rounded.at(-1);
  if (first && last && (first[0] !== last[0] || first[1] !== last[1])) {
    rounded.push([first[0], first[1]]);
  }
  return rounded.length >= 4 ? rounded : null;
}

function simplifyPolygon(
  polygon: PolygonCoords,
  isOuterLargest: boolean,
): [number, number][][] | null {
  const outer = polygon[0];
  if (!outer) return null;
  const simplifiedOuter = simplifyRing(outer, !isOuterLargest);
  if (!simplifiedOuter) return null;
  const rings: [number, number][][] = [simplifiedOuter];
  for (let i = 1; i < polygon.length; i += 1) {
    const hole = polygon[i];
    if (!hole) continue;
    const simplifiedHole = simplifyRing(hole, true);
    if (simplifiedHole) {
      rings.push(simplifiedHole);
    }
  }
  return rings;
}

function convertGeometry(geometry: RawFeature["geometry"]): OutFeature["geometry"] | null {
  if (!geometry) return null;
  if (geometry.type === "Polygon") {
    const rings = simplifyPolygon(geometry.coordinates, true);
    return rings ? { type: "Polygon", coordinates: rings } : null;
  }
  let largestIdx = 0;
  let largestSpan = -1;
  for (let i = 0; i < geometry.coordinates.length; i += 1) {
    const outer = geometry.coordinates[i]?.[0];
    if (!outer) continue;
    const span = ringSpan(outer);
    if (span > largestSpan) {
      largestSpan = span;
      largestIdx = i;
    }
  }
  const polygons: [number, number][][][] = [];
  for (let i = 0; i < geometry.coordinates.length; i += 1) {
    const poly = geometry.coordinates[i];
    if (!poly) continue;
    const simplified = simplifyPolygon(poly, i === largestIdx);
    if (simplified) {
      polygons.push(simplified);
    }
  }
  if (polygons.length === 0) return null;
  if (polygons.length === 1 && polygons[0]) {
    return { type: "Polygon", coordinates: polygons[0] };
  }
  return { type: "MultiPolygon", coordinates: polygons };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseRing(value: unknown): LonLat[] | null {
  if (!Array.isArray(value)) return null;
  const ring: LonLat[] = [];
  for (const pos of value) {
    if (!Array.isArray(pos) || typeof pos[0] !== "number" || typeof pos[1] !== "number") {
      return null;
    }
    ring.push([pos[0], pos[1]]);
  }
  return ring;
}

function parsePolygon(value: unknown): LonLat[][] | null {
  if (!Array.isArray(value)) return null;
  const rings: LonLat[][] = [];
  for (const entry of value) {
    const ring = parseRing(entry);
    if (!ring) return null;
    rings.push(ring);
  }
  return rings;
}

function parseRawFeature(value: unknown): RawFeature | null {
  if (!isRecord(value) || value["type"] !== "Feature" || !isRecord(value["properties"])) {
    return null;
  }
  const props = value["properties"];
  const rawGeom = value["geometry"];
  let geometry: RawFeature["geometry"] = null;
  if (isRecord(rawGeom) && rawGeom["type"] === "Polygon") {
    const coords = parsePolygon(rawGeom["coordinates"]);
    if (coords) {
      geometry = { type: "Polygon", coordinates: coords };
    }
  } else if (
    isRecord(rawGeom) &&
    rawGeom["type"] === "MultiPolygon" &&
    Array.isArray(rawGeom["coordinates"])
  ) {
    const polys: LonLat[][][] = [];
    for (const poly of rawGeom["coordinates"]) {
      const parsed = parsePolygon(poly);
      if (parsed) {
        polys.push(parsed);
      }
    }
    if (polys.length > 0) {
      geometry = { type: "MultiPolygon", coordinates: polys };
    }
  }
  return {
    type: "Feature",
    properties: {
      Name: typeof props["Name"] === "string" ? props["Name"] : undefined,
      FromYear: typeof props["FromYear"] === "number" ? props["FromYear"] : undefined,
      ToYear: typeof props["ToYear"] === "number" ? props["ToYear"] : undefined,
      Area: typeof props["Area"] === "number" ? props["Area"] : undefined,
      Type: typeof props["Type"] === "string" ? props["Type"] : undefined,
      Wikipedia: typeof props["Wikipedia"] === "string" ? props["Wikipedia"] : undefined,
    },
    geometry,
  };
}

function yearSlug(year: number): string {
  return year < 0 ? `${Math.abs(year)}bc` : `${year}ad`;
}

async function build(): Promise<void> {
  const inputPath = process.argv[2];
  const outDir = process.argv[3] ?? join(process.cwd(), "apps/web/public/maps");
  if (!inputPath) {
    throw new Error(
      "Usage: bun scripts/build-historical-borders.ts <path-to-cliopatria.geojson> [outDir]",
    );
  }

  await mkdir(outDir, { recursive: true });

  const buckets = new Map<number, Map<string, OutFeature>>();
  for (const year of targetYears) {
    buckets.set(year, new Map());
  }

  const rl = createInterface({ input: createReadStream(inputPath), crlfDelay: Infinity });
  let totalRead = 0;
  let polityFeatures = 0;

  for await (const rawLine of rl) {
    const trimmed = rawLine.trim();
    if (!trimmed.startsWith('{"type"') && !trimmed.startsWith('{ "type": "Feature"')) {
      continue;
    }
    const jsonLine = trimmed.endsWith(",") ? trimmed.slice(0, -1) : trimmed;
    let feature: RawFeature | null = null;
    try {
      feature = parseRawFeature(JSON.parse(jsonLine));
    } catch {
      continue;
    }
    if (!feature) {
      continue;
    }
    totalRead += 1;
    const props = feature.properties;
    if (props?.Type !== "POLITY") {
      continue;
    }
    const name = props.Name?.trim();
    const fromYear = props.FromYear;
    const toYear = props.ToYear;
    if (
      !name ||
      (name.startsWith("(") && name.endsWith(")")) ||
      typeof fromYear !== "number" ||
      typeof toYear !== "number"
    ) {
      continue;
    }
    const matchingYears = targetYears.filter((year) => fromYear <= year && toYear >= year);
    if (matchingYears.length === 0) {
      continue;
    }
    const geometry = convertGeometry(feature.geometry);
    if (!geometry) {
      continue;
    }
    polityFeatures += 1;
    const area = typeof props.Area === "number" ? Math.round(props.Area) : 0;
    const wiki = props.Wikipedia?.trim();
    const outFeature: OutFeature = {
      type: "Feature",
      properties: {
        name,
        fromYear,
        toYear,
        area,
        ...(wiki ? { wiki } : {}),
      },
      geometry,
    };

    for (const year of matchingYears) {
      const bucket = buckets.get(year);
      if (!bucket) continue;
      const key = name.toLowerCase();
      const existing = bucket.get(key);
      if (!existing || area > existing.properties.area) {
        bucket.set(key, outFeature);
      }
    }
  }

  const snapshots: BorderSnapshotMeta[] = [];
  for (const year of targetYears) {
    const bucket = buckets.get(year);
    const features: OutFeature[] = bucket ? [...bucket.values()] : [];
    features.sort((a, b) => b.properties.area - a.properties.area);
    const file = `borders-${yearSlug(year)}.geojson`;
    const body = JSON.stringify({
      type: "FeatureCollection",
      features,
    });
    await writeFile(join(outDir, file), body, "utf8");
    const meta: BorderSnapshotMeta = {
      year,
      label: formatBorderYear(year),
      file,
      featureCount: features.length,
    };
    snapshots.push(meta);
    console.log(
      `${meta.label.padStart(8)} -> ${file.padEnd(24)} ${String(features.length).padStart(3)} polities  ${(body.length / 1024).toFixed(1)} KB`,
    );
  }

  const index: BorderIndex = {
    source: "Cliopatria (Seshat Global History Databank)",
    license: "CC-BY 4.0",
    snapshots,
  };
  await writeFile(join(outDir, "index.json"), JSON.stringify(index, null, 2), "utf8");
  console.log(`Processed ${totalRead} features (${polityFeatures} matched target years).`);
}

await build();
