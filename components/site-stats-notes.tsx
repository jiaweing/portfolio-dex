import Link from "next/link";
import type { SiteStats } from "@/lib/plausible";
import { shortCount } from "@/lib/site-stats-format";

/** The sentence under the numbers: the busiest month, what Google sent and
    the most read post */
export function SiteStatsNotes({ stats: s }: { stats: SiteStats }) {
  return (
    <p className="mt-4 text-muted-foreground text-sm leading-relaxed">
      {s.peak.visitors > 0 ? (
        <>
          Busiest in {s.peak.month}, with about{" "}
          <span className="text-foreground tabular-nums">
            {shortCount(s.peak.visitors)}
          </span>{" "}
          visitors.{" "}
        </>
      ) : null}
      {s.google > 0 ? (
        <>
          Google sent{" "}
          <span className="text-foreground tabular-nums">
            {shortCount(s.google)}
          </span>
          .{" "}
        </>
      ) : null}
      {s.topPost.path ? (
        <>
          Most read:{" "}
          <Link
            className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
            href={s.topPost.path}
          >
            {s.topPost.title ?? s.topPost.path}
          </Link>{" "}
          ({shortCount(s.topPost.visitors)}).
        </>
      ) : null}
    </p>
  );
}
