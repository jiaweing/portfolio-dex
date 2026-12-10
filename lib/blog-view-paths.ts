import { decodeSlug } from "@/lib/content-values";

/* Turning Plausible's page paths into view counts per blog post. Kept apart
   from lib/blog-views, which is server only, so it can be tested alone. */

const BLOG_PREFIX = "/blog/";
const TRAILING_SLASHES = /\/+$/;

/** "/blog/my-post", "/blog/my-post/" or "/blog/%24200-billion" as the post
    slug; null for any path that is not a single post */
export function postSlugFromPath(path: string): string | null {
  if (!path.startsWith(BLOG_PREFIX)) {
    return null;
  }
  const slug = decodeSlug(
    path.slice(BLOG_PREFIX.length).replace(TRAILING_SLASHES, "")
  );
  return slug && !slug.includes("/") ? slug : null;
}

export interface PageViews {
  path: string;
  pageviews: number;
}

/** Pageviews per post, summed over every path that leads to it. Only real
    posts count: anyone can send made up paths to Plausible. Posts without a
    single view are left out, so the site shows no count for them. */
export function viewsBySlug(
  pages: PageViews[],
  slugs: Iterable<string>
): Record<string, number> {
  const known = new Set(slugs);
  const views: Record<string, number> = {};
  for (const { path, pageviews } of pages) {
    const slug = postSlugFromPath(path);
    if (slug && known.has(slug) && pageviews > 0) {
      views[slug] = (views[slug] ?? 0) + pageviews;
    }
  }
  return views;
}
