"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import type { Feature, FeatureCollection, Geometry, Position } from "geojson";
import type { GeoJSONSource, MapLayerMouseEvent } from "maplibre-gl";
import type { ReactNode } from "react";

import { Add01Icon, MinusSignIcon, Target01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AttributionControl, LngLatBounds, Map as MapLibreMap, Marker } from "maplibre-gl";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";

import type { BorderIndex, BorderSnapshotMeta } from "@workspace/answer/borders";
import { formatBorderYear, selectBorderSnapshot } from "@workspace/answer/borders";
import { cn } from "@workspace/ui/lib/utils";

import { buildAtlasStyle } from "./map-styles";
import { buildRouteGeoJsonLegs, hasAntimeridianCrossing } from "./world-svg";

/** Marker coordinate and visual state drawn on the MapLibre canvas. */
export interface MapCanvasPoint {
  readonly name: string;
  readonly lat: number;
  readonly lon: number;
  readonly accented: boolean;
  readonly active: boolean;
  readonly value?: number;
}

interface PolityInfo {
  readonly name: string;
  readonly fromYear: number;
  readonly toYear: number;
  readonly area: number;
}

const routeColors = {
  light: "#be123c",
  dark: "#fb7185",
} as const;

const borderColors = {
  light: {
    fill: "#b48a54",
    highlightFill: "#e11d48",
    line: "#6e4e2e",
    highlightLine: "#be123c",
    label: "#4b351e",
    halo: "#f1e6cf",
  },
  dark: {
    fill: "#a47f4d",
    highlightFill: "#fb7185",
    line: "#c49f6c",
    highlightLine: "#fb7185",
    label: "#efe2c8",
    halo: "#1d1915",
  },
} as const;

const routeSourceId = "saga-route-all";
const drawnSourceId = "saga-route-drawn";
const routeLayerId = "saga-route-all-line";
const drawnLayerId = "saga-route-drawn-line";

const borderSourceId = "saga-borders";
const borderFillLayerId = "saga-borders-fill";
const borderLineLayerId = "saga-borders-line";
const borderLabelSourceId = "saga-borders-labels";
const borderLabelLayerId = "saga-borders-label-layer";

const emptyCollection: FeatureCollection = { type: "FeatureCollection", features: [] };
const emptyBorderData = { polygons: emptyCollection, labels: emptyCollection };
const emptyHighlights: readonly string[] = [];

const borderIndexSchema = z.object({
  source: z.string(),
  license: z.string(),
  snapshots: z.array(
    z.object({
      year: z.number(),
      label: z.string(),
      file: z.string(),
      featureCount: z.number(),
    }),
  ),
});

const positionSchema = z.tuple([z.number(), z.number()]);

const borderFeatureSchema = z.object({
  type: z.literal("Feature"),
  properties: z.object({
    name: z.string(),
    fromYear: z.number(),
    toYear: z.number(),
    area: z.number(),
  }),
  geometry: z.union([
    z.object({
      type: z.literal("Polygon"),
      coordinates: z.array(z.array(positionSchema)),
    }),
    z.object({
      type: z.literal("MultiPolygon"),
      coordinates: z.array(z.array(z.array(positionSchema))),
    }),
  ]),
});

const borderCollectionSchema = z.object({
  type: z.literal("FeatureCollection"),
  features: z.array(borderFeatureSchema),
});

let borderIndexPromise: Promise<BorderIndex | null> | null = null;
const snapshotCache = new Map<string, FeatureCollection>();

function loadBorderIndex(): Promise<BorderIndex | null> {
  if (!borderIndexPromise) {
    borderIndexPromise = fetch("/maps/index.json")
      .then(async (res) => {
        if (!res.ok) return null;
        const parsed = borderIndexSchema.safeParse(await res.json());
        return parsed.success ? parsed.data : null;
      })
      .catch(() => null);
  }
  return borderIndexPromise;
}

async function loadBorderSnapshot(file: string): Promise<FeatureCollection | null> {
  const cached = snapshotCache.get(file);
  if (cached) {
    return cached;
  }
  try {
    const res = await fetch(`/maps/${file}`);
    if (!res.ok) return null;
    const parsed = borderCollectionSchema.safeParse(await res.json());
    if (!parsed.success) return null;
    const collection: FeatureCollection = {
      type: "FeatureCollection",
      features: parsed.data.features.map((feature) => ({
        type: "Feature",
        properties: { ...feature.properties },
        geometry: feature.geometry,
      })),
    };
    snapshotCache.set(file, collection);
    return collection;
  } catch {
    return null;
  }
}

