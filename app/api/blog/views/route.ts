import { NextResponse } from "next/server";
import { getBlogViews } from "@/lib/blog-views";

/* View counts of every blog post, for the post page and the blog list. The
   pages are built once, so the counts are asked for here at run time. The
   keys stay on the server; only the numbers go out. */

// getBlogViews keeps a live read for 15 minutes, so this does not ask
// Plausible on every call.
export const dynamic = "force-dynamic";

export async function GET() {
  const views = await getBlogViews();
  if (!views) {
    return NextResponse.json(
      { error: "View counts are not available" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
  return NextResponse.json(
    { views },
    {
      headers: {
        "Cache-Control": "public, max-age=300, stale-while-revalidate=900",
      },
    }
  );
}
