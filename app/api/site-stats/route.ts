import { NextResponse } from "next/server";
import { getSiteStats } from "@/lib/plausible";

/* The site's visitor numbers for the stats chip in the header. The header is
   on every page, most of them built once and never again, so the chip asks
   for its numbers here instead of having them built into each page. The
   keys stay on the server; only the numbers go out. */

// Asked for at run time, when the server holds the keys. getSiteStats keeps
// a live read for an hour, so this does not ask Plausible on every call.
export const dynamic = "force-dynamic";

export async function GET() {
  const stats = await getSiteStats();
  return NextResponse.json(stats, {
    headers: {
      "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
    },
  });
}
