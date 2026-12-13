"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { daySpan, longDay } from "@/lib/all-sites/format";
import { DEFAULT_PRESET, parseRange } from "@/lib/all-sites/range";
import type { AllSitesStats as Stats } from "@/lib/all-sites/types";
import { replaceQueryParam } from "@/lib/url-query";
import { cn } from "@/lib/utils";
import { RangePicker } from "./range-picker";
import { SearchLists } from "./search-lists";
import { SitesTable, ZonesTable } from "./sites-table";
import { SourceCards } from "./source-cards";
import { SOURCES } from "./sources";
import { TrendChart } from "./trend-chart";

/* Jia Wei's sites in one view: Plausible, Cloudflare and Google Search side
   by side, never added together. The numbers come from /api/site-stats/sites,
   which holds the keys and keeps each read for an hour. Nothing shows until
   numbers arrive, and the section stays away if no source answers. */

const HOUR = 3_600_000;

/** The server turned the range away: too many new ranges this hour */
class BusyError extends Error {}

async function fetchStats(range: string, site: string | null): Promise<Stats> {
  const params = new URLSearchParams({ range });
  if (site) {
    params.set("site", site);
  }
  const res = await fetch(`/api/site-stats/sites?${params}`);
  if (res.status === 429) {
    throw new BusyError("All-sites stats are busy");
  }
  if (!res.ok) {
    throw new Error(`All-sites stats answered ${res.status}`);
  }
  return res.json();
}

function readTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Singapore",
  });
}

/** `?range=` and `?site=` from the address, so back, forward and reload
    open the range and site that were picked. Read on the first render: the
    section draws nothing until numbers arrive, so the server's HTML is the
    same either way. */
function fromUrl(key: "range" | "site") {
  if (typeof window === "undefined") {
    return null;
  }
  const value = new URLSearchParams(window.location.search).get(key);
  if (key === "range" && !parseRange(value)) {
    return null;
  }
  return value || null;
}

export function AllSitesStats() {
  const [range, setRangeState] = useState<string>(
    () => fromUrl("range") ?? DEFAULT_PRESET
  );
  const [site, setSiteState] = useState<string | null>(() => fromUrl("site"));
  const setRange = (value: string) => {
    setRangeState(value);
    replaceQueryParam("range", value === DEFAULT_PRESET ? null : value);
  };
  const setSite = (value: string | null) => {
    setSiteState(value);
    replaceQueryParam("site", value);
  };
  const [busy, setBusy] = useState(false);
  const {
    data: stats,
    error,
    errorUpdatedAt,
    isFetching,
    isPlaceholderData,
  } = useQuery({
    queryKey: ["all-sites-stats", range, site],
    queryFn: () => fetchStats(range, site),
    staleTime: HOUR,
    placeholderData: keepPreviousData,
    retry: (count, e) => !(e instanceof BusyError) && count < 1,
  });

  // A range the server turned away goes back to the last one that loaded,
  // with a line saying why
  const shown = useRef<{ range: string; site: string | null } | null>(null);
  useEffect(() => {
    if (stats && !isPlaceholderData) {
      shown.current = { range, site };
    }
  }, [stats, isPlaceholderData, range, site]);
  useEffect(() => {
    if (errorUpdatedAt && error instanceof BusyError && shown.current) {
      const { range: lastRange, site: lastSite } = shown.current;
      setBusy(true);
      setRangeState(lastRange);
      setSiteState(lastSite);
      replaceQueryParam(
        "range",
        lastRange === DEFAULT_PRESET ? null : lastRange
      );
      replaceQueryParam("site", lastSite);
    }
  }, [error, errorUpdatedAt]);
  const pickRange = (value: string) => {
    setBusy(false);
    setRange(value);
  };

  // The section only appears once numbers arrive, so a link to #sites
  // scrolls here then, not on page load
  const ready = Boolean(stats?.sources.length);
  const scrolled = useRef(false);
  useEffect(() => {
    if (ready && !scrolled.current && window.location.hash === "#sites") {
      scrolled.current = true;
      document.getElementById("sites")?.scrollIntoView({ block: "start" });
    }
  }, [ready]);

  if (!stats?.sources.length) {
    return null;
  }

  const sourceNames = stats.sources.map((s) => SOURCES[s].name).join(", ");
  const notes = [
    stats.coverage.cloudflareFrom &&
      `Cloudflare Web Analytics keeps six months, so its visits start ${longDay(stats.coverage.cloudflareFrom)}.`,
    stats.coverage.gscTo &&
      `Google Search runs a few days behind: its numbers end ${longDay(stats.coverage.gscTo)}.`,
  ].filter(Boolean);

  return (
    <section
      aria-busy={isFetching}
      aria-labelledby="all-sites-title"
      className={cn(
        "scroll-mt-24 space-y-6 transition-opacity",
        isFetching && "opacity-60"
      )}
      data-site-chrome="all-sites"
      id="sites"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div className="space-y-1">
            <h2
              className="font-medium text-xl tracking-tight"
              id="all-sites-title"
            >
              {stats.site ?? "All my sites"}
            </h2>
            <p className="text-muted-foreground text-xs">
              {daySpan(stats.from, stats.to)} · {sourceNames} · read{" "}
              {readTime(stats.readAt)} SGT
            </p>
          </div>
          <RangePicker onChange={pickRange} value={range} />
        </div>
        {busy && (
          <output className="block text-muted-foreground text-xs">
            Too many new ranges were asked for this hour, so that one wasn't
            read. Try it again later.
          </output>
        )}
        {stats.site && (
          <button
            className="text-muted-foreground text-xs underline underline-offset-4 hover:text-foreground"
            onClick={() => setSite(null)}
            type="button"
          >
            Back to all sites
          </button>
        )}
      </div>

      <SourceCards stats={stats} />
      <TrendChart days={stats.days} sources={stats.sources} />
      {notes.length > 0 && (
        <ul className="space-y-1 text-muted-foreground text-xs">
          {notes.map((note) => (
            <li key={note as string}>{note}</li>
          ))}
        </ul>
      )}
      <SitesTable onPick={setSite} stats={stats} />
      {stats.search && (
        <SearchLists
          pages={stats.search.pages}
          queries={stats.search.queries}
        />
      )}
      {!stats.site && <ZonesTable zones={stats.zones} />}
    </section>
  );
}
