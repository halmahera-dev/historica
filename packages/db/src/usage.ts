import { database } from "./database";

const utcToday = "(now() at time zone 'utc')::date";

/**
 * Tokens one model answer spent, as eve's `usage.recorded` reports them. `inputTokens` includes
 * `cacheReadTokens`, which a provider may leave out.
 */
export interface TokenSpend {
  readonly inputTokens: number;
  readonly cacheReadTokens?: number;
  readonly outputTokens: number;
}

/** Counts one question for today (UTC) and returns how many this person has asked today. */
export async function countQuestion(userId: string): Promise<number> {
  const { rows } = await database.query<{ readonly questions: number }>(
    `insert into usage_day (user_id, day, questions) values ($1, ${utcToday}, 1)
     on conflict (user_id, day) do update set questions = usage_day.questions + 1
     returning questions`,
    [userId],
  );
  return rows[0]?.questions ?? 0;
}

/** Adds one model answer's tokens to today's total for this person. */
export async function recordSpend(userId: string, spend: TokenSpend): Promise<void> {
  await database.query(
    `insert into usage_day (user_id, day, input_tokens, cached_tokens, output_tokens)
     values ($1, ${utcToday}, $2, $3, $4)
     on conflict (user_id, day) do update set
       input_tokens = usage_day.input_tokens + excluded.input_tokens,
       cached_tokens = usage_day.cached_tokens + excluded.cached_tokens,
       output_tokens = usage_day.output_tokens + excluded.output_tokens`,
    [userId, spend.inputTokens, spend.cacheReadTokens ?? 0, spend.outputTokens],
  );
}
