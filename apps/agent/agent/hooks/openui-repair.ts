import { defineState } from "eve/context";
import { deliveries } from "eve/events";
import { defineHook } from "eve/hooks";

import { validateOpenUI } from "../../../web/src/features/answer/program";
import { replyText } from "../lib/reply-text";

const maxRepairAttempts = 2;
const repairAttempts = defineState("saga.openui-repair-attempts", () => 0);

function isHookRepairTurn(turnDeliveries: ReturnType<typeof deliveries>): boolean {
  return turnDeliveries.some(
    (entry) =>
      entry.source !== undefined && "hook" in entry.source && entry.source.hook === "openui-repair",
  );
}

function buildRepairInstruction(errors: readonly string[]): string {
  const details = errors.map((error) => `- ${error}`).join("\n");
  return [
    "Your previous reply did not pass Historica's OpenUI validation:",
    details,
    "",
    "Reply again in raw OpenUI Lang only.",
    "Put root = Spread(title, mode, opening, middle, closing, era?, witness?) on the very first line, keep opening, middle, and closing as Beat statements (only opening in plain mode) of 2 to 4 plain-punctuation sentences (>3 words each), define every referenced block, pass positional arguments only, and do not wrap output in markdown code fences or prose.",
  ].join("\n");
}

export default defineHook({
  events: {
    "turn.started"(event, ctx) {
      if (!isHookRepairTurn(deliveries(ctx.view, { turnId: event.data.turnId }))) {
        repairAttempts.update(() => 0);
      }
    },
    "turn.settled"(event, ctx) {
      if (event.data.outcome !== "completed") {
        return;
      }
      const validation = validateOpenUI(replyText(ctx.view, event.data.turnId));
      if (validation.valid) {
        repairAttempts.update(() => 0);
        ctx.emitData(
          "openui-repair",
          { status: "ok", turnId: event.data.turnId },
          { id: "current", scope: "session" },
        );
        return;
      }

      if (repairAttempts.get() >= maxRepairAttempts) {
        ctx.emitData(
          "openui-repair",
          { status: "exhausted", turnId: event.data.turnId },
          { id: "current", scope: "session" },
        );
        return;
      }

      repairAttempts.update((count) => count + 1);
      ctx.emitData(
        "openui-repair",
        { status: "repairing", turnId: event.data.turnId },
        { id: "current", scope: "session" },
      );
      ctx.continue(buildRepairInstruction(validation.errors));
    },
  },
});
