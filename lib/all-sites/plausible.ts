import { creds, query } from "@/lib/plausible";
import { mapLimit, type SiteSeries } from "./pool";
import type { DayRange } from "./range";
import type { PlausibleNumbers } from "./types";

/* Plausible visitors per site, through the same keys and Cloudflare Access
   pass that the header stats chip uses (lib/plausible). Server only. */

const num = (v: unknown) => (typeof v === "number" && v >= 0 ? v : 0);

async function readSite(
  site: string,
  range: DayRange
): Promise<SiteSeries<PlausibleNumbers> | null> {
  const c = creds();
  if (!c) {
    return null;
  }
  const date_range = [range.from, range.to];
  const [totals, daily] = await Promise.all([
    query(c, {
      site_id: site,
      date_range,
      metrics: ["visitors", "visits", "pageviews"],
    }),
    query(c, {
      site_id: site,
      date_range,
      metrics: ["visitors"],
      dimensions: ["time:day"],
    }),
  ]);
  const [visitors, visits, pageviews] = totals[0]?.metrics ?? [];
  if (num(visitors) + num(pageviews) === 0) {
    return null;
  }
  const days = new Map<string, number>();
  for (const row of daily) {
    const date = row.dimensions[0]?.slice(0, 10);
    if (date) {
      days.set(date, num(row.metrics[0]));
    }
  }
  return {
    totals: {
      visitors: num(visitors),
      visits: num(visits),
      pageviews: num(pageviews),
    },
    days,
  };
}

/** Every named site that Plausible knows and has numbers for in the range.
    Null when the server has no Plausible keys. */
export async function readPlausible(
  sites: readonly string[],
  range: DayRange
): Promise<Map<string, SiteSeries<PlausibleNumbers>> | null> {
  if (!creds()) {
    return null;
  }
  const results = await mapLimit(sites, 6, (site) => readSite(site, range));
  const out = new Map<string, SiteSeries<PlausibleNumbers>>();
  results.forEach((r, i) => {
    if (r) {
      out.set(sites[i] as string, r);
    }
  });
  return out;
}
