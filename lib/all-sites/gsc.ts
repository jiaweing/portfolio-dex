import { createSign } from "node:crypto";
import { cleanHost, isOwned } from "./owned";
import { mapLimit, type SiteSeries } from "./pool";
import type { DayRange } from "./range";
import {
  addTop,
  emptyTop,
  type SearchTally,
  tallyNumbers,
  topRows,
} from "./search-tally";
import type { SearchNumbers, TopRow } from "./types";

/* Google Search Console through the Search Analytics API. Server only.
   Needs GSC_SERVICE_ACCOUNT_JSON: a Google service account key (the JSON
   file, raw or base64), whose email is added as a user on each Search
   Console property. Only properties it can read are shown. */

const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const API = "https://www.googleapis.com/webmasters/v3";
const TIMEOUT_MS = 10_000;
const PAGE_ROWS = 25_000;
const TOP = 10;

interface ServiceAccount {
  client_email: string;
  private_key: string;
  token_uri?: string;
}

function account(): ServiceAccount | null {
  const raw = process.env.GSC_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) {
    return null;
  }
  try {
    const text = raw.startsWith("{")
      ? raw
      : Buffer.from(raw, "base64").toString("utf8");
    const key = JSON.parse(text) as ServiceAccount;
    return key.client_email && key.private_key ? key : null;
  } catch {
    return null;
  }
}

let cachedToken: { value: string; until: number } | null = null;

async function accessToken(key: ServiceAccount) {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.until > now + 60) {
    return cachedToken.value;
  }
  const aud = key.token_uri || "https://oauth2.googleapis.com/token";
  const part = (o: object) =>
    Buffer.from(JSON.stringify(o)).toString("base64url");
  const unsigned = `${part({ alg: "RS256", typ: "JWT" })}.${part({
    iss: key.client_email,
    scope: SCOPE,
    aud,
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = createSign("RSA-SHA256")
    .update(unsigned)
    .sign(key.private_key)
    .toString("base64url");
  const res = await fetch(aud, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature}`,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!(res.ok && data.access_token)) {
    throw new Error(`Google sign-in answered ${res.status}`);
  }
  cachedToken = {
    value: data.access_token,
    until: now + (data.expires_in ?? 3600),
  };
  return data.access_token;
}

async function google<T>(token: string, path: string, body?: object) {
  const res = await fetch(`${API}${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Search Console answered ${res.status}`);
  }
  return res.json() as Promise<T>;
}

interface Row {
  keys?: string[];
  clicks: number;
  impressions: number;
  position: number;
}

export interface Property {
  url: string;
  /** "jiaweing.com" for both a domain and a URL-prefix property */
  host: string;
  domain: boolean;
}

/** Search Console's property list, cut to Jia Wei's own sites. A URL-prefix
    property inside a domain property is dropped, so nothing counts twice. */
export function ownedProperties(siteUrls: string[]): Property[] {
  const all: Property[] = [];
  for (const url of siteUrls) {
    const domain = url.startsWith("sc-domain:");
    let raw = url.slice("sc-domain:".length);
    if (!domain) {
      try {
        raw = new URL(url).hostname;
      } catch {
        continue;
      }
    }
    const host = cleanHost(raw);
    if (host && isOwned(host)) {
      all.push({ url, host, domain });
    }
  }
  const domains = all.filter((p) => p.domain);
  const covered = (p: Property) =>
    domains.some((d) => p.host === d.host || p.host.endsWith(`.${d.host}`));
  const kept = [...domains, ...all.filter((p) => !(p.domain || covered(p)))];
  return kept.filter((p, i) => kept.findIndex((q) => q.url === p.url) === i);
}

/** The host of a page URL, when it belongs to the property */
function pageHost(page: string, property: Property) {
  try {
    const host = cleanHost(new URL(page).hostname);
    if (!host) {
      return null;
    }
    if (property.domain) {
      return host === property.host || host.endsWith(`.${property.host}`)
        ? host
        : null;
    }
    return host === property.host ? host : null;
  } catch {
    return null;
  }
}

export interface SearchSite extends SiteSeries<SearchNumbers> {
  queries: TopRow[];
  pages: TopRow[];
}

export interface GscRead {
  sites: Map<string, SearchSite>;
  totals: SearchNumbers;
  days: Map<string, number>;
  queries: TopRow[];
  pages: TopRow[];
  /** The last day Search Console had numbers for */
  to?: string;
}

