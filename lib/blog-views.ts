import { unstable_cache } from "next/cache";
import { viewsBySlug } from "@/lib/blog-view-paths";
import { getBlogPosts } from "@/lib/content";
import { creds, query } from "@/lib/plausible";

/* All-time pageviews of every blog post, from the same Plausible as
   lib/plausible. Server only, so the keys never reach the browser. One query
   reads every /blog/ page at once instead of one query per post. */

const REVALIDATE_SECONDS = 900;
// Plausible's largest page; the blog has far fewer paths than this
const PAGE_LIMIT = 10_000;

async function readViews() {
  const c = creds();
  if (!c) {
    throw new Error("No Plausible credentials");
  }
  const [rows, posts] = await Promise.all([
    query(c, {
      metrics: ["pageviews"],
      date_range: "all",
      dimensions: ["event:page"],
      filters: [["contains", "event:page", ["/blog/"]]],
      pagination: { limit: PAGE_LIMIT, offset: 0 },
    }),
    getBlogPosts(),
  ]);
  return viewsBySlug(
    rows.map((row) => ({
      path: row.dimensions[0] ?? "",
      pageviews: row.metrics[0] ?? 0,
    })),
    posts.map((post) => post.slug)
  );
}

// A failed read throws inside the cache, so it is not kept: the next request
// asks again instead of holding nothing for 15 minutes.
const cachedViews = unstable_cache(
  readViews,
  ["plausible-blog-views", "all-time"],
  { revalidate: REVALIDATE_SECONDS, tags: ["plausible"] }
);

/** Views per post slug, or null when Plausible cannot be read, so the site
    shows no count rather than a made up one */
export async function getBlogViews(): Promise<Record<string, number> | null> {
  if (!creds()) {
    return null;
  }
  try {
    return await cachedViews();
  } catch {
    return null;
  }
}
