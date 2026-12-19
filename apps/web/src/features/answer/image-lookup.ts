import { z } from "zod";

const allowedHosts = new Set(["upload.wikimedia.org", "thumb.wikimedia.org"]);
const rasterExtensionPattern = /\.(?:jpe?g|png|webp)$/i;
const skipTitlePattern =
  /(?:^|[\s_-])(?:flag|coat[\s_-]of[\s_-]arms|emblem|seal|logo|icon|map|locator|diagram|chart|signature)(?:$|[\s_.-])/i;

const userAgent = "HistoricaHistoryApp/1.0 (https://burnthechat.com)";

/** Verified Wikimedia image resolved for a historical query. */
export interface ResolvedImage {
  readonly title: string;
  readonly url: string;
  readonly width: number;
  readonly height: number;
  readonly pageUrl: string;
}

const wikiQuerySchema = z.object({
  query: z
    .object({
      pages: z
        .record(
          z.string(),
          z.object({
            title: z.string().optional(),
            pageimage: z.string().optional(),
            missing: z.union([z.boolean(), z.string()]).optional(),
            thumbnail: z
              .object({
                source: z.string().optional(),
                width: z.number().optional(),
                height: z.number().optional(),
              })
              .optional(),
          }),
        )
        .optional(),
    })
    .optional(),
});

const wikiSearchSchema = z.object({
  pages: z
    .array(
      z.object({
        title: z.string().optional(),
      }),
    )
    .optional(),
});

type WikiQueryResponse = z.infer<typeof wikiQuerySchema>;

/** Validates that a candidate image URL is an HTTPS Wikimedia raster asset. */
export function isUsableImageUrl(url: string | undefined, pageImage?: string): boolean {
  if (!url) {
    return false;
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:" || !allowedHosts.has(parsed.hostname)) {
    return false;
  }
  if (!rasterExtensionPattern.test(parsed.pathname)) {
    return false;
  }
  if (pageImage && skipTitlePattern.test(pageImage)) {
    return false;
  }
  return true;
}

/** Builds a Wikipedia article URL from an article title. */
export function wikiPageUrl(title: string): string {
  return `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(" ", "_"))}`;
}

function pickPageImage(data: WikiQueryResponse): ResolvedImage | null {
  const pages = data.query?.pages;
  if (!pages) {
    return null;
  }
  for (const page of Object.values(pages)) {
    if (page.missing || !page.title) {
      continue;
    }
    const source = page.thumbnail?.source;
    const width = page.thumbnail?.width ?? 0;
    const height = page.thumbnail?.height ?? 0;
    if (!source || width < 180 || height < 120) {
      continue;
    }
    if (!isUsableImageUrl(source, page.pageimage)) {
      continue;
    }
    return {
      title: page.title,
      url: source,
      width,
      height,
      pageUrl: wikiPageUrl(page.title),
    };
  }
  return null;
}

async function fetchParsed<TSchema extends z.ZodType>(
  url: string,
  schema: TSchema,
): Promise<z.infer<TSchema> | null> {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": userAgent },
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 86400 },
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

async function fetchByTitle(title: string): Promise<ResolvedImage | null> {
  const encoded = encodeURIComponent(title.trim());
  const url = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&titles=${encoded}&prop=pageimages&piprop=thumbnail|name&pithumbsize=960&format=json`;
  const data = await fetchParsed(url, wikiQuerySchema);
  return data ? pickPageImage(data) : null;
}

/** Resolves a historical topic query to a verified Wikimedia image via Wikipedia. */
export async function resolveHistoricalImage(rawQuery: string): Promise<ResolvedImage | null> {
  const query = rawQuery.trim();
  if (query.length < 2 || query.length > 160) {
    return null;
  }

  const direct = await fetchByTitle(query);
  if (direct) {
    return direct;
  }

  const searchUrl = `https://en.wikipedia.org/w/rest.php/v1/search/page?q=${encodeURIComponent(query)}&limit=5`;
  const search = await fetchParsed(searchUrl, wikiSearchSchema);
  const candidates = (search?.pages ?? [])
    .map((page) => page.title)
    .filter((title): title is string => typeof title === "string" && title.trim().length > 0);

  for (const title of candidates) {
    const found = await fetchByTitle(title);
    if (found) {
      return found;
    }
  }

  return null;
}
