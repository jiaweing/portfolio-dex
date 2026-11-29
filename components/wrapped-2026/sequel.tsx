"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  CODE_STATS,
  FIRSTS,
  LAST_YEAR,
  MILESTONES,
  PROMISES,
} from "@/lib/wrapped-2026-data";
import { ChapterHead, Delta, Rise, useSeen, type Vars } from "./parts";
import type { SocialSeries } from "./types";

/* Chapter 6: the sequel. 2025 Wrapped was the first one, so this chapter
   holds the year up against it: a board that flips between the two years,
   the promises 2025 made and how they went, and the things that happened
   for the first time. Every 2025 number is the one 2025 printed or the one
   GitHub counts for that year. */

const nf = new Intl.NumberFormat("en-US");

interface Row {
  label: string;
  was: number;
  now: number;
  mode?: "times" | "plus";
  ink: string;
}

function Versus({ rows }: { rows: Row[] }) {
  const [year, setYear] = useState<2025 | 2026>(2025);
  const [ref, seen] = useSeen<HTMLDivElement>(0.45);
  const touched = useRef(false);

  // It plays the jump once by itself, the first time it is seen
  useEffect(() => {
    if (!seen) {
      return;
    }
    const id = window.setTimeout(() => {
      if (!touched.current) {
        setYear(2026);
      }
    }, 900);
    return () => window.clearTimeout(id);
  }, [seen]);

  const pick = (y: 2025 | 2026) => {
    touched.current = true;
    setYear(y);
  };

  return (
    <Rise className="u26-card u26-versus">
      <div className="u26-versus-head" ref={ref}>
        <h3 className="u26-display u26-versus-title">Then and now</h3>
        <fieldset className="u26-versus-switch" data-year={year}>
          <legend className="sr-only">Show the year</legend>
          <i aria-hidden="true" />
          {([2025, 2026] as const).map((y) => (
            <button
              aria-pressed={year === y}
              key={y}
              onClick={() => pick(y)}
              type="button"
            >
              {y}
            </button>
          ))}
        </fieldset>
      </div>
      <ul className="u26-versus-rows" data-year={year}>
        {rows.map((row) => {
          const value = year === 2026 ? row.now : row.was;
          const top = Math.max(row.now, row.was, 1);
          const vars: Vars = {
            "--w": `${Math.max(1.5, (value / top) * 100)}%`,
            "--bar": row.ink,
          };
          return (
            <li key={row.label} style={vars}>
              <span className="u26-versus-label">{row.label}</span>
              <span className="u26-versus-bar">
                <i />
              </span>
              <b className="u26-num u26-versus-value">{nf.format(value)}</b>
              <Delta mode={row.mode} now={row.now} then={row.was} />
            </li>
          );
        })}
      </ul>
      <p className="u26-versus-note u26-dim">
        Pull requests and commits are public only. Most of the work is in
        private repos.
      </p>
    </Rise>
  );
}

function Promises() {
  return (
    <div className="u26-promises">
      <h3 className="u26-display u26-sequel-sub">What 2025 promised</h3>
      <ol className="u26-promise-grid">
        {PROMISES.map((p, i) => {
          const body = (
            <>
              <div className="u26-promise-then">
                <p className="u26-kicker">2025 Wrapped said</p>
                {p.saidStat ? (
                  <p className="u26-num u26-promise-stat">{p.saidStat}</p>
                ) : null}
                <p className="u26-hand u26-promise-said">
                  &ldquo;{p.said}&rdquo;
                </p>
                {p.saidNote ? (
                  <p className="u26-promise-note u26-dim">{p.saidNote}</p>
                ) : null}
              </div>
              <div className="u26-promise-now">
                <p className="u26-kicker">2026</p>
                <p className="u26-promise-did">{p.did}</p>
              </div>
              <span aria-hidden="true" className="u26-display u26-stamp">
                {p.stamp}
              </span>
            </>
          );
          return (
            <Rise
              as="li"
              className="u26-card u26-promise"
              delay={i * 110}
              key={p.id}
            >
              {p.href ? (
                <a
                  className="u26-promise-link"
                  href={p.href}
                  {...(p.href.startsWith("http")
                    ? { rel: "noopener noreferrer", target: "_blank" }
                    : {})}
                >
                  {body}
                </a>
              ) : (
                body
              )}
            </Rise>
          );
        })}
      </ol>
    </div>
  );
}

