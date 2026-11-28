import type { ReactNode } from "react";
import { BUILDS, type Build } from "@/lib/wrapped-2026-data";
import { Rise, type Vars } from "./parts";

/* The standout builds of 2026: a short, picked shelf instead of every repo.
   Each card has a little screen-printed glyph, the name, one line on what
   it is, and where to find it. 2025 Wrapped counted startups, so the shelf
   opens with that callback. */

const S = {
  stroke: "var(--ink)",
  strokeWidth: 3.5,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};

const ART: Record<Build["art"], ReactNode> = {
  // An eye on a screen: capture
  eye: (
    <g {...S}>
      <rect fill="var(--paper-3)" height="54" rx="8" width="84" x="18" y="14" />
      <path d="M34 41 Q60 18 86 41 Q60 64 34 41Z" fill="var(--build)" />
      <circle cx="60" cy="41" fill="var(--ink)" r="8" />
      <path d="M48 80 h24" />
    </g>
  ),
  // A cursor and a pointing hand: desktop control
  hand: (
    <g {...S}>
      <rect fill="var(--paper-3)" height="58" rx="8" width="88" x="16" y="10" />
      <path
        d="M40 26 L40 58 L49 50 L56 64 L62 61 L55 47 L67 47Z"
        fill="var(--build)"
      />
      <circle cx="84" cy="28" fill="var(--build)" r="6" />
      <path d="M78 52 h12" />
    </g>
  ),
  // Stacked memory blocks: a memory layer
  brain: (
    <g {...S}>
      <rect fill="var(--build)" height="18" rx="5" width="70" x="25" y="56" />
      <rect fill="var(--paper-3)" height="18" rx="5" width="70" x="25" y="34" />
      <rect fill="var(--build)" height="18" rx="5" width="70" x="25" y="12" />
      <path d="M36 21 h12 M36 43 h20 M36 65 h14" />
    </g>
  ),
  // A crescent moon over a short list: a catalog you read at night
  night: (
    <g {...S}>
      <path
        d="M44 10 A22 22 0 1 0 66 40 A17 17 0 1 1 44 10Z"
        fill="var(--build)"
      />
      <path d="M88 14 v10 M83 19 h10 M100 34 v6 M97 37 h6" />
      <rect fill="var(--paper-3)" height="26" rx="6" width="64" x="44" y="50" />
      <path d="M54 59 h26 M54 67 h40" />
    </g>
  ),
  // A fan of .md cards: skills
  skills: (
    <g {...S}>
      <rect
        fill="var(--paper-3)"
        height="52"
        rx="6"
        transform="rotate(-12 40 44)"
        width="38"
        x="21"
        y="18"
      />
      <rect fill="var(--build)" height="52" rx="6" width="38" x="41" y="14" />
      <rect
        fill="var(--paper-3)"
        height="52"
        rx="6"
        transform="rotate(12 80 44)"
        width="38"
        x="61"
        y="18"
      />
      <path d="M50 30 h20 M50 40 h14 M50 50 h18" />
    </g>
  ),
  // Speech bubbles: chats
  chat: (
    <g {...S}>
      <path
        d="M14 18 h54 a8 8 0 0 1 8 8 v22 a8 8 0 0 1 -8 8 h-30 l-12 10 v-10 h-12 a8 8 0 0 1 -8 -8 v-22 a8 8 0 0 1 8 -8Z"
        fill="var(--build)"
      />
      <path
        d="M58 40 h40 a8 8 0 0 1 8 8 v16 a8 8 0 0 1 -8 8 h-8 v9 l-11 -9 h-21 a8 8 0 0 1 -8 -8 v-16 a8 8 0 0 1 8 -8Z"
        fill="var(--paper-3)"
      />
      <path d="M26 32 h30 M26 42 h18 M70 56 h22" />
    </g>
  ),
  // A torii gate: Torii
  gate: (
    <g {...S}>
      <path d="M12 18 Q60 8 108 18 L106 28 Q60 20 14 28Z" fill="var(--build)" />
      <rect fill="var(--build)" height="9" rx="3" width="80" x="20" y="36" />
      <rect fill="var(--paper-3)" height="44" rx="3" width="10" x="30" y="30" />
      <rect fill="var(--paper-3)" height="44" rx="3" width="10" x="80" y="30" />
    </g>
  ),
  // A server rack: game servers
  server: (
    <g {...S}>
      <rect fill="var(--paper-3)" height="20" rx="5" width="76" x="22" y="10" />
      <rect fill="var(--build)" height="20" rx="5" width="76" x="22" y="32" />
      <rect fill="var(--paper-3)" height="20" rx="5" width="76" x="22" y="54" />
      <circle cx="84" cy="20" fill="var(--lime)" r="3.5" />
      <circle cx="84" cy="42" fill="var(--ink)" r="3.5" />
      <circle cx="84" cy="64" fill="var(--lime)" r="3.5" />
      <path d="M32 20 h24 M32 42 h24 M32 64 h24" />
    </g>
  ),
  // A phone with a stock tick: a stock watcher
  phone: (
    <g {...S}>
      <rect fill="var(--paper-3)" height="70" rx="10" width="40" x="40" y="6" />
      <rect fill="var(--build)" height="44" rx="5" width="28" x="46" y="16" />
      <path d="M53 38 l6 6 l10 -12" fill="none" />
      <path d="M56 68 h8" />
    </g>
  ),
};

function BuildCard({ build, index }: { build: Build; index: number }) {
  const vars: Vars = { "--build": build.ink };
  return (
    <Rise as="li" className="u26-build" delay={(index % 3) * 90} style={vars}>
      <a
        className="u26-card u26-build-card"
        href={build.href}
        rel="noopener noreferrer"
        target="_blank"
      >
        <span aria-hidden="true" className="u26-build-art">
          <svg aria-hidden="true" viewBox="0 0 120 84">
            {ART[build.art]}
          </svg>
        </span>
        <span className="u26-build-tags">
          {build.tags.map((t) => (
            <span className="u26-build-tag" key={t}>
              {t}
            </span>
          ))}
          {build.stat ? (
            <span className="u26-build-tag u26-build-tag--stat">
              {build.stat}
            </span>
          ) : null}
        </span>
        <span className="u26-display u26-build-name">{build.name}</span>
        <span className="u26-build-line">{build.line}</span>
        <span className="u26-build-go">
          {build.go} <span aria-hidden="true">↗</span>
        </span>
      </a>
    </Rise>
  );
}

export function Builds() {
  return (
    <div className="u26-builds" id="builds">
      <Rise className="u26-builds-head">
        <h3 className="u26-display u26-builds-title">Standout builds</h3>
        <p className="u26-builds-lede">
          <span className="u26-hand u26-builds-then">
            2025: 5 startups built, 2 gave up, 3 in progress.
          </span>{" "}
          In 2026 Ryu and Backstage went out to the world, and these came out of
          the same crate.
        </p>
      </Rise>
      <ul className="u26-build-grid">
        {BUILDS.map((b, i) => (
          <BuildCard build={b} index={i} key={b.id} />
        ))}
      </ul>
    </div>
  );
}
