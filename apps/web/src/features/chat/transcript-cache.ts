import type { SessionStreamEvent } from "eve/client";

import { Client } from "eve/client";

type Transcript = readonly SessionStreamEvent[];

const giveUpMs = 5000;
const transcripts = new Map<string, Transcript>();
const reading = new Set<string>();

function keyOf(accountId: string, chatId: string): string {
  return `${accountId}/${chatId}`;
}

/** A chat's messages as this person last saw them in this tab. They may be missing the newest ones. */
export function recallTranscript(accountId: string, chatId: string): Transcript | undefined {
  return transcripts.get(keyOf(accountId, chatId));
}

/** Keeps a chat's messages for this person, so it opens at once the next time. */
export function rememberTranscript(accountId: string, chatId: string, events: Transcript): void {
  transcripts.set(keyOf(accountId, chatId), events);
}

/** Reads a chat that is about to be opened. If this fails, the chat reads its own messages. */
export async function prepareTranscript(accountId: string, chatId: string): Promise<void> {
  const key = keyOf(accountId, chatId);
  if (transcripts.has(key) || reading.has(key)) return;
  reading.add(key);
  try {
    const session = new Client({ baseUrl: "" }).sessions.attach(chatId);
    const { events } = await session.snapshot({ signal: AbortSignal.timeout(giveUpMs) });
    if (!transcripts.has(key)) transcripts.set(key, events);
  } catch (error) {
    console.warn("Couldn't read the chat ahead of time.", error);
  } finally {
    reading.delete(key);
  }
}
