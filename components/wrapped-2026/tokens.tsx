"use client";

import { formatDay, MONTH_NAMES, MONTH_SHORT, nf } from "@/lib/format";
import type { CalendarDay } from "@/lib/wrapped-2026-contributions";
import { AI_BILL, CLAUDE_CLOUD, TOKSCALE } from "@/lib/wrapped-2026-data";
import { MonthBars } from "./month-bars";
import {
  type BoardRow,
  ChapterHead,
  Rise,
  Scoreboard,
  type Vars,
} from "./parts";
import { ShareButton } from "./share/share-button";
import { type MapUnit, TileMap } from "./tile-map";
import { TOKEN_DAYS, TOKEN_DAYS_START } from "./token-days";

/* A side quest next to the grind: the AI models. Tokscale counts the tokens
   that went through the coding tools, day by day, so the year gets a second
   tile map, its climb month by month, and how the tokens split. Under the
   count sits the year's AI bill, printed as a till receipt: the coding
   tools Tokscale tracked plus the Claude cloud agents it cannot see, in Jia
   Wei's own figure. */

/** Billions of tokens a month, January to November */
const PER_MONTH: readonly number[] = TOKSCALE.perMonth;

/** 261.7B, 8.97B, 312M */
function abbreviateTokens(n: number) {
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
  amount: abbreviateTokens,
  noun: () => "tokens",
  quiet: "idle",
  loud: "melting",
};

/** The year's days, with a level each from where it falls among the busy
    days: a quarter of them to each step */
const DAYS: CalendarDay[] = (() => {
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

export function Tokens() {
  const max = Math.max(...PER_MONTH);
  const peakMonth = MONTH_NAMES[PER_MONTH.indexOf(max)];
  const stats: BoardRow[] = [
    {
      label: `Busiest day, ${formatDay(TOKSCALE.peak.date)}`,
      value: abbreviateTokens(TOKSCALE.peak.tokens),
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
              {abbreviateTokens(TOKSCALE.tokens2026)}
            </p>
            {/* Billions a month: the climb */}
            <MonthBars
              className="u26-climb"
              describe={(i, b) => `${MONTH_SHORT[i]}: ${b} billion tokens`}
              floor={2}
              label="Tokens a month in 2026"
              max={max}
              values={PER_MONTH}
            />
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

        <AiBill />

        <Rise className="u26-card u26-map-card">
          <TileMap best={BEST} days={DAYS} unit={TOKENS} />
        </Rise>

        <div className="u26-tokens-grid">
          <Scoreboard rows={stats} title="Loadout">
            <ul aria-label="Tools it counted" className="u26-tokens-tools">
              {TOKSCALE.tools.map((tool) => (
                <li className="u26-tag" key={tool}>
                  {tool}
                </li>
              ))}
            </ul>
          </Scoreboard>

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

const dollars = (n: number) => `$${nf.format(n)}`;

/** The bars of the receipt's barcode, thin and thick, from the total's own
    digits so it never changes between renders */
const BARCODE = `${AI_BILL.total}${TOKSCALE.cost2026}${CLAUDE_CLOUD.cost}`
  .split("")
  .map((digit) => 1 + (Number(digit) % 4));

/* The year's AI bill: the total big, and beside it a till receipt with the
   two lines it adds up from */
function AiBill() {
  const total = `$${(AI_BILL.total / 1000).toFixed(1)}K`;
  const perDay = Math.round(AI_BILL.total / AI_BILL.days / 10) * 10;
  return (
    <div className="u26-bill" id="bill">
      <Rise className="u26-bill-head">
        <div className="u26-bill-tags">
          <p className="u26-kicker">Spent on AI in 2026</p>
          <ShareButton label="Share the bill" slug="bill" />
        </div>
        <p className="u26-num u26-bill-big">{total}</p>
        <p className="u26-hand u26-bill-note">
          about ${perDay} a day, all year
        </p>
      </Rise>
      <Rise className="u26-receipt-wrap" delay={120}>
        <div className="u26-receipt">
          <p className="u26-receipt-title">The AI bill</p>
          <p className="u26-receipt-sub">Jia Wei Ng, 2026</p>
          <dl className="u26-receipt-lines">
            <div>
              <dt>
                Coding tools
                <small>
                  {abbreviateTokens(TOKSCALE.tokens2026)} tokens, tracked by
                  Tokscale
                </small>
              </dt>
              <dd className="u26-num">{dollars(TOKSCALE.cost2026)}</dd>
            </div>
            <div>
              <dt>
                Claude cloud agents
                <small>my own count, which Tokscale cannot see</small>
              </dt>
              <dd className="u26-num">{dollars(CLAUDE_CLOUD.cost)}</dd>
            </div>
            <div className="u26-receipt-total">
              <dt>Total</dt>
              <dd className="u26-num">{dollars(AI_BILL.total)}</dd>
            </div>
          </dl>
          <p aria-hidden="true" className="u26-receipt-code">
            {BARCODE.map((width, i) => {
              const vars: Vars = { "--w": `${width}px` };
              // biome-ignore lint/suspicious/noArrayIndexKey: a fixed pattern
              return <i key={i} style={vars} />;
            })}
          </p>
          <p className="u26-receipt-foot">thank you, see you in 2027</p>
        </div>
      </Rise>
    </div>
  );
}
