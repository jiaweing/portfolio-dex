import Link from "next/link";
import { shortCount } from "@/registry/jiaweing/visitors-board/short-count";
import { VisitorsBoard } from "@/registry/jiaweing/visitors-board/visitors-board";

// jiaweing.com's own numbers for the last 12 months, as read off its Plausible
// dashboard on 1 Dec 2026 (the saved figures in lib/plausible.ts)
const STATS = {
  visitors: 24_300,
  visits: 25_000,
  pageviews: 32_000,
  google: 8900,
  peak: { month: "July 2026", visitors: 9000 },
  top: {
    path: "/blog/hermes-agent-openclaw-killer",
    title: "Hermes Agent: OpenClaw Killer?",
    visitors: 1900,
  },
};

export default function VisitorsBoardDemo() {
  return (
    <VisitorsBoard
      accent="oklch(0.699 0.226 351.9)"
      caption="Last 12 months, as of 1 Dec 2026, counted by Plausible"
      kicker="People who visited"
      note={`people stopped by jiaweing.com, about ${shortCount(STATS.peak.visitors)} of them in ${STATS.peak.month}`}
      rows={[
        { label: "Visits", value: shortCount(STATS.visits) },
        { label: "Pageviews", value: shortCount(STATS.pageviews) },
        { label: "Sent by Google", value: shortCount(STATS.google) },
      ]}
      title="The site"
      value={shortCount(STATS.visitors)}
    >
      <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 font-bold leading-snug">
        <span className="basis-full font-semibold text-muted-foreground text-xs uppercase tracking-widest">
          Most read
        </span>
        <Link
          className="underline decoration-2 underline-offset-4"
          href={STATS.top.path}
        >
          {STATS.top.title}
        </Link>
        <span className="font-medium text-muted-foreground text-sm">
          {shortCount(STATS.top.visitors)} visitors
        </span>
      </p>
    </VisitorsBoard>
  );
}
