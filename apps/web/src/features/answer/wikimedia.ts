import type { z } from "zod";

const userAgent = "HistoricaHistoryApp/1.0 (https://burnthechat.com)";
const timeoutMs = 5000;

/**
 * Fetches a Wikimedia JSON endpoint and returns it parsed by schema, or null on any failure. The
 * raw response is never cached: Next would keep an HTTP 200 with a broken body (a Wikidata query
 * that times out mid-stream) for as long as a good one. The routes cache their own answers instead.
 */
export async function fetchWikimediaJson<TSchema extends z.ZodType>(
  url: string,
  schema: TSchema,
): Promise<z.infer<TSchema> | null> {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": userAgent },
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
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
