"use client";

import type { Feature, FeatureCollection } from "geojson";
import type { CSSProperties, ReactNode } from "react";

import { useMemo, useState } from "react";

import { Badge } from "@workspace/ui/components/badge";
import { cn } from "@workspace/ui/lib/utils";

import type { ChosenPeriod, GeoBounds, RealmGeometry } from "../territories";
import type { MapCanvasPoint } from "./map-canvas";
import type { MapMode } from "./map-style";
import type { RealmLookup } from "./use-territories";
import { choosePeriod, geometryBounds, normalizeRealmName, territoryCredit } from "../territories";
import { LazyMapCanvas, MapSlot } from "./map-slot";
import { realmInks } from "./map-style";
import {
  DetailBar,
  VisualPanel,
  formatYear,
  isRecord,
  readArray,
  readBoolean,
  readNumber,
  readText,
} from "./shared";
import { useRealms } from "./use-territories";
import { WorldGeography, computeMapViewport, projectLonLat } from "./world-svg";

interface Realm {
  readonly name: string;
  readonly year?: number;
  readonly note?: string;
  readonly highlight: boolean;
}

type RealmStatus = "loading" | "failed" | "unknown" | "absent" | "drawn";

interface DrawnRealm {
  readonly realm: Realm;
  readonly year?: number;
  readonly tone: number;
  readonly status: RealmStatus;
  readonly chosen?: ChosenPeriod;
}

interface InkStyle extends CSSProperties {
  readonly "--ink-light": string;
  readonly "--ink-dark": string;
}

const noPoints: readonly MapCanvasPoint[] = [];
const lastTone = 3;

function parseRealm(raw: unknown): Realm | null {
  if (!isRecord(raw)) {
    return null;
  }
  const name = readText(raw["name"]);
  if (!name) {
    return null;
  }
  return {
    name,
    year: readNumber(raw["year"]),
    note: readText(raw["note"]),
    highlight: readBoolean(raw["highlight"]),
  };
}

function realmTones(realms: readonly Realm[]): readonly number[] {
  const lead = Math.max(
    0,
    realms.findIndex((realm) => realm.highlight),
  );
  return realms.map((_, index) => {
    if (index === lead) {
      return 0;
    }
    return Math.min(lastTone, index < lead ? index + 1 : index);
  });
}

function drawRealm(
  realm: Realm,
  year: number | undefined,
  lookup: RealmLookup | undefined,
  tone: number,
): DrawnRealm {
  if (lookup === undefined) {
    return { realm, year, tone, status: "loading" };
  }
  if (lookup === "failed") {
    return { realm, year, tone, status: "failed" };
  }
  if (lookup === "missing") {
    return { realm, year, tone, status: "unknown" };
  }
  const chosen = year === undefined ? null : choosePeriod(lookup, year);
  return chosen
    ? { realm, year, tone, status: "drawn", chosen }
    : { realm, year, tone, status: "absent" };
}

function statusNote(drawn: DrawnRealm): string | undefined {
  if (drawn.status === "loading") {
    return "Looking up borders";
  }
  if (drawn.status === "failed") {
    return "Borders could not be loaded";
  }
  if (drawn.status === "unknown") {
    return "Not in the border atlas";
  }
  if (drawn.status === "absent" && drawn.year !== undefined) {
    return `No border on record near ${formatYear(drawn.year)}`;
  }
  if (drawn.status === "drawn" && drawn.chosen && !drawn.chosen.isExact) {
    return "Nearest border on record";
  }
  return undefined;
}

function detailNote(drawn: DrawnRealm): string | undefined {
  const parts = [statusNote(drawn), drawn.realm.note].filter((part) => part !== undefined);
  return parts.length > 0 ? parts.join(". ") : undefined;
}

function periodSpan(chosen: ChosenPeriod | undefined): string | undefined {
  if (!chosen) {
    return undefined;
  }
  return `${formatYear(chosen.period.from)}-${formatYear(chosen.period.to)}`;
}

function geometryPath(geometry: RealmGeometry): string {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons
    .flatMap((polygon) =>
      polygon.map((ring) =>
        ring
          .map(([lon = 0, lat = 0], index) => {
            const point = projectLonLat(lon, lat);
            return `${index === 0 ? "M" : "L"}${point.x},${point.y}`;
          })
          .join(" "),
      ),
    )
    .map((ring) => `${ring} Z`)
    .join(" ");
}

function inkFor(mode: MapMode, tone: number): string {
  return realmInks[mode][tone] ?? realmInks[mode][lastTone] ?? "currentColor";
}

