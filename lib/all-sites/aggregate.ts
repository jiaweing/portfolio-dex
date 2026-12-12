import type { CloudflareRead } from "./cloudflare";
import type { GscRead } from "./gsc";
import { isShown } from "./owned";
import type { SiteSeries } from "./pool";
import { type DayRange, eachDay } from "./range";
import type {
  AllSitesStats,
  DayPoint,
  PlausibleNumbers,
  SiteRow,
  SourceId,
  TopRow,
} from "./types";

/* Puts the three sources into one view. Each source's numbers stay in their
   own field: nothing here adds a Plausible visitor to a Cloudflare visit or a
   search click. Pure, so it is tested without the network. */

interface Search {
  queries: TopRow[];
  pages: TopRow[];
}

/** Everything for one range, kept in the server cache. The API picks the
    trend and search lists for the site the reader chose. */
export interface FullRead {
  base: Omit<AllSitesStats, "days" | "search" | "site">;
  days: DayPoint[];
  siteDays: Record<string, DayPoint[]>;
  search?: Search;
  siteSearch: Record<string, Search>;
}

export interface SourceReads {
  plausible: Map<string, SiteSeries<PlausibleNumbers>> | null;
  cloudflare: CloudflareRead | null;
  gsc: GscRead | null;
}

/** Which sources answered with something to show, in display order */
export function answered(reads: SourceReads): SourceId[] {
  const out: SourceId[] = [];
  if (reads.plausible?.size) {
    out.push("plausible");
  }
  if (
    reads.cloudflare &&
    (reads.cloudflare.sites.size || reads.cloudflare.zones.length)
  ) {
    out.push("cloudflare");
  }
  if (reads.gsc?.sites.size) {
    out.push("gsc");
  }
  return out;
}

/** A trend with every day of the range. A source gets 0 on a quiet day it
    covers, and no value on days it does not cover. */
function trend(
  range: DayRange,
  sources: SourceId[],
  values: Partial<Record<SourceId, Map<string, number> | undefined>>,
  cloudflareFrom: string | undefined,
  gscTo: string | undefined
): DayPoint[] {
  return eachDay(range).map((date) => {
    const point: DayPoint = { date };
    for (const source of sources) {
      const map = values[source];
      if (!map) {
        continue;
      }
      if (source === "cloudflare" && cloudflareFrom && date < cloudflareFrom) {
        continue;
      }
      if (source === "gsc" && (!gscTo || date > gscTo)) {
        continue;
      }
      point[source] = map.get(date) ?? 0;
    }
    return point;
  });
}

function sumDays(series: Iterable<{ days: Map<string, number> }>) {
  const out = new Map<string, number>();
  for (const s of series) {
    for (const [date, n] of s.days) {
      out.set(date, (out.get(date) ?? 0) + n);
    }
  }
  return out;
}

/** Biggest first, by whichever of a site's numbers is largest. Used only to
    order the rows; the numbers themselves are never combined. */
const weight = (row: SiteRow) =>
  Math.max(
    row.plausible?.visitors ?? 0,
    row.cloudflare?.visits ?? 0,
    row.gsc?.clicks ?? 0
  );

function siteRows(reads: SourceReads, hosts: Set<string>): SiteRow[] {
  return [...hosts]
    .map((host) => {
      const row: SiteRow = { host };
      const p = reads.plausible?.get(host);
      const c = reads.cloudflare?.sites.get(host);
      const g = reads.gsc?.sites.get(host);
      if (p) {
        row.plausible = p.totals;
      }
      if (c) {
        row.cloudflare = c.totals;
      }
      if (g) {
        row.gsc = g.totals;
      }
      return row;
    })
    .sort((a, b) => weight(b) - weight(a) || a.host.localeCompare(b.host));
}

