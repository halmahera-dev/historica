import { useSyncExternalStore } from "react";

const key = "historica:draft";

const subscribe = (): (() => void) => () => {};

/** Holds a question across the trip to Google and back. */
export function keepDraft(text: string): void {
  sessionStorage.setItem(key, text);
}

/** Forgets the held question. */
export function dropDraft(): void {
  sessionStorage.removeItem(key);
}

/** The held question, or an empty string. */
export function useKeptDraft(): string {
  return useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(key) ?? "",
    () => "",
  );
}
