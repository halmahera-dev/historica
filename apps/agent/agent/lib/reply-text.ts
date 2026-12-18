import type { SessionView } from "eve/events";

import { reply } from "eve/events";

/** The text the agent replied with in one turn. */
export function replyText(view: SessionView, turnId: string): string {
  return reply(view, turnId)
    .map((part) => (part.kind === "text" && typeof part.value === "string" ? part.value : ""))
    .join("");
}
