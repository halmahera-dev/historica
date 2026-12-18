"use client";

import type { ReactNode } from "react";

import { useState } from "react";

import { Badge } from "@workspace/ui/components/badge";
import { cn } from "@workspace/ui/lib/utils";

import { usePlayback } from "./playback";
import { VisualPanel, isRecord, readArray, readBoolean, readNumber, readText } from "./shared";
import { WorldGeography, buildRouteLegs, computeMapViewport, projectLonLat } from "./world-svg";

interface RouteStop {
  readonly name: string;
  readonly lat: number;
  readonly lon: number;
  readonly year?: string;
  readonly detail?: string;
}

interface WorldPinItem {
  readonly name: string;
  readonly lat: number;
  readonly lon: number;
  readonly era?: string;
  readonly note?: string;
  readonly highlight: boolean;
}

function parseRouteStop(raw: unknown): RouteStop | null {
  if (!isRecord(raw)) {
    return null;
  }
  const name = readText(raw["name"]);
  const lat = readNumber(raw["lat"]);
  const lon = readNumber(raw["lon"]);
  if (!name || lat === undefined || lon === undefined) {
    return null;
  }
  return {
    name,
    lat,
    lon,
    year: readText(raw["year"]),
    detail: readText(raw["detail"]),
  };
}

function parseWorldPin(raw: unknown): WorldPinItem | null {
  if (!isRecord(raw)) {
    return null;
  }
  const name = readText(raw["name"]);
  const lat = readNumber(raw["lat"]);
  const lon = readNumber(raw["lon"]);
  if (!name || lat === undefined || lon === undefined) {
    return null;
  }
  return {
    name,
    lat,
    lon,
    era: readText(raw["era"]),
    note: readText(raw["note"]),
    highlight: readBoolean(raw["highlight"]),
  };
}

const legMs = 600;

