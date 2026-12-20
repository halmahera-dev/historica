/** Questions one account may ask per day (UTC) when `DAILY_QUESTION_LIMIT` is unset. */
export const defaultDailyQuestions = 50;

const wholeNumberPattern = /^\d+$/;

/** The daily limit from `DAILY_QUESTION_LIMIT`, or the default when it is missing or unusable. */
export function dailyQuestionLimit(raw: string | undefined): number {
  const value = raw?.trim() ?? "";
  if (!wholeNumberPattern.test(value)) return defaultDailyQuestions;
  const limit = Number(value);
  return limit > 0 ? limit : defaultDailyQuestions;
}

/** Whether the question just counted goes past the limit. */
export function isOverDailyLimit(askedToday: number, limit: number): boolean {
  return askedToday > limit;
}
