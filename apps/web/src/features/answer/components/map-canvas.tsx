"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import type { FeatureCollection } from "geojson";
import type { ExpressionSpecification, GeoJSONSource } from "maplibre-gl";
import type { ReactNode } from "react";

import { Add01Icon, MinusSignIcon, Target01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AttributionControl, LngLatBounds, Map as MapLibreMap, Marker } from "maplibre-gl";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { HistoricalIconId } from "@workspace/answer/icons";
import { cn } from "@workspace/ui/lib/utils";

import type { MapMode } from "./map-style";
import { createHistoricalIconElement } from "./icon-map";
import { realmInks, routeInks, vintageStyle } from "./map-style";
import { buildRouteGeoJsonLegs, hasAntimeridianCrossing } from "./world-svg";

/** Marker coordinate and visual state drawn on the MapLibre canvas. */
export interface MapCanvasPoint {
  readonly name: string;
  readonly lat: number;
  readonly lon: number;
  readonly accented: boolean;
  readonly active: boolean;
  readonly value?: number;
  readonly icon?: HistoricalIconId;
}

/** West-south and east-north corners, in degrees. */
export type MapBounds = readonly [readonly [number, number], readonly [number, number]];

const cartoStyles: Readonly<Record<MapMode, string>> = {
  light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
};

const areaSourceId = "saga-areas";
const areaFillLayerId = "saga-areas-fill";
const areaLineLayerId = "saga-areas-line";
const routeSourceId = "saga-route-all";
const drawnSourceId = "saga-route-drawn";
const routeLayerId = "saga-route-all-line";
const drawnLayerId = "saga-route-drawn-line";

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

const areaFit = { padding: 28, maxZoom: 6 } as const;

function toLngLatBounds(bounds: MapBounds): [[number, number], [number, number]] {
  const [[west, south], [east, north]] = bounds;
  return [
    [west, south],
    [east, north],
  ];
}

function initialCamera(
  points: readonly MapCanvasPoint[],
  closedLoop: boolean,
  areaBounds: MapBounds | undefined,
): {
  readonly bounds?: [[number, number], [number, number]];
  readonly center?: [number, number];
  readonly zoom?: number;
  readonly fitBoundsOptions?: { readonly padding: number; readonly maxZoom: number };
} {
  if (areaBounds) {
    return { bounds: toLngLatBounds(areaBounds), fitBoundsOptions: areaFit };
  }
  if (points.length === 0) {
    return { center: [0, 18], zoom: 0.8 };
  }
  const first = points[0];
  if (points.length === 1 && first) {
    return { center: [first.lon, first.lat], zoom: 5.5 };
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
    fitBoundsOptions: { padding: 52, maxZoom: 10 },
  };
}

function fitCamera(
  map: MapLibreMap,
  points: readonly MapCanvasPoint[],
  closedLoop: boolean,
  duration: number,
  areaBounds: MapBounds | undefined,
): void {
  if (areaBounds) {
    map.fitBounds(toLngLatBounds(areaBounds), { ...areaFit, duration });
    return;
  }
  if (points.length === 0) {
    map.jumpTo({ center: [0, 18], zoom: 0.8 });
    return;
  }
  const first = points[0];
  if (points.length === 1 && first) {
    map.easeTo({ center: [first.lon, first.lat], zoom: 5.5, duration });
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
    padding: 52,
    maxZoom: 10,
    duration,
  });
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

function syncAreaLayers(map: MapLibreMap, areas: FeatureCollection, mode: MapMode): void {
  const inks = realmInks[mode];
  const toneColor: ExpressionSpecification = [
    "match",
    ["get", "tone"],
    0,
    inks[0] ?? routeInks[mode],
    1,
    inks[1] ?? routeInks[mode],
    2,
    inks[2] ?? routeInks[mode],
    inks[3] ?? routeInks[mode],
  ];
  const existing = map.getSource<GeoJSONSource>(areaSourceId);
  if (existing) {
    void existing.setData(areas);
  } else if (map.isStyleLoaded()) {
    map.addSource(areaSourceId, { type: "geojson", data: areas });
    map.addLayer({
      id: areaFillLayerId,
      type: "fill",
      source: areaSourceId,
      paint: {
        "fill-color": toneColor,
        "fill-opacity": ["case", ["boolean", ["get", "active"], false], 0.42, 0.22],
      },
    });
    map.addLayer({
      id: areaLineLayerId,
      type: "line",
      source: areaSourceId,
      layout: { "line-join": "round" },
      paint: {
        "line-color": toneColor,
        "line-width": ["case", ["boolean", ["get", "active"], false], 2, 1.1],
        "line-opacity": 0.85,
      },
    });
  }
  if (map.getLayer(areaFillLayerId)) {
    map.setPaintProperty(areaFillLayerId, "fill-color", toneColor);
  }
  if (map.getLayer(areaLineLayerId)) {
    map.setPaintProperty(areaLineLayerId, "line-color", toneColor);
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
  if (point.icon) {
    const badge = document.createElement("span");
    badge.className = cn(
      "relative flex size-6 items-center justify-center rounded-full border shadow-card transition-colors",
      point.active
        ? "border-brand-text bg-brand-text text-card"
        : point.accented
          ? "border-brand-text bg-card text-brand-text"
          : "border-foreground/40 bg-card text-foreground",
    );
    badge.append(createHistoricalIconElement(point.icon, 14));
    button.append(badge);
  } else {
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
  }
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    onSelect();
  });
  return button;
}

