"use client";

import dynamic from "next/dynamic";
import type { Activity } from "@/components/contribution-graph/types";
import { useMediaQuery } from "@/hooks/use-media-query";

/* The big footer shows from 1024px up, behind the end of the page. Its
   calendar has a square and a tooltip for every day of the year, and every
   phone used to get them all, hidden. Now only a wide screen loads it, right
   after the page is up. Narrower, the page ends with SiteFooterCompact. */
const SiteFooter = dynamic(
  () => import("@/components/SiteFooter").then((m) => m.SiteFooter),
  { ssr: false }
);

export function WideFooter({
  contributions,
}: {
  contributions: Promise<Activity[]>;
}) {
  const wide = useMediaQuery("(min-width: 1024px)");
  return wide ? <SiteFooter contributions={contributions} /> : null;
}