function SvgRealmFallback({
  title,
  drawn,
  bounds,
  activeIndex,
  onPick,
}: {
  readonly title?: string;
  readonly drawn: readonly DrawnRealm[];
  readonly bounds?: GeoBounds;
  readonly activeIndex: number;
  readonly onPick: (index: number) => void;
}): ReactNode {
  const corners = bounds
    ? [projectLonLat(bounds[0][0], bounds[0][1]), projectLonLat(bounds[1][0], bounds[1][1])]
    : [];
  const viewport = computeMapViewport(corners);
  return (
    <div className="overflow-hidden rounded-3xl bg-accent p-3">
      <svg
        viewBox={viewport.viewBox}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={title ?? "Historical borders map"}
        fill="none"
        strokeLinejoin="round"
        className="w-full text-muted-foreground"
      >
        <WorldGeography scale={viewport.scale} />
        {drawn.map((entry, index) => {
          if (!entry.chosen) {
            return null;
          }
          const active = index === activeIndex;
          const ink: InkStyle = {
            "--ink-light": inkFor("light", entry.tone),
            "--ink-dark": inkFor("dark", entry.tone),
          };
          return (
            <path
              key={`${entry.realm.name}-${index}`}
              d={entry.chosen.shapes.map(geometryPath).join(" ")}
              style={ink}
              fillOpacity={active ? 0.42 : 0.22}
              strokeWidth={(active ? 1.6 : 0.9) * viewport.scale}
              onClick={() => onPick(index)}
              className="cursor-pointer fill-(--ink-light) stroke-(--ink-light) dark:fill-(--ink-dark) dark:stroke-(--ink-dark)"
            />
          );
        })}
      </svg>
    </div>
  );
}

/** Map shading the land each realm held in a year, from the Cliopatria atlas. */
export function TerritoryMapView({
  props,
}: {
  readonly props: Record<string, unknown>;
}): ReactNode {
  const title = readText(props["title"]);
  const year = readNumber(props["year"]);
  const realmsProp = props["realms"];
  const realms = useMemo(() => readArray(realmsProp, parseRealm), [realmsProp]);
  const lookups = useRealms(realms.map((realm) => realm.name));
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [mapUnavailable, setMapUnavailable] = useState(false);

  const drawn = useMemo(() => {
    const tones = realmTones(realms);
    return realms.map((realm, index) =>
      drawRealm(
        realm,
        realm.year ?? year,
        lookups.get(normalizeRealmName(realm.name)),
        tones[index] ?? lastTone,
      ),
    );
  }, [realms, year, lookups]);

  const defaultIndex = Math.max(
    0,
    realms.findIndex((realm) => realm.highlight),
  );
  const activeIndex =
    selectedIndex !== null && selectedIndex < realms.length ? selectedIndex : defaultIndex;
  const active = drawn[activeIndex];

  const areas = useMemo<FeatureCollection>(
    () => ({
      type: "FeatureCollection",
      features: drawn.flatMap((entry, index): Feature[] =>
        (entry.chosen?.shapes ?? []).map((geometry) => ({
          type: "Feature",
          properties: { index, tone: entry.tone, active: index === activeIndex },
          geometry,
        })),
      ),
    }),
    [drawn, activeIndex],
  );
  const bounds = useMemo(
    () => geometryBounds(drawn.flatMap((entry) => entry.chosen?.shapes ?? [])),
    [drawn],
  );

  const fallback = (
    <SvgRealmFallback
      title={title}
      drawn={drawn}
      bounds={bounds}
      activeIndex={activeIndex}
      onPick={setSelectedIndex}
    />
  );
  return (
    <VisualPanel
      title={title}
      action={
        year === undefined ? null : (
          <Badge variant="brand">
            <span className="tabular-nums">{formatYear(year)}</span>
          </Badge>
        )
      }
    >
      {mapUnavailable ? (
        fallback
      ) : (
        <MapSlot fallback={fallback}>
          <LazyMapCanvas
            ariaLabel={title ?? "Historical borders map"}
            points={noPoints}
            areas={areas}
            areaBounds={bounds}
            attribution={territoryCredit}
            onSelect={setSelectedIndex}
            onSelectArea={setSelectedIndex}
            onUnavailable={() => setMapUnavailable(true)}
          />
        </MapSlot>
      )}

      {active ? (
        <DetailBar
          eyebrow={active.year === undefined ? undefined : formatYear(active.year)}
          title={active.chosen?.period.name ?? active.realm.name}
          note={detailNote(active)}
          meta={periodSpan(active.chosen)}
        />
      ) : null}

      {drawn.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {drawn.map((entry, index) => {
            const isActive = index === activeIndex;
            const ink: InkStyle = {
              "--ink-light": inkFor("light", entry.tone),
              "--ink-dark": inkFor("dark", entry.tone),
            };
            return (
              <button
                key={`${entry.realm.name}-chip-${index}`}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  "inline-flex pressable items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  isActive
                    ? "bg-brand/12 text-brand-text inset-ring-1 inset-ring-brand/24"
                    : "bg-accent text-muted-foreground hover:text-foreground",
                  entry.status === "drawn" ? null : "opacity-70",
                )}
              >
                <span
                  aria-hidden
                  style={ink}
                  className={cn(
                    "size-2 shrink-0 rounded-full bg-(--ink-light) dark:bg-(--ink-dark)",
                    entry.status === "drawn" ? null : "opacity-40",
                  )}
                />
                <span>{entry.realm.name}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <p className="type-caption text-faint-foreground">
        Borders from{" "}
        <a
          href="https://github.com/Seshat-Global-History-Databank/cliopatria"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          Cliopatria
        </a>{" "}
        (Seshat, CC BY 4.0), simplified. Borders of the past are often uncertain.
      </p>
    </VisualPanel>
  );
}
