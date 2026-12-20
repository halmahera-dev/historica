import type { NextRequest } from "next/server";

import { readPlaceTitles, resolvePlaces } from "@/features/answer/place-lookup";

/** Looks up Wikidata coordinates for the English Wikipedia titles in the repeated q parameter. */
export async function GET(request: NextRequest): Promise<Response> {
  const titles = readPlaceTitles(request.nextUrl.searchParams.getAll("q"));
  if (!titles) {
    return Response.json({ places: {} }, { status: 400 });
  }

  const places = await resolvePlaces(titles);
  if (!places) {
    return Response.json({ places: {} }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }

  return Response.json(
    { places: Object.fromEntries(places) },
    {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    },
  );
}
