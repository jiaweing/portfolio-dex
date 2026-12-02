import Link from "next/link";
import { getSiteStats } from "@/lib/plausible";
import { shortCount } from "@/lib/site-stats-format";
import { type BoardRow, Rise, Scoreboard } from "./parts";

/* The people who came to the site, from Plausible: one big number and a
   scoreboard of the rest. Server only, so it can read the numbers (saved,
   or live when the server holds the keys). Sits in the Now live chapter. */

export async function Visitors() {
  const s = await getSiteStats();
  const rows: BoardRow[] = [
    { label: "Visits", value: shortCount(s.visits) },
    { label: "Pageviews", value: shortCount(s.pageviews) },
    { label: "Average visit", value: `${s.visitSeconds}s` },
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
