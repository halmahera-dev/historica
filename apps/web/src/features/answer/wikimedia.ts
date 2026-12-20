import type { z } from "zod";

const userAgent = "HistoricaHistoryApp/1.0 (https://burnthechat.com)";
const timeoutMs = 5000;
const revalidateSeconds = 86400;

/** Fetches a Wikimedia JSON endpoint and returns it parsed by schema, or null on any failure. */
export async function fetchWikimediaJson<TSchema extends z.ZodType>(
  url: string,
  schema: TSchema,
): Promise<z.infer<TSchema> | null> {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": userAgent },
      signal: AbortSignal.timeout(timeoutMs),
      next: { revalidate: revalidateSeconds },
    });
    if (!response.ok) {
      return null;
    }
    const parsed = schema.safeParse(await response.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
