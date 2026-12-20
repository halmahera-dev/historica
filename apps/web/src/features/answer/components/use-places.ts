"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { z } from "zod";

import type { LatLon, ResolvedPlaces } from "../places";
import { isLookupTitle, maxPlacesPerLookup, titleSeparator } from "../places";
import { useAnswerStreaming } from "./streaming";

const typingPauseMs = 350;
const retryDelaysMs: readonly number[] = [2000, 8000];
const emptyPlaces: ResolvedPlaces = new Map();
const listeners = new Set<() => void>();
let knownPlaces: ResolvedPlaces = emptyPlaces;

const placesResponseSchema = z.object({
  places: z.record(z.string(), z.object({ lat: z.number(), lon: z.number() }).nullable()),
});

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function readKnownPlaces(): ResolvedPlaces {
  return knownPlaces;
}

function readServerPlaces(): ResolvedPlaces {
  return emptyPlaces;
}

function remember(found: ResolvedPlaces): void {
  knownPlaces = new Map([...knownPlaces, ...found]);
  for (const listener of listeners) {
    listener();
  }
}

async function fetchPlaces(
  titles: readonly string[],
  signal: AbortSignal,
): Promise<ResolvedPlaces | null> {
  try {
    const params = new URLSearchParams(titles.map((title) => ["q", title]));
    const response = await fetch(`/api/places?${params}`, { signal });
    if (!response.ok) {
      return null;
    }
    const parsed = placesResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      return null;
    }
    const { places } = parsed.data;
    return new Map(titles.map((title): [string, LatLon | null] => [title, places[title] ?? null]));
  } catch {
    return null;
  }
}

function missingTitles(
  queries: readonly (string | undefined)[],
  known: ResolvedPlaces,
  isStreaming: boolean,
): string {
  const settled = isStreaming ? queries.slice(0, -1) : queries;
  const titles = settled.filter(
    (query): query is string => !!query && isLookupTitle(query) && !known.has(query),
  );
  return [...new Set(titles)].toSorted().slice(0, maxPlacesPerLookup).join(titleSeparator);
}

/**
 * Looks up coordinates for the titles a map needs. While the answer streams it waits for a pause
 * and skips the last title, which may still be half written. Failed lookups are retried, never stored.
 */
export function usePlaces(queries: readonly (string | undefined)[]): ResolvedPlaces {
  const isStreaming = useAnswerStreaming();
  const pauseMs = isStreaming ? typingPauseMs : 0;
  const known = useSyncExternalStore(subscribe, readKnownPlaces, readServerPlaces);
  const missingKey = missingTitles(queries, known, isStreaming);

  useEffect(() => {
    if (!missingKey) {
      return undefined;
    }
    const missing = missingKey.split(titleSeparator);
    const controller = new AbortController();
    let timer = 0;
    const attempt = (failures: number): void => {
      void fetchPlaces(missing, controller.signal).then((found) => {
        if (controller.signal.aborted) {
          return;
        }
        if (found) {
          remember(found);
          return;
        }
        const delay = retryDelaysMs[failures];
        if (delay !== undefined) {
          timer = window.setTimeout(() => attempt(failures + 1), delay);
        }
      });
    };
    timer = window.setTimeout(() => attempt(0), pauseMs);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [missingKey, pauseMs]);

  return useMemo(
    () =>
      new Map(
        queries.flatMap((query): [string, LatLon | null][] =>
          query && known.has(query) ? [[query, known.get(query) ?? null]] : [],
        ),
      ),
    [queries, known],
  );
}
