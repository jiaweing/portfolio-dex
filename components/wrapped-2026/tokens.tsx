"use client";

import { CLAUDE_CLOUD, TOKSCALE } from "@/lib/wrapped-2026-data";
import { type MapUnit, TileMap } from "./grind";
import { ChapterHead, Rise, type Vars } from "./parts";
import { TOKEN_DAYS, TOKEN_DAYS_START } from "./token-days";
import type { Day } from "./types";

/* A side quest next to the grind: the AI models. Tokscale counts the tokens
   that went through the coding tools, day by day, so the year gets a second
   tile map, its climb month by month, and how the tokens split. Beside it,
   kept apart and never added in, the Claude cloud agents Tokscale cannot
   see, in Jia Wei's own figure. */

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
];

const nf = new Intl.NumberFormat("en-US");
/** Billions of tokens a month, January to November */
const PER_MONTH: readonly number[] = TOKSCALE.perMonth;

/** 261.7B, 8.97B, 312M */
function compact(n: number) {
  if (n >= 1e11) {
    return `${(n / 1e9).toFixed(1)}B`;
  }
  if (n >= 1e9) {
    return `${(n / 1e9).toFixed(2)}B`;
  }
  if (n >= 1e6) {
    return `${Math.round(n / 1e6)}M`;
  }
  return nf.format(n);
}

const TOKENS: MapUnit = {
  amount: compact,
  noun: () => "tokens",
  quiet: "idle",
  loud: "melting",
};

/** The year's days, with a level each from where it falls among the busy
    days: a quarter of them to each step */
const DAYS: Day[] = (() => {
  const start = new Date(`${TOKEN_DAYS_START}T00:00:00Z`).getTime();
  const busy = TOKEN_DAYS.filter((v) => v > 0).sort((a, b) => a - b);
  const cut = [0.25, 0.5, 0.75].map(
    (q) => busy[Math.floor(q * (busy.length - 1))]
  );
  return TOKEN_DAYS.map((millions, i) => {
    const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
    const level =
      millions <= 0 ? 0 : 1 + cut.filter((c) => millions > c).length;
    return { date, count: millions * 1e6, level };
  });
})();
const BEST = DAYS.reduce((a, b) => (b.count > a.count ? b : a));

