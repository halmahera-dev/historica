"use client";

import type { z } from "zod";

import { useEffect, useSyncExternalStore } from "react";

import type { RealmFile, RealmIndex } from "../territories";
import {
  normalizeRealmName,
  realmFileSchema,
  realmIndexSchema,
  territoriesPath,
} from "../territories";

/**
 * A realm's borders once looked up: its file, "missing" when the atlas has no realm by that name,
 * or "failed" when the atlas could not be reached. A failed lookup is tried again on the next page load.
 */
export type RealmLookup = RealmFile | "missing" | "failed";

const noRealms: ReadonlyMap<string, RealmLookup> = new Map();
const settleMs = 400;
const keySeparator = "\n";
let knownRealms: ReadonlyMap<string, RealmLookup> = noRealms;
let indexRequest: Promise<RealmIndex | null> | null = null;
const pending = new Set<string>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readKnownRealms(): ReadonlyMap<string, RealmLookup> {
  return knownRealms;
}

function readServerRealms(): ReadonlyMap<string, RealmLookup> {
  return noRealms;
}

function remember(key: string, lookup: RealmLookup): void {
  knownRealms = new Map([...knownRealms, [key, lookup]]);
  for (const listener of listeners) {
    listener();
  }
}

async function fetchParsed<TSchema extends z.ZodType>(
  url: string,
  schema: TSchema,
): Promise<z.infer<TSchema> | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }
    const parsed = schema.safeParse(await response.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function loadIndex(): Promise<RealmIndex | null> {
  indexRequest ??= fetchParsed(`${territoriesPath}/index.json`, realmIndexSchema).then((index) => {
    if (!index) {
      indexRequest = null;
    }
    return index;
  });
  return indexRequest;
}

async function loadRealm(key: string): Promise<void> {
  if (pending.has(key)) {
    return;
  }
  pending.add(key);
  try {
    const index = await loadIndex();
    if (!index) {
      remember(key, "failed");
      return;
    }
    const slug = index.realms[key];
    if (!slug) {
      remember(key, "missing");
      return;
    }
    const file = await fetchParsed(`${territoriesPath}/${slug}.json`, realmFileSchema);
    remember(key, file ?? "failed");
  } finally {
    pending.delete(key);
  }
}

/**
 * Looks realms up in the built Cliopatria atlas by name or Wikipedia title.
 * The result is keyed by `normalizeRealmName`, and a name still loading is absent.
 * Names wait for a short pause first, so a name still streaming in is not looked up letter by letter.
 */
export function useRealms(names: readonly string[]): ReadonlyMap<string, RealmLookup> {
  const known = useSyncExternalStore(subscribe, readKnownRealms, readServerRealms);
  const missingKey = [
    ...new Set(
      names.map((name) => normalizeRealmName(name)).filter((key) => key !== "" && !known.has(key)),
    ),
  ]
    .toSorted()
    .join(keySeparator);

  useEffect(() => {
    if (missingKey === "") {
      return undefined;
    }
    const timer = setTimeout(() => {
      for (const key of missingKey.split(keySeparator)) {
        void loadRealm(key);
      }
    }, settleMs);
    return () => clearTimeout(timer);
  }, [missingKey]);

  return known;
}
