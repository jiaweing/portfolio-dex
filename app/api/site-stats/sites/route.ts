import { type NextRequest, NextResponse } from "next/server";
import { getAllSitesStats } from "@/lib/all-sites";
import { select } from "@/lib/all-sites/aggregate";
import { parseRange } from "@/lib/all-sites/range";

/* Numbers for the all-sites stats view on /analytics. ?range= is a preset
   (7d, 28d, 90d, 6mo, 12mo) or "YYYY-MM-DD..YYYY-MM-DD"; ?site= picks one
   site's trend and search lists. The keys stay on the server and the reads
   are kept for an hour (lib/all-sites), so this never asks the sources on
   every call. */

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const range = parseRange(params.get("range"));
  if (!range) {
    return NextResponse.json({ error: "Unknown range" }, { status: 400 });
  }
  try {
    const full = await getAllSitesStats(range);
    return NextResponse.json(select(full, params.get("site")), {
      headers: {
        "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "Stats unavailable" }, { status: 502 });
  }
}