function totals(reads: SourceReads): AllSitesStats["totals"] {
  const { plausible, cloudflare, gsc } = reads;
  const cfSites = cloudflare ? [...cloudflare.sites.values()] : [];
  const zones = cloudflare?.zones ?? [];
  const out: AllSitesStats["totals"] = {};
  if (plausible) {
    out.plausible = { visitors: 0, visits: 0, pageviews: 0 };
    for (const s of plausible.values()) {
      out.plausible.visitors += s.totals.visitors;
      out.plausible.visits += s.totals.visits;
      out.plausible.pageviews += s.totals.pageviews;
    }
  }
  if (cfSites.length) {
    out.cloudflare = {
      visits: cfSites.reduce((n, s) => n + s.totals.visits, 0),
      pageviews: cfSites.reduce((n, s) => n + s.totals.pageviews, 0),
    };
  }
  if (gsc) {
    out.gsc = gsc.totals;
  }
  if (zones.length) {
    out.zones = {
      requests: zones.reduce((n, z) => n + z.requests, 0),
      cachedRequests: zones.reduce((n, z) => n + z.cachedRequests, 0),
      bytes: zones.reduce((n, z) => n + z.bytes, 0),
    };
  }
  return out;
}

const hasSearch = (s?: Search) => Boolean(s?.queries.length || s?.pages.length);

/** Where a source covers less of the range than asked */
function coverageOf(range: DayRange, reads: SourceReads) {
  const { cloudflare, gsc } = reads;
  const coverage: AllSitesStats["coverage"] = {};
  if (cloudflare?.from && cloudflare.sites.size) {
    coverage.cloudflareFrom = cloudflare.from;
  }
  if (gsc?.to && gsc.to < range.to) {
    coverage.gscTo = gsc.to;
  }
  return coverage;
}

/** Only sources that answered take part */
function only(all: SourceReads, sources: SourceId[]): SourceReads {
  const has = (s: SourceId) => sources.includes(s);
  return {
    plausible: has("plausible") ? all.plausible : null,
    cloudflare: has("cloudflare") ? all.cloudflare : null,
    gsc: has("gsc") ? all.gsc : null,
  };
}

const hostSeries = (reads: SourceReads, host: string) => ({
  plausible: reads.plausible?.get(host)?.days,
  cloudflare: reads.cloudflare?.sites.get(host)?.days,
  gsc: reads.gsc?.sites.get(host)?.days,
});

export function aggregate(
  range: DayRange,
  all: SourceReads,
  readAt: string
): FullRead {
  const sources = answered(all);
  const reads = only(all, sources);
  const { plausible, cloudflare, gsc } = reads;
  const coverage = coverageOf(range, reads);
  const lines = (values: Parameters<typeof trend>[2]) =>
    trend(range, sources, values, coverage.cloudflareFrom, gsc?.to);

  const hosts = new Set<string>(
    [
      ...(plausible?.keys() ?? []),
      ...(cloudflare?.sites.keys() ?? []),
      ...(gsc?.sites.keys() ?? []),
    ].filter(isShown)
  );
  const siteDays: Record<string, DayPoint[]> = {};
  for (const host of hosts) {
    siteDays[host] = lines(hostSeries(reads, host));
  }
  const siteSearch: Record<string, Search> = {};
  for (const [host, g] of gsc?.sites ?? []) {
    if (hosts.has(host) && hasSearch(g)) {
      siteSearch[host] = { queries: g.queries, pages: g.pages };
    }
  }

  const cfSites = cloudflare ? [...cloudflare.sites.values()] : [];
  return {
    base: {
      from: range.from,
      to: range.to,
      readAt,
      sources,
      coverage,
      totals: totals(reads),
      sites: siteRows(reads, hosts),
      zones: cloudflare?.zones ?? [],
    },
    days: lines({
      plausible: plausible ? sumDays(plausible.values()) : undefined,
      cloudflare: cfSites.length ? sumDays(cfSites) : undefined,
      gsc: gsc?.days,
    }),
    siteDays,
    ...(gsc && hasSearch(gsc)
      ? { search: { queries: gsc.queries, pages: gsc.pages } }
      : {}),
    siteSearch,
  };
}

/** The view for one site, or for all sites when `site` is not one of them */
export function select(full: FullRead, site?: string | null): AllSitesStats {
  // Own keys only, so a name like "__proto__" is not mistaken for a site
  if (site && Object.hasOwn(full.siteDays, site)) {
    const search = Object.hasOwn(full.siteSearch, site)
      ? full.siteSearch[site]
      : undefined;
    return {
      ...full.base,
      site,
      days: full.siteDays[site] ?? [],
      ...(search ? { search } : {}),
    };
  }
  return {
    ...full.base,
    days: full.days,
    ...(full.search ? { search: full.search } : {}),
  };
}
