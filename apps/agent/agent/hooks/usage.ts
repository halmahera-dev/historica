import { deliveries } from "eve/events";
import { defineHook } from "eve/hooks";

import { countQuestion, recordSpend } from "@workspace/db/usage";
import { ownerId } from "../lib/caller";
import { dailyQuestionLimit, isOverDailyLimit } from "../lib/daily-limit";
import { isRepairTurn } from "../lib/repair";

const dailyLimit = dailyQuestionLimit(process.env["DAILY_QUESTION_LIMIT"]);

/**
 * Counts each signed-in question and stops it before the model runs once the account passes its
 * daily limit. Rewrites the repair hook asks for are not questions. Records every model answer's
 * tokens per account per day. A database error is logged and never blocks an answer.
 */
export default defineHook({
  events: {
    async "turn.started"(event, ctx) {
      const userId = ownerId(ctx.session.auth.initiator);
      if (userId === null) return;
      if (isRepairTurn(deliveries(ctx.view, { turnId: event.data.turnId }))) return;
      let askedToday: number;
      try {
        askedToday = await countQuestion(userId);
      } catch (error) {
        console.error("Could not count today's question.", error);
        return;
      }
      if (isOverDailyLimit(askedToday, dailyLimit)) {
        ctx.cancel(`Daily limit of ${dailyLimit} questions reached.`);
      }
    },
    async "usage.recorded"(event, ctx) {
      const userId = ownerId(ctx.session.auth.initiator);
      if (userId === null) return;
      try {
        await recordSpend(userId, event.data.usage);
      } catch (error) {
        console.error("Could not record token usage.", error);
      }
    },
  },
});
