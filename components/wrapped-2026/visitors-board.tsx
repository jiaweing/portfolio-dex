"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { fetchSiteStats } from "@/components/site-stats-chip";
import type { SiteStats } from "@/lib/plausible";
import { shortCount } from "@/lib/site-stats-format";
import { type BoardRow, Rise, Scoreboard } from "./parts";

/* The visitors block itself. The page is built ahead of time, so the numbers
   it was built with can be a day or more old; once in the browser it asks
   for the same live numbers as the header's stats button (one shared read),
   so the two always agree. */

const HOUR = 3_600_000;

const noSubscribe = () => () => {};

/** False while React matches the server's HTML, true right after. The
    header's stats button shares this read, so its live numbers can already
    be in the cache when this block hydrates; drawing them then would differ
    from the HTML the server sent (React error 418), so the first render
    always uses the numbers the page was built with */
const useHydrated = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false
  );

export function VisitorsBoard({ initial }: { initial: SiteStats }) {
  const { data } = useQuery({
    queryKey: ["site-stats"],
    queryFn: fetchSiteStats,
    staleTime: HOUR,
    retry: 1,
  });
  const hydrated = useHydrated();
  const s = (hydrated && data) || initial;
  // No average visit: Plausible's live figure (8s) is far under the
  // dashboard's (31s) and says little about a year of work
  const rows: BoardRow[] = [
    { label: "Visits", value: shortCount(s.visits) },
    { label: "Pageviews", value: shortCount(s.pageviews) },
    ...(s.google > 0
      ? [{ label: "Sent by Google", value: shortCount(s.google) }]
      : []),
  ];

  return (
    <div className="u26-visitors">
      <Rise className="u26-card u26-visitors-card">
        <p className="u26-kicker">People who visited</p>
        <p className="u26-num u26-visitors-big">{shortCount(s.visitors)}</p>
        <p className="u26-hand u26-visitors-note">
          people stopped by jiaweing.com
          {s.peak.visitors > 0
            ? `, about ${shortCount(s.peak.visitors)} of them in ${s.peak.month}`
            : ""}
        </p>
        <p className="u26-dim u26-visitors-when">
          {s.label}, counted by Plausible
        </p>
      </Rise>
      <Scoreboard rows={rows} title="The site">
        {s.topPost.path ? (
          <p className="u26-visitors-top">
            <span className="u26-kicker">Most read</span>
            <Link href={s.topPost.path}>
              {s.topPost.title ?? s.topPost.path}
            </Link>
            <span className="u26-dim">
              {" "}
              {shortCount(s.topPost.visitors)} visitors
            </span>
          </p>
        ) : null}
      </Scoreboard>
    </div>
  );
}
