import { deliveries } from "eve/events";
import { defineHook } from "eve/hooks";

import { answerTitle } from "../../../web/src/features/answer/program";
import { recordChat, titleChat } from "../../../web/src/features/chat/history";
import { replyText } from "../lib/reply-text";

function ownerId(
  caller: { readonly authenticator: string; readonly principalId: string } | null,
): string | null {
  return caller?.authenticator === "neon-auth" ? caller.principalId : null;
}

export default defineHook({
  events: {
    async "turn.started"(event, ctx) {
      const userId = ownerId(ctx.session.auth.initiator);
      if (userId === null) return;
      const question = deliveries(ctx.view, { turnId: event.data.turnId })
        .flatMap((entry) => entry.parts ?? [])
        .map((part) => (part.kind === "text" ? part.text : ""))
        .join("")
        .trim();
      await recordChat({ id: ctx.session.id, userId, question: question || "Attached files" });
    },
    async "turn.settled"(event, ctx) {
      const userId = ownerId(ctx.session.auth.initiator);
      if (userId === null || event.data.outcome !== "completed") return;
      const title = answerTitle(replyText(ctx.view, event.data.turnId));
      if (title !== null) await titleChat(userId, ctx.session.id, title);
    },
  },
});