function matchesPolity(name: string, highlights: readonly string[]): boolean {
  if (highlights.length === 0) return false;
  const lower = name.toLowerCase();
  return highlights.some((term) => {
    const needle = term.trim().toLowerCase();
    return needle.length > 0 && lower.includes(needle);
  });
}

function outerRingCenter(ring: readonly Position[]): [number, number] | null {
  if (ring.length === 0) return null;
  let sumX = 0;
  let sumY = 0;
  let count = 0;
  for (const pos of ring) {
    sumX += pos[0] ?? 0;
    sumY += pos[1] ?? 0;
    count += 1;
  }
  return count > 0 ? [sumX / count, sumY / count] : null;
}

function largestRing(geometry: Geometry | null): readonly Position[] | null {
  if (!geometry) return null;
  if (geometry.type === "Polygon") {
    return geometry.coordinates[0] ?? null;
  }
  if (geometry.type === "MultiPolygon") {
    let best: readonly Position[] | null = null;
    let bestLen = -1;
    for (const poly of geometry.coordinates) {
      const ring = poly[0];
      if (!ring) continue;
      if (ring.length > bestLen) {
        bestLen = ring.length;
        best = ring;
      }
    }
    return best;
  }
  return null;
}

function tagBorderCollection(
  raw: FeatureCollection,
  highlights: readonly string[],
): { readonly polygons: FeatureCollection; readonly labels: FeatureCollection } {
  const polygons: Feature[] = [];
  const labels: Feature[] = [];

  for (const [index, feature] of raw.features.entries()) {
    const name = typeof feature.properties?.["name"] === "string" ? feature.properties["name"] : "";
    const area = typeof feature.properties?.["area"] === "number" ? feature.properties["area"] : 0;
    const highlighted = matchesPolity(name, highlights);
    polygons.push({
      ...feature,
      properties: {
        ...feature.properties,
        highlighted: highlighted ? 1 : 0,
        tone: highlighted ? 0 : (index % 5) + 1,
      },
    });
    if (highlighted || area >= 150_000) {
      const ring = largestRing(feature.geometry);
      const center = ring ? outerRingCenter(ring) : null;
      if (center && name) {
        labels.push({
          type: "Feature",
          properties: { name, highlighted: highlighted ? 1 : 0 },
          geometry: { type: "Point", coordinates: center },
        });
      }
    }
  }

  return {
    polygons: { type: "FeatureCollection", features: polygons },
    labels: { type: "FeatureCollection", features: labels },
  };
}

type SegmentList = readonly (readonly [readonly [number, number], readonly [number, number]])[];

interface WeightedSegment {
  readonly segment: readonly [readonly [number, number], readonly [number, number]];
  readonly width: number;
}

function legWidth(value: number | undefined, maxValue: number): number {
  if (value === undefined || value <= 0 || maxValue <= 0) {
    return 2.75;
  }
  return 2 + (value / maxValue) * 8;
}

function toWeightedSegments(
  legs: readonly SegmentList[],
  points: readonly MapCanvasPoint[],
): readonly WeightedSegment[] {
  const values = points
    .map((point) => point.value)
    .filter((value): value is number => value !== undefined && value > 0);
  const maxValue = values.length > 0 ? Math.max(...values) : 0;
  const out: WeightedSegment[] = [];
  for (const [legIndex, segments] of legs.entries()) {
    const width = legWidth(points[legIndex]?.value, maxValue);
    for (const segment of segments) {
      out.push({ segment, width });
    }
  }
  return out;
}

function toFeatureCollection(segments: readonly WeightedSegment[]): FeatureCollection {
  return {
    type: "FeatureCollection",
    features: segments.map(({ segment: [from, to], width }) => ({
      type: "Feature",
      properties: { width },
      geometry: {
        type: "LineString",
        coordinates: [
          [from[0], from[1]],
          [to[0], to[1]],
        ],
      },
    })),
  };
}

