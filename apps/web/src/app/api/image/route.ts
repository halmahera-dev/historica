import type { NextRequest } from "next/server";

import { resolveHistoricalImage } from "@/features/answer/image-lookup";

/** Looks up a verified Wikimedia image for a historical query string. */
export async function GET(request: NextRequest): Promise<Response> {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (query.length < 2 || query.length > 160) {
    return Response.json({ image: null }, { status: 400 });
  }

  const image = await resolveHistoricalImage(query);
  if (!image) {
    return Response.json(
      { image: null },
      {
        status: 404,
        headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" },
      },
    );
  }

  return Response.json(
    { image },
    {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    },
  );
}
