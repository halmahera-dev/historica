"use client";

import type { ReactNode } from "react";

import { useMemo, useState } from "react";

import { Badge } from "@workspace/ui/components/badge";
import { cn } from "@workspace/ui/lib/utils";

import type { HistoricalIconId } from "@workspace/answer/icons";

import type { PlaceDraft, PlacedPoint } from "../places";
import { placeDrafts, placedIndexOf, placeQuery } from "../places";
import { HistoricalIcon, readHistoricalIcon } from "./icon-map";
import type { MapCanvasPoint } from "./map-canvas";
import { LazyMapCanvas, MapSlot } from "./map-slot";
import { usePlayback } from "./playback";
import {
  DetailBar,
  VisualPanel,
  isRecord,
  readArray,
  readBoolean,
  readNumber,
  readText,
} from "./shared";
import { usePlaces } from "./use-places";
import { WorldGeography, buildRouteLegs, computeMapViewport, projectLonLat } from "./world-svg";

interface RouteStopDraft extends PlaceDraft {
  readonly year?: string;
  readonly detail?: string;
  readonly value?: number;
  readonly icon?: HistoricalIconId;
}

interface WorldPinDraft extends PlaceDraft {
  readonly era?: string;
  readonly note?: string;
  readonly highlight: boolean;
  readonly icon?: HistoricalIconId;
}

interface RouteStop extends RouteStopDraft {
  readonly lat: number;
  readonly lon: number;
}

interface WorldPinItem extends WorldPinDraft {
  readonly lat: number;
  readonly lon: number;
}

function parsePlaceDraft(raw: Record<string, unknown>): PlaceDraft | null {
  const name = readText(raw["name"]);
  if (!name) {
    return null;
  }
  return {
    name,
    place: readText(raw["place"]),
    lat: readNumber(raw["lat"]),
    lon: readNumber(raw["lon"]),
  };
}

function parseRouteStop(raw: unknown): RouteStopDraft | null {
  const draft = isRecord(raw) ? parsePlaceDraft(raw) : null;
  if (!isRecord(raw) || !draft) {
    return null;
  }
  return {
    ...draft,
    year: readText(raw["year"]),
    detail: readText(raw["detail"]),
    value: readNumber(raw["value"]),
    icon: readHistoricalIcon(raw["icon"]),
  };
}

function parseWorldPin(raw: unknown): WorldPinDraft | null {
  const draft = isRecord(raw) ? parsePlaceDraft(raw) : null;
  if (!isRecord(raw) || !draft) {
    return null;
  }
  return {
    ...draft,
    era: readText(raw["era"]),
    note: readText(raw["note"]),
    highlight: readBoolean(raw["highlight"]),
    icon: readHistoricalIcon(raw["icon"]),
  };
}

function usePlacedDrafts<TDraft extends PlaceDraft>(
  raw: unknown,
  parse: (item: unknown) => TDraft | null,
): readonly (TDraft & PlacedPoint)[] {
  const drafts = useMemo(() => readArray(raw, parse), [raw, parse]);
  const queries = useMemo(() => drafts.map((draft) => placeQuery(draft)), [drafts]);
  const resolved = usePlaces(queries);
  return useMemo(() => placeDrafts(drafts, resolved), [drafts, resolved]);
}

function SvgRouteFallback({
  title,
  stops,
  closedLoop,
  drawnLegs,
  activeIndex,
  onPick,
}: {
  readonly title?: string;
  readonly stops: readonly RouteStop[];
  readonly closedLoop: boolean;
  readonly drawnLegs: number;
  readonly activeIndex: number;
  readonly onPick: (index: number) => void;
}): ReactNode {
  const legs = buildRouteLegs(stops, closedLoop);
  const projectedStops = stops.map((stop) => projectLonLat(stop.lon, stop.lat));
  const viewport = computeMapViewport(projectedStops);
  const scale = viewport.scale;
  const maxValue = Math.max(
    0,
    ...stops.map((stop) => (stop.value !== undefined && stop.value > 0 ? stop.value : 0)),
  );
  const strokeWidthFor = (legIndex: number): number => {
    const value = stops[legIndex]?.value;
    if (value === undefined || value <= 0 || maxValue <= 0) {
      return 2.25 * scale;
    }
    return (1.8 + (value / maxValue) * 6) * scale;
  };

  return (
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
                  strokeWidth={strokeWidthFor(leg)}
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
              onClick={() => onPick(index)}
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
  );
}

function SvgPinFallback({
  title,
  pins,
  activeIndex,
  onPick,
}: {
  readonly title?: string;
  readonly pins: readonly WorldPinItem[];
  readonly activeIndex: number;
  readonly onPick: (index: number) => void;
}): ReactNode {
  const projectedPins = pins.map((pin) => projectLonLat(pin.lon, pin.lat));
  const viewport = computeMapViewport(projectedPins);
  const scale = viewport.scale;

  return (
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
              onClick={() => onPick(index)}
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
  );
}

const legMs = 600;