function initialCamera(
  points: readonly MapCanvasPoint[],
  closedLoop: boolean,
): {
  readonly bounds?: [[number, number], [number, number]];
  readonly center?: [number, number];
  readonly zoom?: number;
  readonly fitBoundsOptions?: { readonly padding: number; readonly maxZoom: number };
} {
  if (points.length === 0) {
    return { center: [12, 34], zoom: 1.4 };
  }
  const first = points[0];
  if (points.length === 1 && first) {
    return { center: [first.lon, first.lat], zoom: 4.5 };
  }
  if (hasAntimeridianCrossing(points, closedLoop)) {
    return {
      bounds: [
        [-170, -56],
        [170, 68],
      ],
      fitBoundsOptions: { padding: 20, maxZoom: 2 },
    };
  }
  const bounds = new LngLatBounds();
  for (const point of points) {
    bounds.extend([point.lon, point.lat]);
  }
  return {
    bounds: [
      [bounds.getWest(), bounds.getSouth()],
      [bounds.getEast(), bounds.getNorth()],
    ],
    fitBoundsOptions: { padding: 44, maxZoom: 8 },
  };
}

function fitCamera(
  map: MapLibreMap,
  points: readonly MapCanvasPoint[],
  closedLoop: boolean,
  duration: number,
): void {
  if (points.length === 0) {
    map.jumpTo({ center: [12, 34], zoom: 1.4 });
    return;
  }
  const first = points[0];
  if (points.length === 1 && first) {
    map.easeTo({ center: [first.lon, first.lat], zoom: 4.5, duration });
    return;
  }
  if (hasAntimeridianCrossing(points, closedLoop)) {
    map.fitBounds(
      [
        [-170, -56],
        [170, 68],
      ],
      { padding: 20, maxZoom: 2, duration },
    );
    return;
  }
  const bounds = new LngLatBounds();
  for (const point of points) {
    bounds.extend([point.lon, point.lat]);
  }
  map.fitBounds(bounds, {
    padding: 44,
    maxZoom: 8,
    duration,
  });
}

function syncBorderLayers(
  map: MapLibreMap,
  polygons: FeatureCollection,
  labels: FeatureCollection,
  mode: "light" | "dark",
): void {
  const palette = borderColors[mode];
  const beforeLayer = map.getLayer("atlas-water-label") ? "atlas-water-label" : undefined;
  const existing = map.getSource<GeoJSONSource>(borderSourceId);
  if (existing) {
    void existing.setData(polygons);
  } else if (map.isStyleLoaded()) {
    map.addSource(borderSourceId, { type: "geojson", data: polygons });
    map.addLayer(
      {
        id: borderFillLayerId,
        type: "fill",
        source: borderSourceId,
        paint: {
          "fill-color": [
            "case",
            ["==", ["get", "highlighted"], 1],
            palette.highlightFill,
            palette.fill,
          ],
          "fill-opacity": ["case", ["==", ["get", "highlighted"], 1], 0.24, 0.08],
        },
      },
      beforeLayer,
    );
    map.addLayer(
      {
        id: borderLineLayerId,
        type: "line",
        source: borderSourceId,
        paint: {
          "line-color": [
            "case",
            ["==", ["get", "highlighted"], 1],
            palette.highlightLine,
            palette.line,
          ],
          "line-width": ["case", ["==", ["get", "highlighted"], 1], 1.75, 0.9],
          "line-opacity": ["case", ["==", ["get", "highlighted"], 1], 0.9, 0.6],
          "line-dasharray": [3, 2],
        },
      },
      beforeLayer,
    );
  }

  const existingLabels = map.getSource<GeoJSONSource>(borderLabelSourceId);
  if (existingLabels) {
    void existingLabels.setData(labels);
  } else if (map.isStyleLoaded()) {
    map.addSource(borderLabelSourceId, { type: "geojson", data: labels });
    map.addLayer({
      id: borderLabelLayerId,
      type: "symbol",
      source: borderLabelSourceId,
      layout: {
        "text-field": ["upcase", ["get", "name"]],
        "text-font": ["Noto Sans Bold"],
        "text-size": ["case", ["==", ["get", "highlighted"], 1], 10.5, 8.5],
        "text-letter-spacing": 0.08,
        "text-max-width": 7,
        "text-optional": true,
      },
      paint: {
        "text-color": [
          "case",
          ["==", ["get", "highlighted"], 1],
          palette.highlightLine,
          palette.label,
        ],
        "text-halo-color": palette.halo,
        "text-halo-width": 1.3,
        "text-opacity": ["case", ["==", ["get", "highlighted"], 1], 0.96, 0.62],
      },
    });
  }

  if (map.getLayer(borderFillLayerId)) {
    map.setPaintProperty(borderFillLayerId, "fill-color", [
      "case",
      ["==", ["get", "highlighted"], 1],
      palette.highlightFill,
      palette.fill,
    ]);
  }
  if (map.getLayer(borderLineLayerId)) {
    map.setPaintProperty(borderLineLayerId, "line-color", [
      "case",
      ["==", ["get", "highlighted"], 1],
      palette.highlightLine,
      palette.line,
    ]);
  }
  if (map.getLayer(borderLabelLayerId)) {
    map.setPaintProperty(borderLabelLayerId, "text-color", [
      "case",
      ["==", ["get", "highlighted"], 1],
      palette.highlightLine,
      palette.label,
    ]);
    map.setPaintProperty(borderLabelLayerId, "text-halo-color", palette.halo);
  }
}

