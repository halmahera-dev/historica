import type { OpenUIValidation } from "@workspace/answer/program";
import type { deliveries } from "eve/events";

/** How many times the agent is asked to rewrite one reply. */
export const maxRepairAttempts = 2;

/** The hook that asks for a rewrite. Its turns belong to the question before them. */
export const repairHookName = "openui-repair";

export type RepairStep = "ok" | "repair" | "exhausted";

/**
 * What to do with a finished reply. A reply that can be drawn is kept even when its writing breaks a
 * rule: the browser tidies its punctuation, and asking again would re-send the whole chat.
 */
export function nextRepairStep(
  validation: Pick<OpenUIValidation, "drawable">,
  attempts: number,
): RepairStep {
  if (validation.drawable) return "ok";
  return attempts >= maxRepairAttempts ? "exhausted" : "repair";
}

/** Whether a turn was started by the repair hook rather than by the person. */
export function isRepairTurn(turnDeliveries: ReturnType<typeof deliveries>): boolean {
  return turnDeliveries.some(
    (entry) =>
      entry.source !== undefined && "hook" in entry.source && entry.source.hook === repairHookName,
  );
}
