/* Shapes for the all-sites stats view. No server code here, so the client
   components can import these types too. Each source keeps its own numbers:
   Plausible visitors, Cloudflare visits and Google search clicks count
   different things, so they sit side by side and are never added together. */

export type SourceId = "plausible" | "cloudflare" | "gsc";

export interface PlausibleNumbers {
  visitors: number;
  visits: number;
  pageviews: number;
}

/** Cloudflare Web Analytics, from the browser beacon */
export interface CloudflareNumbers {
  visits: number;
  pageviews: number;
}

export interface SearchNumbers {
  clicks: number;
  impressions: number;
  /** 0 to 1 */
  ctr: number;
  /** Average position, 0 when there were no impressions */
  position: number;
}

/** One day of the trend. A missing source means no data that day. */
export interface DayPoint {
  date: string;
  plausible?: number;
  cloudflare?: number;
  gsc?: number;
}

export interface TopRow {
  key: string;
  clicks: number;
  impressions: number;
  position: number;
}

export interface SiteRow {
  host: string;
  plausible?: PlausibleNumbers;
  cloudflare?: CloudflareNumbers;
  gsc?: SearchNumbers;
}

/** Every request through a Cloudflare zone, the apex and its subdomains */
export interface ZoneRow {
  zone: string;
  requests: number;
  cachedRequests: number;
  bytes: number;
}

export interface Coverage {
  /** Cloudflare Web Analytics keeps about six months: its first day here */
  cloudflareFrom?: string;
  /** Search Console runs two or three days behind: its last day here */
  gscTo?: string;
}

export interface AllSitesStats {
  from: string;
  to: string;
  /** When the numbers were read, ISO time */
  readAt: string;
  /** The sources that answered, in display order */
  sources: SourceId[];
  coverage: Coverage;
  totals: {
    plausible?: PlausibleNumbers;
    cloudflare?: CloudflareNumbers;
    gsc?: SearchNumbers;
    zones?: Omit<ZoneRow, "zone">;
  };
  /** The trend for the chosen site, or for all sites */
  days: DayPoint[];
  sites: SiteRow[];
  zones: ZoneRow[];
  /** Top search queries and pages for the chosen site, or for all sites */
  search?: { queries: TopRow[]; pages: TopRow[] };
  /** The site the trend and search lists are for, when one is chosen */
  site?: string;
}