function formatDay(date: string) {
  const [, m, d] = date.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}`;
}

/** Billions a month: the climb */
function Climb() {
  const max = Math.max(...PER_MONTH);
  const peak = PER_MONTH.indexOf(max);
  return (
    <ol aria-label="Tokens a month in 2026" className="u26-climb">
      {PER_MONTH.map((b, i) => {
        const vars: Vars = {
          "--h": `${Math.max(2, (b / max) * 100)}%`,
          "--i": i,
        };
        return (
          <li
            aria-label={`${MONTHS[i]}: ${b} billion tokens`}
            data-peak={i === peak}
            key={MONTHS[i]}
            style={vars}
          >
            <i aria-hidden="true" />
            <span aria-hidden="true">{MONTHS[i][0]}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function Tokens() {
  const max = Math.max(...PER_MONTH);
  const peakMonth = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
  ][PER_MONTH.indexOf(max)];
  const stats: { label: string; value: string; word?: boolean }[] = [
    {
      label: `Busiest day, ${formatDay(TOKSCALE.peak.date)}`,
      value: compact(TOKSCALE.peak.tokens),
    },
    {
      label: "Days with AI in the loop",
      value: nf.format(TOKSCALE.activeDays2026),
    },
    {
      label: "Sessions, all-time",
      value: nf.format(TOKSCALE.sessionsAllTime),
    },
    { label: "Models tried", value: nf.format(TOKSCALE.models) },
    { label: "Favourite model", value: TOKSCALE.favoriteModel, word: true },
  ];

  return (
    <section
      aria-labelledby="tokens-title"
      className="u26-band u26-band--alt u26-tokens u26-dots"
      id="tokens"
    >
      <div className="u26-wrap">
        <ChapterHead
          day="Side quest"
          id="tokens-title"
          share="tokens"
          title="Tokens burned"
        >
          The other half of the grind ran through AI coding tools, and Tokscale
          kept count.
        </ChapterHead>

        <div className="u26-grind-top">
          <Rise className="u26-xp">
            <p className="u26-kicker">Tokens in 2026</p>
            <p className="u26-num u26-xp-big u26-tokens-big">
              {compact(TOKSCALE.tokens2026)}
            </p>
            <Climb />
            <p className="u26-hand u26-climb-note">
              from {PER_MONTH[0]}B in January to {max.toFixed(1)}B in{" "}
              {peakMonth}
            </p>
          </Rise>
          <Rise className="u26-times u26-tokens-rank" delay={120}>
            <span className="u26-times-burst" />
            <p className="u26-num u26-times-big">#{TOKSCALE.rank}</p>
            <p className="u26-hand u26-times-note">on Tokscale</p>
          </Rise>
        </div>

        <Rise className="u26-card u26-map-card">
          <TileMap best={BEST} days={DAYS} unit={TOKENS} />
        </Rise>

        <div className="u26-tokens-grid">
          <Rise className="u26-board">
            <p className="u26-display u26-board-title">Loadout</p>
            <dl>
              {stats.map((row) => (
                <div className="u26-board-row" key={row.label}>
                  <dt>{row.label}</dt>
                  <i aria-hidden="true" />
                  <dd className={row.word ? "u26-board-word" : "u26-num"}>
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
            <ul aria-label="Tools it counted" className="u26-tokens-tools">
              {TOKSCALE.tools.map((tool) => (
                <li className="u26-tag" key={tool}>
                  {tool}
                </li>
              ))}
            </ul>
          </Rise>

          <Rise className="u26-card u26-mix" delay={120}>
            <p className="u26-kicker">Where the tokens went</p>
            <p className="u26-mix-head">
              <b className="u26-num">{TOKSCALE.mix[0].share}%</b> of them were
              cache reads: the same context, read again and again.
            </p>
            <div aria-hidden="true" className="u26-mix-bar">
              {TOKSCALE.mix.map((part, i) => {
                const vars: Vars = {
                  "--w": `${Math.max(part.share, 0.8)}%`,
                  "--i": i,
                };
                return <i key={part.label} style={vars} />;
              })}
            </div>
            <ul className="u26-mix-key">
              {TOKSCALE.mix.map((part, i) => {
                const vars: Vars = { "--i": i };
                return (
                  <li key={part.label} style={vars}>
                    <i aria-hidden="true" />
                    {part.label} <b className="u26-num">{part.share}%</b>
                  </li>
                );
              })}
            </ul>
          </Rise>
        </div>

        <div className="u26-meters">
          <Rise className="u26-card u26-meter">
            <p className="u26-kicker">Tracked by Tokscale, 2026</p>
            <p className="u26-num u26-meter-big">
              ${(TOKSCALE.cost2026 / 1000).toFixed(1)}K
            </p>
            <p className="u26-meter-line">
              of usage, {compact(TOKSCALE.tokens2026)} tokens across the coding
              tools
            </p>
            <p className="u26-dim u26-meter-small">
              {compact(TOKSCALE.tokensAllTime)} tokens and $
              {(TOKSCALE.costAllTime / 1000).toFixed(2)}K all-time, since
              October 2025
            </p>
          </Rise>
          <Rise className="u26-card u26-meter u26-meter--cloud" delay={120}>
            <p className="u26-kicker">Claude cloud agents</p>
            <p className="u26-num u26-meter-big">
              ${nf.format(CLAUDE_CLOUD.cost)}
            </p>
            <p className="u26-meter-line">
              across {CLAUDE_CLOUD.accounts} Claude for Startups accounts
            </p>
            <p className="u26-dim u26-meter-small">
              My own count. Tokscale cannot see these, so the two are kept
              apart, not added up.
            </p>
          </Rise>
        </div>

        <p className="u26-tokens-link">
          <a
            className="u26-btn"
            href={TOKSCALE.href}
            rel="noopener noreferrer"
            target="_blank"
          >
            See it on Tokscale <span aria-hidden="true">↗</span>
          </a>
          <span className="u26-dim">read on {TOKSCALE.readOn}</span>
        </p>
      </div>
    </section>
  );
}
