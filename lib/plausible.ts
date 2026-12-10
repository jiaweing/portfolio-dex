import { unstable_cache } from "next/cache";
import { getBlogPosts } from "@/lib/content";
import { MONTH_NAMES } from "@/lib/format";

/* Visitor numbers for jiaweing.com, from the self-hosted Plausible at
   data.amajor.ai. Server only: nothing here may be imported by a client
   component, so the keys never reach the browser.

   The dashboard sits behind Cloudflare Access, so by default the site shows
   the saved numbers below (read off the dashboard on 1 Dec 2026). It reads
   live numbers only when all three of these are set on the server:
   - PLAUSIBLE_API_KEY: a Plausible key with the Stats API scope
   - CF_ACCESS_CLIENT_ID and CF_ACCESS_CLIENT_SECRET: a Cloudflare Access
     service token allowed through the Access app in front of data.amajor.ai
   PLAUSIBLE_API_URL and PLAUSIBLE_SITE_ID can point it somewhere else.
   A live read is kept for an hour. Any failure falls back to the saved
   numbers, so the page never shows a gap. */

export interface SiteStats {
  /** "last 12 months, as of 1 Dec 2026" */
  label: string;
  /** The day the numbers were read, "1 Dec 2026" */
  asOf: string;
  live: boolean;
  visitors: number;
  visits: number;
  pageviews: number;
  /** Average visit, in seconds */
  visitSeconds: number;
  /** The busiest month, "July 2026" */
  peak: { month: string; visitors: number };
  /** Visitors sent by Google search */
  google: number;
  topPost: { path: string; title?: string; visitors: number };
  /** Pageviews of the home page and of blog posts: what the sponsor tiers
      that show there can expect. 0 when not known. */
  pagePageviews: { home: number; blog: number };
  /** The last 30 days up to today */
  last30: { visitors: number; pageviews: number };
}

export const SAVED_SITE_STATS: SiteStats = {
  label: "last 12 months, as of 1 Dec 2026",
  asOf: "1 Dec 2026",
  live: false,
  visitors: 24_300,
  visits: 25_000,
  pageviews: 32_000,
  visitSeconds: 31,
  peak: { month: "July 2026", visitors: 9000 },
  google: 8900,
  topPost: {
    path: "/blog/hermes-agent-openclaw-killer",
    title: "Hermes Agent: OpenClaw Killer?",
    visitors: 1900,
  },
  pagePageviews: { home: 4321, blog: 20_739 },
  last30: { visitors: 3888, pageviews: 4167 },
};

const TRAILING_SLASHES = /\/+$/;
const BASE = (
  process.env.PLAUSIBLE_API_URL || "https://data.amajor.ai"
).replace(TRAILING_SLASHES, "");
const SITE_ID = process.env.PLAUSIBLE_SITE_ID || "jiaweing.com";
const RANGE = "last-12-months";
const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 8000;

export interface Row {
  metrics: number[];
  dimensions: string[];
}

export interface Creds {
  key: string;
  id: string;
  secret: string;
}

/** Shared with lib/blog-views, which reads the same Plausible */
export function creds(): Creds | null {
  const key = process.env.PLAUSIBLE_API_KEY;
  const id = process.env.CF_ACCESS_CLIENT_ID;
  const secret = process.env.CF_ACCESS_CLIENT_SECRET;
  return key && id && secret ? { key, id, secret } : null;
}

/** One Stats API v2 query. Redirects are not followed: a redirect here is
    the Access login page, not data. The date range is the last 12 months
    unless the body sets its own. */
