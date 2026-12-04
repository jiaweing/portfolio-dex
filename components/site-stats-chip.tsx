"use client";

import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { SiteStats } from "@/lib/plausible";
import { shortCount } from "@/lib/site-stats-format";
import { cn } from "@/lib/utils";

/* The site's own visitor numbers as a small counter in the header, beside
   the easter egg counter. One number shows; the rest open in a popover. The
   numbers come from the server (/api/site-stats, lib/plausible), so no key
   ever reaches the browser. */

// The 2026 accent, spread wide and drifting so only a couple of its colours
// show on the small mark at once
const ACCENT =
  "linear-gradient(90deg in oklch, oklch(0.831 0.139 72) 0%, oklch(0.699 0.226 351.9) 14%, oklch(0.674 0.289 320.6) 29%, oklch(0.649 0.189 276) 43%, oklch(0.878 0.138 202.9) 57%, oklch(0.896 0.184 152.9) 71%, oklch(0.938 0.2 122.8) 86%, oklch(0.831 0.139 72) 100%)";

// Three bars of a chart, as the shape the accent shows through
const BARS = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect x="1.5" y="8" width="3.4" height="6.5" rx="1.2"/><rect x="6.3" y="1.5" width="3.4" height="13" rx="1.2"/><rect x="11.1" y="5" width="3.4" height="9.5" rx="1.2"/></svg>'
)}")`;

function AccentBars({ className }: { className?: string }) {
  const still = useReducedMotion();
  return (
    <motion.span
      animate={
        still ? undefined : { backgroundPosition: ["0% 50%", "100% 50%"] }
      }
      aria-hidden
      className={cn("inline-block shrink-0", className)}
      data-site-chrome="stats-bars"
      style={{
        backgroundImage: ACCENT,
        backgroundSize: "400% 100%",
        maskImage: BARS,
        maskRepeat: "no-repeat",
        maskSize: "100% 100%",
        WebkitMaskImage: BARS,
        WebkitMaskRepeat: "no-repeat",
        WebkitMaskSize: "100% 100%",
      }}
      transition={{
        duration: 14,
        ease: "linear",
        repeat: Number.POSITIVE_INFINITY,
        repeatType: "mirror",
      }}
    />
  );
}

/** Also read by the Wrapped visitors block, which shares this query */
export async function fetchSiteStats(): Promise<SiteStats> {
  const res = await fetch("/api/site-stats");
  if (!res.ok) {
    throw new Error(`Site stats answered ${res.status}`);
  }
  return res.json();
}

const HOUR = 3_600_000;

/** The counter itself: nothing until the numbers arrive, and nothing at all
    if they cannot be read, so the header never shows a gap or an error */
export function SiteStatsChip() {
  const { data: stats } = useQuery({
    queryKey: ["site-stats"],
    queryFn: fetchSiteStats,
    staleTime: HOUR,
    retry: 1,
  });
  return stats ? <StatsCounter stats={stats} /> : null;
}

function StatsCounter({ stats }: { stats: SiteStats }) {
  const [open, setOpen] = useState(false);
  const year = shortCount(stats.visitors);
  // A live read that came back empty for the month shows the year alone
  const month = stats.last30.visitors > 0;
  const month30 = shortCount(stats.last30.visitors);
  // The header shows the past year; the last 30 days sit in the popover
  const shown = year;
  const groups = [
    {
      title: "last 12 months",
      tiles: [
        { value: year, label: "visitors" },
        { value: shortCount(stats.visits), label: "visits" },
        { value: shortCount(stats.pageviews), label: "pageviews" },
        { value: `${stats.visitSeconds}s`, label: "average visit" },
      ],
    },
    {
      title: "last 30 days",
      tiles: month
        ? [
            { value: month30, label: "visitors" },
            { value: shortCount(stats.last30.pageviews), label: "pageviews" },
          ]
        : [],
    },
  ].filter((group) => group.tiles.length > 0);

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        aria-label={
          month
            ? `${year} visitors in the last 12 months, ${month30} in the last 30 days. Show site stats`
            : `${year} visitors in the last 12 months. Show site stats`
        }
        className="relative inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-md text-muted-foreground text-xs tabular-nums transition-colors hover:bg-accent hover:text-foreground sm:px-2"
        data-site-chrome="stats"
        title={`${year} visitors in the last 12 months`}
      >
        <AccentBars className="size-4" />
        <span className="hidden sm:inline">{shown}</span>
        <span
          className="absolute top-0.5 right-0 rounded-full bg-foreground px-1 font-medium text-[9px] text-background leading-tight sm:hidden"
          data-site-chrome="stats-badge"
        >
          {shown}
        </span>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[min(22rem,calc(100vw-2rem))] gap-0 p-1.5"
        data-site-chrome="stats-menu"
      >
        <div className="flex items-baseline justify-between gap-3 px-2.5 pt-2 pb-2.5">
          <p className="font-medium text-sm" data-site-chrome="stats-title">
            this site
          </p>
          <p className="text-muted-foreground text-xs">as of {stats.asOf}</p>
        </div>

        {groups.map((group) => (
          <section className="mt-2.5 first-of-type:mt-0" key={group.title}>
            <h3 className="px-2.5 pb-1.5 font-normal text-muted-foreground text-xs">
              {group.title}
            </h3>
            <dl className="grid grid-cols-2 gap-1.5">
              {group.tiles.map((tile) => (
                <div
                  className="rounded-2xl bg-muted/60 px-3 py-2.5"
                  data-site-chrome="stats-tile"
                  key={tile.label}
                >
                  <dt className="text-muted-foreground text-xs">
                    {tile.label}
                  </dt>
                  <dd className="mt-1 font-semibold text-foreground text-xl tabular-nums leading-none">
                    {tile.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}

        <ul className="space-y-2 px-2.5 pt-3 pb-2 text-muted-foreground text-sm leading-snug">
          {stats.peak.visitors > 0 && (
            <li className="flex justify-between gap-3">
              <span>Busiest month</span>
              <span className="text-right text-foreground">
                {stats.peak.month}{" "}
                <span className="text-muted-foreground tabular-nums">
                  {shortCount(stats.peak.visitors)}
                </span>
              </span>
            </li>
          )}
          {stats.google > 0 && (
            <li className="flex justify-between gap-3">
              <span>From Google</span>
              <span className="text-foreground tabular-nums">
                {shortCount(stats.google)}
              </span>
            </li>
          )}
          {stats.topPost.path && (
            <li className="flex justify-between gap-3">
              <span className="shrink-0">Most read</span>
              <Link
                className="min-w-0 truncate text-right text-foreground underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-foreground"
                href={stats.topPost.path}
                onClick={() => setOpen(false)}
              >
                {stats.topPost.title ?? stats.topPost.path}
              </Link>
            </li>
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