/** Route map that sails leg by leg when seen: each leg draws, then its stop lights up. Picking a stop ends the trip. */
export function RouteMapView({ props }: { readonly props: Record<string, unknown> }): ReactNode {
  const title = readText(props["title"]);
  const metricLabel = readText(props["metricLabel"]);
  const stops = usePlacedDrafts(props["stops"], parseRouteStop);
  const closedLoop = readBoolean(props["closedLoop"]);
  const [pickedDraft, setPickedDraft] = useState<number | null>(null);
  const [mapUnavailable, setMapUnavailable] = useState(false);

  const legs = useMemo(() => buildRouteLegs(stops, closedLoop), [stops, closedLoop]);
  const playback = usePlayback(legs.length * 2 + 1, legMs);
  const drawnLegs = Math.ceil(playback.step / 2);
  const reachedIndex = Math.floor(playback.step / 2) % Math.max(1, stops.length);
  const pickedIndex = placedIndexOf(stops, pickedDraft);
  const activeIndex = pickedIndex === -1 ? reachedIndex : pickedIndex;
  const activeStop = stops[activeIndex];
  const pick = (index: number): void => {
    setPickedDraft(stops[index]?.draftIndex ?? null);
    playback.finish();
  };

  const mapPoints = useMemo<readonly MapCanvasPoint[]>(
    () =>
      stops.map((stop, index) => ({
        name: stop.name,
        lat: stop.lat,
        lon: stop.lon,
        accented: index === 0 || index === stops.length - 1,
        active: index === activeIndex,
        value: stop.value,
        icon: stop.icon,
      })),
    [stops, activeIndex],
  );

  const fallback = (
    <SvgRouteFallback
      title={title}
      stops={stops}
      closedLoop={closedLoop}
      drawnLegs={drawnLegs}
      activeIndex={activeIndex}
      onPick={pick}
    />
  );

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
      {mapUnavailable ? (
        fallback
      ) : (
        <MapSlot fallback={fallback}>
          <LazyMapCanvas
            ariaLabel={title ?? "Historical route map"}
            points={mapPoints}
            showRoute
            closedLoop={closedLoop}
            drawnLegs={drawnLegs}
            onSelect={pick}
            onUnavailable={() => setMapUnavailable(true)}
          />
        </MapSlot>
      )}

      {activeStop ? (
        <DetailBar
          eyebrow={
            activeStop.value !== undefined && metricLabel
              ? `${activeStop.value.toLocaleString("en-US")} ${metricLabel}`
              : `Stop ${activeIndex + 1}`
          }
          title={activeStop.name}
          note={activeStop.detail}
          meta={activeStop.year}
        />
      ) : null}

      {stops.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {stops.map((stop, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={`${stop.name}-pill-${index}`}
                type="button"
                aria-pressed={active}
                onClick={() => pick(index)}
                className={cn(
                  "inline-flex pressable items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  active
                    ? "bg-brand/12 text-brand-text inset-ring-1 inset-ring-brand/24"
                    : "bg-accent text-muted-foreground hover:text-foreground",
                )}
              >
                {stop.icon ? (
                  <HistoricalIcon name={stop.icon} size={13} />
                ) : (
                  <span className="tabular-nums">{index + 1}</span>
                )}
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
  const pins = usePlacedDrafts(props["pins"], parseWorldPin);
  const [pickedDraft, setPickedDraft] = useState<number | null>(null);
  const [mapUnavailable, setMapUnavailable] = useState(false);

  const defaultIndex = Math.max(
    0,
    pins.findIndex((pin) => pin.highlight),
  );
  const pickedIndex = placedIndexOf(pins, pickedDraft);
  const activeIndex = pickedIndex === -1 ? defaultIndex : pickedIndex;
  const activePin = pins[activeIndex];
  const pick = (index: number): void => {
    setPickedDraft(pins[index]?.draftIndex ?? null);
  };

  const mapPoints = useMemo<readonly MapCanvasPoint[]>(
    () =>
      pins.map((pin, index) => ({
        name: pin.name,
        lat: pin.lat,
        lon: pin.lon,
        accented: pin.highlight,
        active: index === activeIndex,
        icon: pin.icon,
      })),
    [pins, activeIndex],
  );

  const fallback = (
    <SvgPinFallback title={title} pins={pins} activeIndex={activeIndex} onPick={pick} />
  );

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
      {mapUnavailable ? (
        fallback
      ) : (
        <MapSlot fallback={fallback}>
          <LazyMapCanvas
            ariaLabel={title ?? "World locator map"}
            points={mapPoints}
            onSelect={pick}
            onUnavailable={() => setMapUnavailable(true)}
          />
        </MapSlot>
      )}

      {activePin ? (
        <DetailBar title={activePin.name} note={activePin.note} meta={activePin.era} />
      ) : null}

      {pins.length > 1 ? (
        <div className="flex flex-wrap gap-1.5">
          {pins.map((pin, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={`${pin.name}-pin-${index}`}
                type="button"
                aria-pressed={active}
                onClick={() => pick(index)}
                className={cn(
                  "inline-flex pressable items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  active
                    ? "bg-brand/12 text-brand-text inset-ring-1 inset-ring-brand/24"
                    : "bg-accent text-muted-foreground hover:text-foreground",
                )}
              >
                {pin.icon ? <HistoricalIcon name={pin.icon} size={13} /> : null}
                <span>{pin.name}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </VisualPanel>
  );
}