export async function query(c: Creds, body: object): Promise<Row[]> {
  const res = await fetch(`${BASE}/api/v2/query`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${c.key}`,
      "CF-Access-Client-Id": c.id,
      "CF-Access-Client-Secret": c.secret,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ site_id: SITE_ID, date_range: lastYear(), ...body }),
    redirect: "manual",
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const type = res.headers.get("content-type") ?? "";
  if (!(res.ok && type.includes("json"))) {
    throw new Error(`Plausible answered ${res.status} (${type || "no type"})`);
  }
  const data = (await res.json()) as { results?: Row[] };
  if (!Array.isArray(data.results)) {
    throw new Error("Plausible sent no results");
  }
  return data.results;
}

const num = (v: unknown) => (typeof v === "number" && v >= 0 ? v : 0);
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** The last 12 months up to today, as Plausible dates. Plausible's own
    "12mo" can mean the calendar year, so the range is spelled out. */
function lastYear(): [string, string] {
  const to = new Date();
  const from = new Date(to);
  from.setUTCFullYear(from.getUTCFullYear() - 1);
  from.setUTCDate(from.getUTCDate() + 1);
  return [iso(from), iso(to)];
}

/** The last 30 days, today included */
function last30Days(): [string, string] {
  const to = new Date();
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - 29);
  return [iso(from), iso(to)];
}

const BLOG_PATH = /^\/blog\/[a-z0-9-]+$/;

/** The most read post, only when it is a real post on this site. Anyone can
    send fake pageviews to Plausible, so a made up path (such as
    "//evil.com/blog/x") must never become a link. */
async function realPost(path: string) {
  if (!BLOG_PATH.test(path)) {
    return null;
  }
  const slug = path.slice("/blog/".length);
  const posts = await getBlogPosts();
  return posts.find((p) => p.slug === slug) ?? null;
}

/** "2026-07-01" as "July 2026" */
function monthLabel(date: string) {
  const [y, m] = date.split("-").map(Number);
  return MONTH_NAMES[m - 1] ? `${MONTH_NAMES[m - 1]} ${y}` : date;
}

function today() {
  return new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Singapore",
  });
}

async function readLive(c: Creds): Promise<SiteStats> {
  const top = (dimension: string, filters?: unknown[]) =>
    query(c, {
      metrics: ["visitors"],
      dimensions: [dimension],
      ...(filters ? { filters } : {}),
      order_by: [["visitors", "desc"]],
      pagination: { limit: 1, offset: 0 },
    });
  const pageviewsWhere = (filter: unknown[]) =>
    query(c, { metrics: ["pageviews"], filters: [filter] });
  const [totals, recent, months, sources, posts, home, blog] =
    await Promise.all([
      query(c, {
        metrics: ["visitors", "visits", "pageviews", "visit_duration"],
      }),
      query(c, {
        metrics: ["visitors", "pageviews"],
        date_range: last30Days(),
      }),
      top("time:month"),
      query(c, {
        metrics: ["visitors"],
        dimensions: ["visit:source"],
        filters: [["is", "visit:source", ["Google"]]],
      }),
      top("event:page", [["contains", "event:page", ["/blog/"]]]),
      pageviewsWhere(["is", "event:page", ["/"]]),
      pageviewsWhere(["contains", "event:page", ["/blog/"]]),
    ]);
  const [visitors, visits, pageviews, duration] = totals[0]?.metrics ?? [];
  if (num(visitors) <= 0) {
    throw new Error("Plausible sent no visitors");
  }
  const month = months[0];
  const post = posts[0];
  const real = await realPost(post?.dimensions[0] ?? "");
  const topPost = real
    ? {
        path: `/blog/${real.slug}`,
        title: real.title,
        visitors: num(post?.metrics[0]),
      }
    : SAVED_SITE_STATS.topPost;
  const asOf = today();
  return {
    label: `last 12 months, as of ${asOf}`,
    asOf,
    live: true,
    visitors: num(visitors),
    visits: num(visits),
    pageviews: num(pageviews),
    visitSeconds: Math.round(num(duration)),
    peak: {
      month: month ? monthLabel(month.dimensions[0] ?? "") : "",
      visitors: num(month?.metrics[0]),
    },
    google: num(sources[0]?.metrics[0]),
    topPost,
    pagePageviews: {
      home: num(home[0]?.metrics[0]),
      blog: num(blog[0]?.metrics[0]),
    },
    last30: {
      visitors: num(recent[0]?.metrics[0]),
      pageviews: num(recent[0]?.metrics[1]),
    },
  };
}

// A failed read throws inside the cache, so it is not kept: the next render
// asks again instead of holding the fallback for an hour.
const cachedLive = unstable_cache(
  () => {
    const c = creds();
    if (!c) {
      throw new Error("No Plausible credentials");
    }
    return readLive(c);
  },
  ["plausible-site-stats", SITE_ID, RANGE, "with-30-days"],
  { revalidate: REVALIDATE_SECONDS, tags: ["plausible"] }
);

/** The site's visitor numbers: live when the server holds the keys and
    Plausible answers, otherwise the saved numbers */
export async function getSiteStats(): Promise<SiteStats> {
  if (!creds()) {
    return SAVED_SITE_STATS;
  }
  try {
    return await cachedLive();
  } catch {
    return SAVED_SITE_STATS;
  }
}
