import { unstable_cache } from "next/cache";
import { cleanHost, isOwned, isShown } from "./owned";
import { mapLimit, type SiteSeries } from "./pool";
import { addDays, chunk, type DayRange, todaySgt } from "./range";
import type { CloudflareNumbers, ZoneRow } from "./types";

/* Cloudflare numbers through the GraphQL Analytics API. Server only. Needs
   CLOUDFLARE_ANALYTICS_TOKEN: a read-only token with Account Analytics: Read
   and Zone Analytics: Read on Jia Wei's zones.
   - Web Analytics (the browser beacon) gives visits and page views per host.
     It keeps about six months, and one query may span at most 13 weeks.
   - Zone analytics gives every request through each zone, for a year. */

const API = "https://api.cloudflare.com/client/v4";
const TIMEOUT_MS = 10_000;
// Kept a day inside Cloudflare's own limits, which are counted to the second
const WEB_ANALYTICS_KEEPS_DAYS = 182;
const WEB_ANALYTICS_QUERY_DAYS = 31;
const ZONE_KEEPS_DAYS = 364;

function token() {
  return process.env.CLOUDFLARE_ANALYTICS_TOKEN || null;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token()}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Cloudflare answered ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function graphql<T>(query: string, variables: object): Promise<T> {
  const data = await call<{ data?: T; errors?: { message: string }[] | null }>(
    "/graphql",
    { method: "POST", body: JSON.stringify({ query, variables }) }
  );
  if (data.errors?.length || !data.data) {
    throw new Error(data.errors?.[0]?.message ?? "Cloudflare sent no data");
  }
  return data.data;
}

interface Zone {
  id: string;
  name: string;
  account: { id: string };
}

const ZONES_KEPT_SECONDS = 86_400;

/** The owned zones, asked for once a day: they change only when a domain
    is added, and every read needs them */
const ownedZones = unstable_cache(
  async (): Promise<Zone[]> => {
    const data = await call<{ result: Zone[] }>("/zones?per_page=50");
    return data.result
      .filter((z) => isOwned(z.name))
      .map((z) => ({ id: z.id, name: z.name, account: { id: z.account.id } }));
  },
  ["all-sites-cloudflare-zones", "v1"],
  { revalidate: ZONES_KEPT_SECONDS }
);

/** The later of `from` and the oldest day a dataset keeps */
function clampFrom(range: DayRange, keepsDays: number): DayRange | null {
  const oldest = addDays(todaySgt(), -keepsDays);
  const from = range.from < oldest ? oldest : range.from;
  return from <= range.to ? { from, to: range.to } : null;
}

const WEB_ANALYTICS = `query ($account: string!, $from: Date!, $to: Date!) {
  viewer { accounts(filter: { accountTag: $account }) {
    rumPageloadEventsAdaptiveGroups(limit: 10000, filter: { date_geq: $from, date_leq: $to }) {
      count sum { visits } dimensions { date requestHost }
    }
  } }
}`;

interface WebAnalyticsData {
  viewer: {
    accounts: {
      rumPageloadEventsAdaptiveGroups: {
        count: number;
        sum: { visits: number };
        dimensions: { date: string; requestHost: string };
      }[];
    }[];
  };
}

async function readWebAnalytics(account: string, range: DayRange) {
  const sites = new Map<string, SiteSeries<CloudflareNumbers>>();
  const kept = clampFrom(range, WEB_ANALYTICS_KEEPS_DAYS);
  if (!kept) {
    return { sites, from: undefined };
  }
  // Small pieces, two at a time: Cloudflare turns away several wide
  // queries at once, and samples a smaller span more finely
  const pieces = await mapLimit(
    chunk(kept, WEB_ANALYTICS_QUERY_DAYS),
    2,
    (piece) => graphql<WebAnalyticsData>(WEB_ANALYTICS, { account, ...piece })
  );
  if (pieces.some((p) => p === null)) {
    throw new Error("A Web Analytics piece failed");
  }
  for (const piece of pieces) {
    for (const row of piece?.viewer.accounts[0]
      ?.rumPageloadEventsAdaptiveGroups ?? []) {
      const host = cleanHost(row.dimensions.requestHost);
      if (!(host && isShown(host))) {
        continue;
      }
      const site = sites.get(host) ?? {
        totals: { visits: 0, pageviews: 0 },
        days: new Map<string, number>(),
      };
      site.totals.visits += row.sum.visits;
      site.totals.pageviews += row.count;
      const date = row.dimensions.date;
      site.days.set(date, (site.days.get(date) ?? 0) + row.sum.visits);
      sites.set(host, site);
    }
  }
  return { sites, from: kept.from > range.from ? kept.from : undefined };
}

const ZONES = `query ($zones: [string!], $from: Date!, $to: Date!) {
  viewer { zones(filter: { zoneTag_in: $zones }) {
    zoneTag
    httpRequests1dGroups(limit: 10000, filter: { date_geq: $from, date_leq: $to }) {
      sum { requests cachedRequests bytes }
    }
  } }
}`;

interface ZoneData {
  viewer: {
    zones: {
      zoneTag: string;
      httpRequests1dGroups: {
        sum: { requests: number; cachedRequests: number; bytes: number };
      }[];
    }[];
  };
}

async function readZones(zones: Zone[], range: DayRange): Promise<ZoneRow[]> {
  const kept = clampFrom(range, ZONE_KEEPS_DAYS);
  if (!(kept && zones.length)) {
    return [];
  }
  const data = await graphql<ZoneData>(ZONES, {
    zones: zones.map((z) => z.id),
    ...kept,
  });
  const rows: ZoneRow[] = [];
  for (const zone of data.viewer.zones) {
    const row: ZoneRow = {
      zone: zones.find((z) => z.id === zone.zoneTag)?.name ?? "",
      requests: 0,
      cachedRequests: 0,
      bytes: 0,
    };
    for (const day of zone.httpRequests1dGroups) {
      row.requests += day.sum.requests;
      row.cachedRequests += day.sum.cachedRequests;
      row.bytes += day.sum.bytes;
    }
    if (row.zone && row.requests > 0) {
      rows.push(row);
    }
  }
  return rows.sort((a, b) => b.requests - a.requests);
}

export interface CloudflareRead {
  sites: Map<string, SiteSeries<CloudflareNumbers>>;
  zones: ZoneRow[];
  /** Set when Web Analytics starts later than the range */
  from?: string;
  /** Set when a part failed, so the read is shown but not kept */
  partial?: boolean;
}

/** Null when the server has no Cloudflare token */
export async function readCloudflare(
  range: DayRange
): Promise<CloudflareRead | null> {
  if (!token()) {
    return null;
  }
  const zones = await ownedZones();
  const account = zones[0]?.account.id;
  if (!account) {
    return null;
  }
  let partial = false;
  const [web, zoneRows] = await Promise.all([
    readWebAnalytics(account, range).catch((error) => {
      console.error("Cloudflare Web Analytics:", error);
      partial = true;
      return null;
    }),
    readZones(zones, range).catch((error) => {
      console.error("Cloudflare zones:", error);
      partial = true;
      return [];
    }),
  ]);
  return {
    sites: web?.sites ?? new Map(),
    zones: zoneRows,
    from: web?.from,
    ...(partial ? { partial } : {}),
  };
}