async function readProperty(token: string, p: Property, range: DayRange) {
  const path = `/sites/${encodeURIComponent(p.url)}/searchAnalytics/query`;
  const ask = (body: object) =>
    google<{ rows?: Row[] }>(token, path, {
      startDate: range.from,
      endDate: range.to,
      ...body,
    }).then((d) => d.rows ?? []);
  const [totals, daily, queries, pages] = await Promise.all([
    ask({}),
    ask({ dimensions: ["date"] }),
    ask({ dimensions: ["query"], rowLimit: 25 }),
    ask({ dimensions: ["page"], rowLimit: PAGE_ROWS }),
  ]);
  // Hosts in this property, each with its own page tally
  const hosts = new Map<string, SearchTally>();
  for (const row of pages) {
    const host = pageHost(row.keys?.[0] ?? "", p);
    if (!host) {
      continue;
    }
    const tally = hosts.get(host) ?? emptyTop();
    addTop(tally, row.keys?.[0] ?? "", row);
    hosts.set(host, tally);
  }
  // A property with more than one host asks again per host for that host's
  // own trend and queries; with one host the property's answers are its own
  const perHost = new Map<string, { daily: Row[]; queries: Row[] }>();
  if (hosts.size > 1) {
    const names = [...hosts.keys()];
    const answers = await mapLimit(names, 4, (host) => {
      const filter = {
        dimensionFilterGroups: [
          {
            filters: [
              {
                dimension: "page",
                operator: "contains",
                expression: `://${host}/`,
              },
            ],
          },
        ],
      };
      return Promise.all([
        ask({ dimensions: ["date"], ...filter }),
        ask({ dimensions: ["query"], rowLimit: TOP, ...filter }),
      ]).then(([d, q]) => ({ daily: d, queries: q }));
    });
    answers.forEach((a, i) => {
      if (a) {
        perHost.set(names[i] as string, a);
      }
    });
  } else {
    for (const host of hosts.keys()) {
      perHost.set(host, { daily, queries });
    }
  }
  return { totals: totals[0], daily, queries, pages, hosts, perHost };
}

const dayMap = (rows: Row[]) =>
  new Map(rows.map((r) => [r.keys?.[0] ?? "", r.clicks]));

type PropertyRead = Awaited<ReturnType<typeof readProperty>>;

interface Tallies {
  sites: Map<string, SearchSite>;
  totals: SearchTally;
  days: Map<string, number>;
  queries: SearchTally;
  pages: SearchTally;
}

const topRow = (r: Row): TopRow => ({
  key: r.keys?.[0] ?? "",
  clicks: r.clicks,
  impressions: r.impressions,
  position: r.position,
});

/** Adds one property's answers to the running tallies */
function addProperty(into: Tallies, read: PropertyRead) {
  if (read.totals) {
    addTop(into.totals, "", read.totals);
  }
  for (const row of read.daily) {
    const date = row.keys?.[0] ?? "";
    into.days.set(date, (into.days.get(date) ?? 0) + row.clicks);
  }
  for (const row of read.queries) {
    addTop(into.queries, row.keys?.[0] ?? "", row);
  }
  for (const row of read.pages) {
    addTop(into.pages, row.keys?.[0] ?? "", row);
  }
  for (const [host, tally] of read.hosts) {
    const numbers = tallyNumbers(tally);
    if (numbers.impressions === 0) {
      continue;
    }
    const own = read.perHost.get(host);
    into.sites.set(host, {
      totals: numbers,
      days: dayMap(own?.daily ?? []),
      queries: (own?.queries ?? []).slice(0, TOP).map(topRow),
      pages: topRows(tally, TOP),
    });
  }
}

/** Null when the server has no Google key or Google refuses it */
export async function readGsc(range: DayRange): Promise<GscRead | null> {
  const key = account();
  if (!key) {
    return null;
  }
  const token = await accessToken(key);
  const list = await google<{
    siteEntry?: { siteUrl: string; permissionLevel: string }[];
  }>(token, "/sites");
  const properties = ownedProperties(
    (list.siteEntry ?? [])
      .filter((s) => s.permissionLevel !== "siteUnverifiedUser")
      .map((s) => s.siteUrl)
  );
  const reads = await mapLimit(properties, 3, (p) =>
    readProperty(token, p, range)
  );

  const into: Tallies = {
    sites: new Map(),
    totals: emptyTop(),
    days: new Map(),
    queries: emptyTop(),
    pages: emptyTop(),
  };
  for (const read of reads) {
    if (read) {
      addProperty(into, read);
    }
  }
  const dates = [...into.days.keys()].sort();
  return {
    sites: into.sites,
    totals: tallyNumbers(into.totals),
    days: into.days,
    queries: topRows(into.queries, TOP),
    pages: topRows(into.pages, TOP),
    to: dates.at(-1),
  };
}
