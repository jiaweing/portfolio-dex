import { NextResponse } from "next/server";

// The /api/content routes answer with their data and when it was generated,
// cached at the edge for 30 minutes and served stale for up to a day.
export function cachedContentJson(body: Record<string, unknown>) {
  return NextResponse.json(
    { ...body, generatedAt: Date.now() },
    {
      headers: {
        "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
      },
    }
  );
}