function syncRouteLayers(
  map: MapLibreMap,
  allSegments: readonly WeightedSegment[],
  drawnSegments: readonly WeightedSegment[],
  color: string,
): void {
  const allData = toFeatureCollection(allSegments);
  const drawnData = toFeatureCollection(drawnSegments);
  const existingAll = map.getSource<GeoJSONSource>(routeSourceId);
  if (existingAll) {
    void existingAll.setData(allData);
  } else if (map.isStyleLoaded()) {
    map.addSource(routeSourceId, { type: "geojson", data: allData });
    map.addLayer({
      id: routeLayerId,
      type: "line",
      source: routeSourceId,
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": color,
        "line-width": 2,
        "line-opacity": 0.34,
        "line-dasharray": [2, 2],
      },
    });
  }

  const existingDrawn = map.getSource<GeoJSONSource>(drawnSourceId);
  if (existingDrawn) {
    void existingDrawn.setData(drawnData);
  } else if (map.isStyleLoaded()) {
    map.addSource(drawnSourceId, { type: "geojson", data: drawnData });
    map.addLayer({
      id: drawnLayerId,
      type: "line",
      source: drawnSourceId,
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": color,
        "line-width": ["coalesce", ["get", "width"], 2.75],
        "line-opacity": 0.92,
      },
    });
  }

  if (map.getLayer(routeLayerId)) {
    map.setPaintProperty(routeLayerId, "line-color", color);
  }
  if (map.getLayer(drawnLayerId)) {
    map.setPaintProperty(drawnLayerId, "line-color", color);
  }
}

function buildMarkerElement(point: MapCanvasPoint, onSelect: () => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", point.name);
  button.setAttribute("aria-pressed", String(point.active));
  button.className = cn(
    "relative flex size-6 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
  );
  if (point.active || point.accented) {
    const halo = document.createElement("span");
    halo.className = cn(
      "pointer-events-none absolute inset-0 rounded-full bg-brand",
      point.active ? "opacity-25" : "opacity-15",
    );
    button.append(halo);
  }
  const dot = document.createElement("span");
  dot.className = cn(
    "block rounded-full border-2 shadow-card transition-colors",
    point.active
      ? "size-3 border-brand-text bg-brand-text"
      : point.accented
        ? "size-2.5 border-brand-text bg-card"
        : "size-2.5 border-foreground bg-card",
  );
  button.append(dot);
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    onSelect();
  });
  return button;
}

function CompassRose(): ReactNode {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className="pointer-events-none size-8 text-foreground/45">
      <circle
        cx="20"
        cy="20"
        r="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.7"
        opacity="0.45"
      />
      <path d="M20 4 L23 17 L20 20 L17 17 Z" fill="currentColor" />
      <path d="M20 36 L17 23 L20 20 L23 23 Z" fill="none" stroke="currentColor" strokeWidth="0.9" />
      <path d="M4 20 L17 17 L20 20 L17 23 Z" fill="none" stroke="currentColor" strokeWidth="0.9" />
      <path d="M36 20 L23 23 L20 20 L23 17 Z" fill="none" stroke="currentColor" strokeWidth="0.9" />
      <text x="20" y="3" textAnchor="middle" fontSize="5.5" fontWeight="600" fill="currentColor">
        N
      </text>
    </svg>
  );
}