/**
 * Lazy-loaded MapLibre GL map on CARTO vector tiles, restyled as a vintage printed map.
 * Optional `areas` shades realms: each feature carries `index` (passed to `onSelectArea`), `tone` 0 to 3 and `active`.
 */
export function MapCanvas({
  ariaLabel,
  points,
  showRoute = false,
  closedLoop = false,
  drawnLegs = 0,
  areas,
  areaBounds,
  attribution,
  onSelect,
  onSelectArea,
  onUnavailable,
}: {
  readonly ariaLabel: string;
  readonly points: readonly MapCanvasPoint[];
  readonly showRoute?: boolean;
  readonly closedLoop?: boolean;
  readonly drawnLegs?: number;
  readonly areas?: FeatureCollection;
  readonly areaBounds?: MapBounds;
  readonly attribution?: string;
  readonly onSelect: (index: number) => void;
  readonly onSelectArea?: (index: number) => void;
  readonly onUnavailable: () => void;
}): ReactNode {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const styleRef = useRef<string | null>(null);
  const fitKeyRef = useRef<string>("");
  const [loaded, setLoaded] = useState(false);

  const { resolvedTheme } = useTheme();
  const mode: MapMode = resolvedTheme === "light" ? "light" : "dark";
  const styleUrl = cartoStyles[mode];
  const lineColor = routeInks[mode];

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
    () =>
      `${closedLoop}:${areaBounds?.flat().join(",") ?? ""}:${points.map((point) => `${point.lat},${point.lon}`).join("|")}`,
    [closedLoop, areaBounds, points],
  );

  const initialStyleRef = useRef(styleUrl);
  const initialModeRef = useRef(mode);
  const initialAttributionRef = useRef(attribution);
  const latestRef = useRef({
    points,
    closedLoop,
    allSegments,
    drawnSegments,
    lineColor,
    areas,
    areaBounds,
    mode,
    onSelect,
    onSelectArea,
    onUnavailable,
  });

  useEffect(() => {
    latestRef.current = {
      points,
      closedLoop,
      allSegments,
      drawnSegments,
      lineColor,
      areas,
      areaBounds,
      mode,
      onSelect,
      onSelectArea,
      onUnavailable,
    };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return undefined;
    }

    let map: MapLibreMap;
    try {
      const camera = initialCamera(
        latestRef.current.points,
        latestRef.current.closedLoop,
        latestRef.current.areaBounds,
      );
      map = new MapLibreMap({
        container,
        ...camera,
        attributionControl: false,
        scrollZoom: false,
        pitchWithRotate: false,
        dragRotate: false,
      });
      map.setStyle(initialStyleRef.current, {
        transformStyle: vintageStyle(initialModeRef.current),
      });
    } catch {
      latestRef.current.onUnavailable();
      return undefined;
    }

    styleRef.current = initialStyleRef.current;
    mapRef.current = map;
    map.addControl(
      new AttributionControl({ compact: true, customAttribution: initialAttributionRef.current }),
      "bottom-right",
    );

    const applyLayers = (): void => {
      const latest = latestRef.current;
      if (latest.areas) {
        syncAreaLayers(map, latest.areas, latest.mode);
      }
      syncRouteLayers(map, latest.allSegments, latest.drawnSegments, latest.lineColor);
      setLoaded(true);
    };

    map.on("style.load", applyLayers);
    map.on("load", () => {
      fitCamera(
        map,
        latestRef.current.points,
        latestRef.current.closedLoop,
        0,
        latestRef.current.areaBounds,
      );
      applyLayers();
    });
    map.on("click", (event) => {
      const selectArea = latestRef.current.onSelectArea;
      if (!selectArea || !map.getLayer(areaFillLayerId)) {
        return;
      }
      const [feature] = map.queryRenderedFeatures(event.point, { layers: [areaFillLayerId] });
      const index: unknown = feature?.properties["index"];
      if (typeof index === "number") {
        selectArea(index);
      }
    });
    map.on("webglcontextlost", () => latestRef.current.onUnavailable());

    return () => {
      for (const marker of markersRef.current) {
        marker.remove();
      }
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
      styleRef.current = null;
      setLoaded(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || styleRef.current === styleUrl) {
      return;
    }
    styleRef.current = styleUrl;
    map.setStyle(styleUrl, { transformStyle: vintageStyle(mode) });
  }, [styleUrl, mode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) {
      return;
    }
    syncRouteLayers(map, allSegments, drawnSegments, lineColor);
  }, [loaded, allSegments, drawnSegments, lineColor]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded || !areas) {
      return;
    }
    syncAreaLayers(map, areas, mode);
  }, [loaded, areas, mode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || fitKeyRef.current === fitKey) {
      return;
    }
    fitKeyRef.current = fitKey;
    fitCamera(map, points, closedLoop, 0, areaBounds);
  }, [fitKey, points, closedLoop, areaBounds]);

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
      fitCamera(
        map,
        latestRef.current.points,
        latestRef.current.closedLoop,
        220,
        latestRef.current.areaBounds,
      );
    }
  }, []);

  return (
    <div className="relative h-64 w-full overflow-hidden rounded-3xl bg-accent sm:h-72">
      <div ref={containerRef} role="region" aria-label={ariaLabel} className="saga-map size-full" />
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
