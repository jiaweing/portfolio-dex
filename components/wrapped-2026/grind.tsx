"use client";

import { useMemo } from "react";
import { formatDay, nf } from "@/lib/format";
import type { CalendarDay } from "@/lib/wrapped-2026-contributions";
import { CODE_STATS, GITHUB_PROFILE, LAST_YEAR } from "@/lib/wrapped-2026-data";
import { summarise } from "./days";
import { ChapterHead, CountUp, Delta, Rise, type Vars } from "./parts";
import { TileMap } from "./tile-map";

/* Chapter 3: GitHub. The year's calendar is laid out like a tile map, the best
   day gets a flag, and the rest reads like the scoreboard at the end of a
   match. Streaks and active days are worked out from the calendar itself. */

export function Grind({ days }: { days: CalendarDay[] }) {
  const { best, longest, active, total } = useMemo(
    () => summarise(days),
    [days]
  );
  const contributions = total || CODE_STATS.contributionsFallback;
  const last = CODE_STATS.contributions2025;
  const times = (contributions / last).toFixed(1);
  const lastBar: Vars = { "--w": `${(last / contributions) * 100}%` };

  const board: {
    label: string;
    value: string;
    was?: [number, number];
    /** Small counts read better as "+16" than as "1.1x" */
    plus?: boolean;
  }[] = [
    {
      label: "Public pull requests",
      value: nf.format(CODE_STATS.pullRequests),
      was: [CODE_STATS.pullRequests, LAST_YEAR.pullRequests],
    },
    {
      label: "Issues",
      value: nf.format(CODE_STATS.issues),
      was: [CODE_STATS.issues, LAST_YEAR.issues],
    },
    {
      label: "Public commits",
      value: nf.format(CODE_STATS.commits),
      was: [CODE_STATS.commits, LAST_YEAR.commits],
    },
    { label: "New repos at A Major", value: nf.format(CODE_STATS.amajorRepos) },
    {
      label: "My repos, private ones too",
      value: nf.format(GITHUB_PROFILE.repos),
      was: [GITHUB_PROFILE.repos, GITHUB_PROFILE.reposLast],
      plus: true,
    },
    {
      label: "New repos of my own this year",
      value: nf.format(GITHUB_PROFILE.reposCreated2026),
    },
    {
      label: "Repos I starred",
      value: nf.format(GITHUB_PROFILE.starsGiven),
      was: [GITHUB_PROFILE.starsGiven, GITHUB_PROFILE.starsGivenLast],
    },
    {
      label: "Stars on everything I've shipped",
      value: nf.format(GITHUB_PROFILE.starsReceived),
    },
    {
      label: "GitHub followers",
      value: nf.format(GITHUB_PROFILE.followers),
      was: [GITHUB_PROFILE.followers, GITHUB_PROFILE.followersLast],
      plus: true,
    },
    ...(best
      ? [
          {
            label: `Best day, ${formatDay(best.date)}`,
            value: nf.format(best.count),
          },
        ]
      : []),
    ...(longest > 0
      ? [{ label: "Longest streak", value: `${longest} days` }]
      : []),
    ...(active > 0
      ? [{ label: "Days with a contribution", value: nf.format(active) }]
      : []),
  ];

  return (
    <section
      aria-labelledby="grind-title"
      className="u26-band u26-grind"
      id="grind"
    >
      <div className="u26-wrap">
        <ChapterHead
          day="Chapter 3"
          id="grind-title"
          share="grind"
          title="The grind"
        >
          Most of this year was written on GitHub, one contribution at a time.
          Hover or tap the map to walk the year.
        </ChapterHead>

        <div className="u26-grind-top">
          <Rise className="u26-xp">
            <p className="u26-kicker">Contributions in 2026</p>
            <p className="u26-num u26-xp-big">
              <CountUp to={contributions} />
            </p>
            <div className="u26-xp-bars">
              <div className="u26-xp-row">
                <span className="u26-kicker">2026</span>
                <span className="u26-xp-bar u26-xp-bar--now">
                  <i />
                </span>
                <b className="u26-num">{nf.format(contributions)}</b>
              </div>
              <div className="u26-xp-row">
                <span className="u26-kicker">2025</span>
                <span className="u26-xp-bar" style={lastBar}>
                  <i />
                </span>
                <b className="u26-num">{nf.format(last)}</b>
              </div>
            </div>
          </Rise>
          <Rise className="u26-times" delay={120}>
            <span className="u26-times-burst" />
            <p className="u26-num u26-times-big">{times}x</p>
            <p className="u26-hand u26-times-note">last year</p>
          </Rise>
        </div>

        <Rise className="u26-card u26-map-card">
          <TileMap best={best} days={days} />
        </Rise>

        <Rise className="u26-board">
          <p className="u26-display u26-board-title">Scoreboard</p>
          <dl>
            {board.map((row) => (
              <div className="u26-board-row" key={row.label}>
                <dt>
                  {row.label}
                  {row.was ? (
                    <Delta
                      mode={row.plus ? "plus" : "times"}
                      now={row.was[0]}
                      then={row.was[1]}
                    />
                  ) : null}
                </dt>
                <i aria-hidden="true" />
                <dd className="u26-num">{row.value}</dd>
              </div>
            ))}
          </dl>
        </Rise>
      </div>
    </section>
  );
}
