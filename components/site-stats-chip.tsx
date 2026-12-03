"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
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

/* The site's own visitor numbers as a small chip at the top of the landing
   page. One number shows; the rest open in a popover. The numbers come from
   the server (lib/plausible), so no key ever reaches the browser. */

// The 2026 accent, spread wide and drifting so only a couple of its colours
// show on the small dot at once
const ACCENT =
  "linear-gradient(90deg in oklch, oklch(0.831 0.139 72) 0%, oklch(0.699 0.226 351.9) 14%, oklch(0.674 0.289 320.6) 29%, oklch(0.649 0.189 276) 43%, oklch(0.878 0.138 202.9) 57%, oklch(0.896 0.184 152.9) 71%, oklch(0.938 0.2 122.8) 86%, oklch(0.831 0.139 72) 100%)";

function AccentDot({ className }: { className?: string }) {
  const still = useReducedMotion();
  return (
    <motion.span
      animate={
        still ? undefined : { backgroundPosition: ["0% 50%", "100% 50%"] }
      }
      aria-hidden
      className={cn("inline-block shrink-0 rounded-full", className)}
      style={{ backgroundImage: ACCENT, backgroundSize: "400% 100%" }}
      transition={{
        duration: 14,
        ease: "linear",
        repeat: Number.POSITIVE_INFINITY,
        repeatType: "mirror",
      }}
    />
  );
}

function Count({ children }: { children: string }) {
  return (
    <span className="font-semibold text-foreground tabular-nums">
      {children}
    </span>
  );
}

export function SiteStatsChip({ stats }: { stats: SiteStats }) {
  const [open, setOpen] = useState(false);
  const year = shortCount(stats.visitors);
  // A live read that came back empty for the month shows the year alone
  const month = stats.last30.visitors > 0;
  const month30 = shortCount(stats.last30.visitors);
  const groups = [
    {
      title: "last 30 days",
      tiles: month
        ? [
            { value: month30, label: "visitors" },
            { value: shortCount(stats.last30.pageviews), label: "pageviews" },
          ]
        : [],
    },
    {
      title: "last 12 months",
      tiles: [
        { value: year, label: "visitors" },
        { value: shortCount(stats.visits), label: "visits" },
        { value: shortCount(stats.pageviews), label: "pageviews" },
        { value: `${stats.visitSeconds}s`, label: "average visit" },
      ],
    },
  ].filter((group) => group.tiles.length > 0);

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        aria-label={
          month
            ? `${month30} visitors in the last 30 days, ${year} in the last 12 months. Show site stats`
            : `${year} visitors in the last 12 months. Show site stats`
        }
        className={cn(
          "group inline-flex items-center gap-2 rounded-full bg-muted/70 py-1.5 pr-2.5 pl-3 text-muted-foreground text-sm leading-none transition-colors hover:bg-muted hover:text-foreground",
          open && "bg-muted text-foreground"
        )}
        data-site-chrome="stats-chip"
      >
        <AccentDot className="size-2" />
        {month ? (
          <span className="flex items-center gap-2">
            <span>
              <Count>{month30}</Count> visitors in 30 days
            </span>
            <span
              aria-hidden
              className="size-1 shrink-0 rounded-full bg-muted-foreground/50"
            />
            <span>
              <Count>{year}</Count> this year
            </span>
          </span>
        ) : (
          <span>
            <Count>{year}</Count> visitors this past year
          </span>
        )}
        <ChevronDown
          aria-hidden
          className={cn(
            "size-3.5 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[min(22rem,calc(100vw-2rem))] gap-0 p-1.5"
        data-site-chrome="stats-menu"
        sideOffset={8}
      >
        <div className="flex items-baseline justify-between gap-3 px-2.5 pt-2 pb-2.5">
          <p className="font-medium text-sm">this site</p>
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
