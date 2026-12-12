import { type NextRequest, NextResponse } from "next/server";
import { getAllSitesStats } from "@/lib/all-sites";
import { select } from "@/lib/all-sites/aggregate";
import { StatsBusyError } from "@/lib/all-sites/keep";
import { isPreset, parseRange } from "@/lib/all-sites/range";
import { clientIp } from "@/lib/client-ip";

/* Numbers for the all-sites stats view on /analytics. ?range= is a preset
   (7d, 28d, 90d, 6mo, 12mo) or "YYYY-MM-DD..YYYY-MM-DD" within the last 486
   days; ?site= picks one site's trend and search lists. The keys stay on the
   server, and lib/all-sites keeps reads and caps how often it asks the
   sources, so a visitor cannot make it ask on every call. */

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const value = params.get("range");
  const range = parseRange(value);
  if (!range) {
    return NextResponse.json({ error: "Unknown range" }, { status: 400 });
  }
  try {
    const full = await getAllSitesStats(range, {
      preset: isPreset(value),
      visitor: clientIp(request.headers),
    });
    return NextResponse.json(select(full, params.get("site")), {
      headers: {
        "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
      },
    });
  } catch (error) {
    if (error instanceof StatsBusyError) {
      return NextResponse.json(
        { error: "Too many new ranges asked for this hour" },
        { status: 429, headers: { "Retry-After": "600" } }
      );
    }
    return NextResponse.json({ error: "Stats unavailable" }, { status: 502 });
  }
}
