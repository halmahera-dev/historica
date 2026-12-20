import { defineState } from "eve/context";
import { deliveries } from "eve/events";
import { defineHook } from "eve/hooks";

import { validateOpenUI } from "@workspace/answer/program";
import { isRepairTurn, nextRepairStep, repairHookName } from "../lib/repair";
import { replyText } from "../lib/reply-text";

const repairAttempts = defineState("saga.openui-repair-attempts", () => 0);

function buildRepairInstruction(errors: readonly string[]): string {
  const details = errors.map((error) => `- ${error}`).join("\n");
  return [
    "Your previous reply did not pass Historica's OpenUI validation:",
    details,
    "",
    "Reply again in raw OpenUI Lang only.",
    "Put root = Spread(title, mode, opening, middle, closing, era?, witness?, followUps?) on the very first line, give every non-plain Beat one distinct visual (no duplicates) plus a 1 to 2 sentence caption (>3 words each, <=45 words), define every referenced block, pass positional arguments only, and output no markdown fences or prose.",
  ].join("\n");
}

export default defineHook({
  events: {
    "turn.started"(event, ctx) {
      if (!isRepairTurn(deliveries(ctx.view, { turnId: event.data.turnId }))) {
        repairAttempts.update(() => 0);
      }
    },
    "turn.settled"(event, ctx) {
      if (event.data.outcome !== "completed") {
        return;
      }
      const validation = validateOpenUI(replyText(ctx.view, event.data.turnId));
      const step = nextRepairStep(validation, repairAttempts.get());
      const status = step === "repair" ? "repairing" : step;
      ctx.emitData(
        repairHookName,
        { status, turnId: event.data.turnId },
        { id: "current", scope: "session" },
      );
      if (step === "ok") {
        repairAttempts.update(() => 0);
        return;
      }
      if (step === "repair") {
        repairAttempts.update((count) => count + 1);
        ctx.continue(buildRepairInstruction(validation.errors));
      }
    },
  },
});
