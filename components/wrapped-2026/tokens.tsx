"use client";

import { nf } from "@/lib/format";
import { AI_BILL, TOKSCALE } from "@/lib/wrapped-2026-data";
import { ChapterHead, Rise } from "./parts";
import { ShareButton } from "./share/share-button";

/* A side quest next to the grind: the AI models, told in totals only. One
   big number for the tokens, and three beside it: what the year's AI cost
   (the coding tools Tokscale tracked plus the Claude cloud agents it cannot
   see), how many days had AI in the loop, and where that puts Jia Wei on
   Tokscale. The day by day map, the monthly climb and the receipt are gone:
   a reader takes in four numbers, not forty. */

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

export function Tokens() {
  const spent = `$${(AI_BILL.total / 1000).toFixed(1)}K`;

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
          The other half of the grind ran through AI.
        </ChapterHead>

        <Rise className="u26-totals-lead">
          <p className="u26-kicker">Tokens in 2026</p>
          <p className="u26-num u26-xp-big u26-totals-big">
            {abbreviateTokens(TOKSCALE.tokens2026)}
          </p>
        </Rise>

        <ul className="u26-totals">
          <Rise as="li" className="u26-total u26-total--spend" delay={80}>
            <span className="u26-total-anchor" id="bill" />
            <p className="u26-kicker">Spent on AI</p>
            <p className="u26-num u26-total-big">{spent}</p>
            <ShareButton label="Share the bill" slug="bill" />
          </Rise>
          <Rise as="li" className="u26-total" delay={160}>
            <p className="u26-kicker">Days with AI</p>
            <p className="u26-num u26-total-big">
              {nf.format(TOKSCALE.activeDays2026)}
            </p>
          </Rise>
          <Rise as="li" className="u26-total" delay={240}>
            <p className="u26-kicker">On Tokscale</p>
            <p className="u26-num u26-total-big">#{TOKSCALE.rank}</p>
            <a
              className="u26-total-link"
              href={TOKSCALE.href}
              rel="noopener noreferrer"
              target="_blank"
            >
              See it <span aria-hidden="true">↗</span>
            </a>
          </Rise>
        </ul>
      </div>
    </section>
  );
}