/** Route map that sails leg by leg when seen: each leg draws, then its stop lights up. Picking a stop ends the trip. */
export function RouteMapView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const stops = readArray(props["stops"], parseRouteStop);
  const closedLoop = readBoolean(props["closedLoop"]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const legs = buildRouteLegs(stops, closedLoop);
  const playback = usePlayback(legs.length * 2 + 1, legMs);
  const drawnLegs = Math.ceil(playback.step / 2);
  const reachedIndex = Math.floor(playback.step / 2) % Math.max(1, stops.length);
  const activeIndex =
    selectedIndex !== null && selectedIndex < stops.length ? selectedIndex : reachedIndex;
  const activeStop = stops[activeIndex];
  const pick = (index: number): void => {
    setSelectedIndex(index);
    playback.finish();
  };
  const projectedStops = stops.map((stop) => projectLonLat(stop.lon, stop.lat));
  const viewport = computeMapViewport(projectedStops);
  const scale = viewport.scale;

  return (
    <VisualPanel
      title={title}
      view={playback}
      action={
        stops.length > 0 ? (
          <Badge variant="brand">
            <span className="tabular-nums">{`${stops.length} stops`}</span>
          </Badge>
        ) : null
      }
    >
      <div className="overflow-hidden rounded-3xl bg-accent p-3">
        <svg
          viewBox={viewport.viewBox}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={title ?? "Historical route map"}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-full text-muted-foreground"
        >
          <WorldGeography scale={scale} />
          <g className="text-brand-text">
            {legs.flat().map((stroke, index) => (
              <path
                key={`seg-${index}`}
                d={stroke}
                pathLength={1}
                stroke="currentColor"
                strokeWidth={2.25 * scale}
                strokeDasharray={`${1 * scale} ${5 * scale}`}
                opacity="0.35"
              />
            ))}
            {legs
              .slice(0, drawnLegs)
              .map((strokes, leg) =>
                strokes.map((stroke, part) => (
                  <path
                    key={`draw-${leg}-${part}`}
                    d={stroke}
                    pathLength={1}
                    stroke="currentColor"
                    strokeWidth={2.25 * scale}
                    className={cn(
                      "route-draw",
                      strokes.length > 1 && (part === 0 ? "route-draw-out" : "route-draw-back"),
                    )}
                  />
                )),
              )}
          </g>
          {stops.map((stop, index) => {
            const point = projectedStops[index] ?? projectLonLat(stop.lon, stop.lat);
            const active = index === activeIndex;
            const endpoint = index === 0 || index === stops.length - 1;
            return (
              <g
                key={`${stop.name}-${index}`}
                onClick={() => pick(index)}
                className="cursor-pointer"
              >
                <circle cx={point.x} cy={point.y} r={14 * scale} fill="transparent" />
                {active ? (
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={11 * scale}
                    className="text-brand"
                    fill="currentColor"
                    opacity="0.18"
                  />
                ) : null}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={(active ? 5 : endpoint ? 4 : 3.2) * scale}
                  className={active || endpoint ? "text-brand-text" : "text-foreground"}
                  fill={active ? "currentColor" : "var(--card)"}
                  stroke="currentColor"
                  strokeWidth={2 * scale}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {activeStop ? (
        <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl bg-surface-raised px-3.5 py-2.5">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-xs font-medium text-brand-text tabular-nums">
              {`Stop ${activeIndex + 1}`}
            </span>
            <span className="text-sm font-medium text-foreground">{activeStop.name}</span>
            {activeStop.detail ? (
              <span className="type-caption text-muted-foreground">{activeStop.detail}</span>
            ) : null}
          </div>
          {activeStop.year ? (
            <span className="text-xs text-muted-foreground tabular-nums">{activeStop.year}</span>
          ) : null}
        </div>
      ) : null}

      {stops.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {stops.map((stop, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={`${stop.name}-pill-${index}`}
                type="button"
                onClick={() => pick(index)}
                className={cn(
                  "inline-flex pressable items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  active
                    ? "bg-brand/12 text-brand-text inset-ring-1 inset-ring-brand/24"
                    : "bg-accent text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="tabular-nums">{index + 1}</span>
                <span>{stop.name}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </VisualPanel>
  );
}

/** Interactive locator map with fitted viewport and highlightable historical pins. */
export function WorldPinView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const pins = readArray(props["pins"], parseWorldPin);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const defaultIndex = Math.max(
    0,
    pins.findIndex((pin) => pin.highlight),
  );
  const activeIndex =
    selectedIndex !== null && selectedIndex < pins.length ? selectedIndex : defaultIndex;
  const activePin = pins[activeIndex];
  const projectedPins = pins.map((pin) => projectLonLat(pin.lon, pin.lat));
  const viewport = computeMapViewport(projectedPins);
  const scale = viewport.scale;

  return (
    <VisualPanel
      title={title}
      action={
        pins.length > 0 ? (
          <Badge variant="secondary">
            <span className="tabular-nums">
              {`${pins.length} ${pins.length === 1 ? "place" : "places"}`}
            </span>
          </Badge>
        ) : null
      }
    >
      <div className="overflow-hidden rounded-3xl bg-accent p-3">
        <svg
          viewBox={viewport.viewBox}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={title ?? "World locator map"}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-full text-muted-foreground"
        >
          <WorldGeography scale={scale} />
          {pins.map((pin, index) => {
            const point = projectedPins[index] ?? projectLonLat(pin.lon, pin.lat);
            const active = index === activeIndex;
            const accented = active || pin.highlight;
            return (
              <g
                key={`${pin.name}-${index}`}
                onClick={() => setSelectedIndex(index)}
                className="cursor-pointer"
              >
                <circle cx={point.x} cy={point.y} r={14 * scale} fill="transparent" />
                {accented ? (
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={12 * scale}
                    className="text-brand"
                    fill="currentColor"
                    opacity={active ? 0.22 : 0.12}
                  />
                ) : null}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={(active ? 5.5 : 4) * scale}
                  className={accented ? "text-brand-text" : "text-foreground"}
                  fill={active ? "currentColor" : "var(--card)"}
                  stroke="currentColor"
                  strokeWidth={2 * scale}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {activePin ? (
        <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-2xl bg-surface-raised px-3.5 py-2.5">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-sm font-medium text-foreground">{activePin.name}</span>
            {activePin.note ? (
              <span className="type-caption text-muted-foreground">{activePin.note}</span>
            ) : null}
          </div>
          {activePin.era ? (
            <span className="text-xs text-brand-text tabular-nums">{activePin.era}</span>
          ) : null}
        </div>
      ) : null}

      {pins.length > 1 ? (
        <div className="flex flex-wrap gap-1.5">
          {pins.map((pin, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={`${pin.name}-pin-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  "inline-flex pressable items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  active
                    ? "bg-brand/12 text-brand-text inset-ring-1 inset-ring-brand/24"
                    : "bg-accent text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{pin.name}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </VisualPanel>
  );
}