const FIRST_INKS = [
  "var(--amber)",
  "var(--pink)",
  "var(--cyan)",
  "var(--lime)",
  "var(--magenta)",
  "var(--green)",
  "var(--indigo)",
];

function Firsts() {
  const firsts = FIRSTS.map((id) => MILESTONES.find((m) => m.id === id)).filter(
    (m) => m !== undefined
  );
  return (
    <div className="u26-firsts">
      <div className="u26-firsts-head">
        <h3 className="u26-display u26-sequel-sub">New in 2026</h3>
        <p className="u26-hand u26-firsts-note">none of these were in 2025</p>
      </div>
      <ul className="u26-first-grid">
        {firsts.map((m, i) => {
          const vars: Vars = { "--first": FIRST_INKS[i % FIRST_INKS.length] };
          return (
            <Rise as="li" delay={i * 70} key={m.id} style={vars}>
              <span className="u26-first-badge">
                {m.icon ? (
                  <Image
                    alt=""
                    className={m.invertDark ? "u26-invert" : undefined}
                    height={26}
                    src={m.icon}
                    width={26}
                  />
                ) : (
                  <i aria-hidden="true" className="u26-first-gem" />
                )}
              </span>
              <span className="u26-first-text">
                <span className="u26-kicker">{m.kicker}</span>
                <b>{m.title}</b>
              </span>
              <span aria-hidden="true" className="u26-first-new">
                New
              </span>
            </Rise>
          );
        })}
      </ul>
    </div>
  );
}

export function Sequel({
  contributions,
  postTotal,
  postTotalLast,
  social,
}: {
  contributions: number;
  postTotal: number;
  postTotalLast: number;
  social: SocialSeries[];
}) {
  const followers = social.reduce((sum, s) => sum + (s.values.at(-1) ?? 0), 0);
  const rows: Row[] = [
    {
      label: "GitHub contributions",
      was: CODE_STATS.contributions2025,
      now: contributions,
      ink: "var(--lime)",
    },
    {
      label: "Blog posts",
      was: postTotalLast,
      now: postTotal,
      ink: "var(--pink)",
    },
    {
      label: "Public pull requests",
      was: LAST_YEAR.pullRequests,
      now: CODE_STATS.pullRequests,
      ink: "var(--cyan)",
    },
    {
      label: "Public commits",
      was: LAST_YEAR.commits,
      now: CODE_STATS.commits,
      ink: "var(--amber)",
    },
    {
      label: "Issues",
      was: LAST_YEAR.issues,
      now: CODE_STATS.issues,
      ink: "var(--magenta)",
    },
    {
      label: "DropDrawer stars",
      was: LAST_YEAR.dropDrawerStars,
      now: CODE_STATS.dropDrawerStars,
      mode: "plus",
      ink: "var(--indigo)",
    },
    {
      label: "Followers across channels",
      was: LAST_YEAR.followers,
      now: followers,
      ink: "var(--green)",
    },
  ];

  return (
    <section
      aria-labelledby="sequel-title"
      className="u26-band u26-band--alt u26-sequel u26-dots"
      id="sequel"
    >
      <div className="u26-wrap">
        <ChapterHead
          day="Chapter 6"
          id="sequel-title"
          share="sequel"
          title="The sequel"
        >
          2025 Wrapped was the first one. This year is held up against it: what
          grew, what it promised, and what happened for the first time.
        </ChapterHead>
        <Versus rows={rows} />
        <Promises />
        <Firsts />
      </div>
    </section>
  );
}
