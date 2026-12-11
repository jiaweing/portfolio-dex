"use client";

import { bytes, percent, position } from "@/lib/all-sites/format";
import type {
  AllSitesStats,
  SiteRow,
  SourceId,
  ZoneRow,
} from "@/lib/all-sites/types";
import { shortCount } from "@/lib/site-stats-format";
import { cn } from "@/lib/utils";
import { SOURCES, SourceDot } from "./sources";

/* Every site with numbers from any source, one column per source, plus an
   all-sites row on top. Picking a row points the cards, the trend and the
   search lists at that site. A dash means that source has no numbers for
   that site. */

const cell = "px-3 py-2 text-right tabular-nums";

function Num({ n, title }: { n?: number; title?: string }) {
  return n === undefined ? (
    <span className="text-muted-foreground/50">
      <span aria-hidden="true">-</span>
      <span className="sr-only">no numbers</span>
    </span>
  ) : (
    <span title={title ?? n.toLocaleString()}>{shortCount(n)}</span>
  );
}

function Head({ source, unit }: { source: SourceId; unit?: string }) {
  return (
    <th className={cn(cell, "font-normal")} scope="col">
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <SourceDot source={source} />
        {unit ?? SOURCES[source].unit}
      </span>
    </th>
  );
}

export function SitesTable({
  stats,
  onPick,
}: {
  stats: AllSitesStats;
  onPick: (site: string | null) => void;
}) {
  const has = (s: SourceId) => stats.sites.some((row) => row[s]);
  const p = has("plausible");
  const c = has("cloudflare");
  const g = has("gsc");
  const all: SiteRow = {
    host: "All sites",
    plausible: stats.totals.plausible,
    cloudflare: stats.totals.cloudflare,
    gsc: stats.totals.gsc,
  };

  const row = (r: SiteRow, site: string | null) => {
    const picked = (stats.site ?? null) === site;
    return (
      <tr
        className={cn(
          "border-border/60 border-t first:border-t-0",
          picked && "bg-muted/60"
        )}
        key={site ?? "all"}
      >
        <th className="px-3 py-2 text-left font-normal" scope="row">
          <button
            aria-pressed={picked}
            className={cn(
              "whitespace-nowrap text-left underline-offset-4 hover:underline",
              site === null && "font-medium"
            )}
            onClick={() => onPick(site)}
            type="button"
          >
            {r.host}
          </button>
        </th>
        {p && (
          <td className={cell}>
            <Num n={r.plausible?.visitors} />
          </td>
        )}
        {c && (
          <td className={cell}>
            <Num n={r.cloudflare?.visits} />
          </td>
        )}
        {g && (
          <>
            <td className={cell}>
              <Num n={r.gsc?.clicks} />
            </td>
            <td className={cell}>
              <Num n={r.gsc?.impressions} />
            </td>
            <td className={cn(cell, "hidden sm:table-cell")}>
              {r.gsc ? percent(r.gsc.ctr) : <Num />}
            </td>
            <td className={cell}>
              {r.gsc?.position ? position(r.gsc.position) : <Num />}
            </td>
          </>
        )}
      </tr>
    );
  };

  return (
    <div className="overflow-x-auto rounded-xl bg-muted/40">
      <table className="w-full text-sm" data-site-chrome="all-sites-table">
        <caption className="sr-only">Numbers per site</caption>
        <thead className="text-muted-foreground text-xs">
          <tr>
            <th className="px-3 py-2 text-left font-normal" scope="col">
              site
            </th>
            {p && <Head source="plausible" />}
            {c && <Head source="cloudflare" />}
            {g && (
              <>
                <Head source="gsc" />
                <Head source="gsc" unit="impressions" />
                <th
                  className={cn(cell, "hidden font-normal sm:table-cell")}
                  scope="col"
                >
                  click rate
                </th>
                <th className={cn(cell, "font-normal")} scope="col">
                  position
                </th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {row(all, null)}
          {stats.sites.map((r) => row(r, r.host))}
        </tbody>
      </table>
    </div>
  );
}

export function ZonesTable({ zones }: { zones: ZoneRow[] }) {
  if (!zones.length) {
    return null;
  }
  return (
    <section className="space-y-2">
      <h3 className="flex items-center gap-1.5 font-medium text-sm">
        <SourceDot source="cloudflare" />
        Cloudflare traffic per domain
      </h3>
      <p className="text-muted-foreground text-xs">
        Every request through each domain and its subdomains: pages, files, APIs
        and bots.
      </p>
      <div className="overflow-x-auto rounded-xl bg-muted/40">
        <table className="w-full text-sm" data-site-chrome="all-sites-zones">
          <thead className="text-muted-foreground text-xs">
            <tr>
              <th className="px-3 py-2 text-left font-normal" scope="col">
                domain
              </th>
              <th className={cn(cell, "font-normal")} scope="col">
                requests
              </th>
              <th className={cn(cell, "font-normal")} scope="col">
                from cache
              </th>
              <th className={cn(cell, "font-normal")} scope="col">
                data served
              </th>
            </tr>
          </thead>
          <tbody>
            {zones.map((z) => (
              <tr
                className="border-border/60 border-t first:border-t-0"
                key={z.zone}
              >
                <th className="px-3 py-2 text-left font-normal" scope="row">
                  {z.zone}
                </th>
                <td className={cell}>
                  <Num n={z.requests} />
                </td>
                <td className={cell}>
                  {percent(z.requests ? z.cachedRequests / z.requests : 0)}
                </td>
                <td className={cell}>{bytes(z.bytes)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