/** Lazy-loaded MapLibre GL vintage atlas map with optional Cliopatria historical border overlays. */
export function MapCanvas({
  ariaLabel,
  points,
  showRoute = false,
  closedLoop = false,
  drawnLegs = 0,
  borderYear,
  highlightPolities = emptyHighlights,
  onSnapshotLoaded,
  onSelect,
  onUnavailable,
}: {
  readonly ariaLabel: string;
  readonly points: readonly MapCanvasPoint[];
  readonly showRoute?: boolean;
  readonly closedLoop?: boolean;
  readonly drawnLegs?: number;
  readonly borderYear?: number;
  readonly highlightPolities?: readonly string[];
  readonly onSnapshotLoaded?: (meta: BorderSnapshotMeta) => void;
  readonly onSelect: (index: number) => void;
  readonly onUnavailable: () => void;
}): ReactNode {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const styleKeyRef = useRef<string | null>(null);
  const fitKeyRef = useRef<string>("");
  const [loaded, setLoaded] = useState(false);
  const [selectedPolity, setSelectedPolity] = useState<PolityInfo | null>(null);
  const [borderData, setBorderData] = useState<{
    readonly polygons: FeatureCollection;
    readonly labels: FeatureCollection;
  }>({ polygons: emptyCollection, labels: emptyCollection });

  const { resolvedTheme } = useTheme();
  const mode: "light" | "dark" = resolvedTheme === "light" ? "light" : "dark";
  const hideModern = borderYear !== undefined && borderYear < 1900;
  const styleKey = `${mode}:${hideModern}`;
  const lineColor = routeColors[mode];
  const highlightsKey = highlightPolities.join("|");

  const allLegs = useMemo(
    () => (showRoute ? buildRouteGeoJsonLegs(points, closedLoop) : []),
    [showRoute, points, closedLoop],
  );
  const allSegments = useMemo(() => toWeightedSegments(allLegs, points), [allLegs, points]);
  const drawnSegments = useMemo(
    () => toWeightedSegments(allLegs.slice(0, Math.max(0, drawnLegs)), points),
    [allLegs, drawnLegs, points],
  );

  const fitKey = useMemo(
    () => `${closedLoop}:${points.map((point) => `${point.lat},${point.lon}`).join("|")}`,
    [closedLoop, points],
  );

  const initialHideModernRef = useRef(hideModern);
  const latestRef = useRef({
    points,
    closedLoop,
    allSegments,
    drawnSegments,
    lineColor,
    mode,
    borderData,
    highlightPolities,
    onSelect,
    onUnavailable,
    onSnapshotLoaded,
  });

  useEffect(() => {
    latestRef.current = {
      points,
      closedLoop,
      allSegments,
      drawnSegments,
      lineColor,
      mode,
      borderData,
      highlightPolities,
      onSelect,
      onUnavailable,
      onSnapshotLoaded,
    };
  });

  useEffect(() => {
    if (borderYear === undefined) {
      return undefined;
    }
    let cancelled = false;
    void loadBorderIndex().then(async (index) => {
      if (cancelled || !index) return;
      const snapshot = selectBorderSnapshot(index, borderYear);
      if (!snapshot) return;
      const raw = await loadBorderSnapshot(snapshot.file);
      if (cancelled || !raw) return;
      const highlights = highlightsKey.length > 0 ? highlightsKey.split("|") : [];
      const tagged = tagBorderCollection(raw, highlights);
      setBorderData(tagged);
      setSelectedPolity(null);
      latestRef.current.onSnapshotLoaded?.(snapshot);
    });
    return () => {
      cancelled = true;
    };
  }, [borderYear, highlightsKey]);

  const activeBorderData = borderYear === undefined ? emptyBorderData : borderData;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return undefined;
    }

    let map: MapLibreMap;
    const initialMode = latestRef.current.mode;
    const initialHideModern = initialHideModernRef.current;
    try {
      const camera = initialCamera(latestRef.current.points, latestRef.current.closedLoop);
      map = new MapLibreMap({
        container,
        style: buildAtlasStyle(initialMode, initialHideModern),
        ...camera,
        attributionControl: false,
        scrollZoom: false,
        pitchWithRotate: false,
        dragRotate: false,
      });
    } catch {
      latestRef.current.onUnavailable();
      return undefined;
    }

    styleKeyRef.current = `${initialMode}:${initialHideModern}`;
    mapRef.current = map;
    map.addControl(new AttributionControl({ compact: true }), "bottom-right");

    const applyLayers = (): void => {
      syncBorderLayers(
        map,
        latestRef.current.borderData.polygons,
        latestRef.current.borderData.labels,
        latestRef.current.mode,
      );
      syncRouteLayers(
        map,
        latestRef.current.allSegments,
        latestRef.current.drawnSegments,
        latestRef.current.lineColor,
      );
      setLoaded(true);
    };

    const handlePolityClick = (event: MapLayerMouseEvent): void => {
      const feature = event.features?.[0];
      const name =
        typeof feature?.properties?.["name"] === "string" ? feature.properties["name"] : null;
      const fromYear =
        typeof feature?.properties?.["fromYear"] === "number"
          ? feature.properties["fromYear"]
          : null;
      const toYear =
        typeof feature?.properties?.["toYear"] === "number" ? feature.properties["toYear"] : null;
      const area =
        typeof feature?.properties?.["area"] === "number" ? feature.properties["area"] : 0;
      if (name && fromYear !== null && toYear !== null) {
        setSelectedPolity({ name, fromYear, toYear, area });
      }
    };

    map.on("style.load", applyLayers);
    map.on("load", () => {
      fitCamera(map, latestRef.current.points, latestRef.current.closedLoop, 0);
      applyLayers();
    });
    map.on("click", borderFillLayerId, handlePolityClick);
    map.on("webglcontextlost", () => latestRef.current.onUnavailable());

    return () => {
      for (const marker of markersRef.current) {
        marker.remove();
      }
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
      styleKeyRef.current = null;
      setLoaded(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || styleKeyRef.current === styleKey) {
      return;
    }
    styleKeyRef.current = styleKey;
    map.setStyle(buildAtlasStyle(mode, hideModern));
  }, [styleKey, mode, hideModern]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) {
      return;
    }
    syncBorderLayers(map, activeBorderData.polygons, activeBorderData.labels, mode);
    syncRouteLayers(map, allSegments, drawnSegments, lineColor);
  }, [loaded, activeBorderData, mode, allSegments, drawnSegments, lineColor]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || fitKeyRef.current === fitKey) {
      return;
    }
    fitKeyRef.current = fitKey;
    fitCamera(map, points, closedLoop, 0);
  }, [fitKey, points, closedLoop]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }
    for (const marker of markersRef.current) {
      marker.remove();
    }
    markersRef.current = points.map((point, index) => {
      const element = buildMarkerElement(point, () => latestRef.current.onSelect(index));
      return new Marker({ element, anchor: "center" }).setLngLat([point.lon, point.lat]).addTo(map);
    });
  }, [points]);

  const handleZoomIn = useCallback((): void => {
    mapRef.current?.zoomIn({ duration: 180 });
  }, []);

  const handleZoomOut = useCallback((): void => {
    mapRef.current?.zoomOut({ duration: 180 });
  }, []);

  const handleReset = useCallback((): void => {
    const map = mapRef.current;
    if (map) {
      fitCamera(map, latestRef.current.points, latestRef.current.closedLoop, 220);
    }
  }, []);

  return (
    <div className="relative h-80 w-full overflow-hidden rounded-3xl bg-accent sm:h-96">
      <div ref={containerRef} role="region" aria-label={ariaLabel} className="saga-map size-full" />
      <div className="saga-map-vignette pointer-events-none absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 flex items-end gap-2">
        <CompassRose />
        {selectedPolity && borderYear !== undefined ? (
          <button
            type="button"
            onClick={() => setSelectedPolity(null)}
            className="pointer-events-auto rounded-full bg-card/92 px-2.5 py-1 text-xs text-foreground shadow-card transition-colors hover:bg-card"
          >
            <span className="font-medium">{selectedPolity.name}</span>
            <span className="ml-1.5 text-muted-foreground tabular-nums">
              {`${formatBorderYear(selectedPolity.fromYear)} - ${formatBorderYear(selectedPolity.toYear)}`}
            </span>
          </button>
        ) : null}
      </div>
      <div className="pointer-events-none absolute top-2.5 right-2.5 flex flex-col gap-1">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in"
          className="pointer-events-auto flex size-7 pressable items-center justify-center rounded-full bg-card/90 text-foreground shadow-card transition-colors outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <HugeiconsIcon icon={Add01Icon} size={14} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out"
          className="pointer-events-auto flex size-7 pressable items-center justify-center rounded-full bg-card/90 text-foreground shadow-card transition-colors outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <HugeiconsIcon icon={MinusSignIcon} size={14} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset map view"
          className="pointer-events-auto flex size-7 pressable items-center justify-center rounded-full bg-card/90 text-foreground shadow-card transition-colors outline-none hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <HugeiconsIcon icon={Target01Icon} size={14} strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}
