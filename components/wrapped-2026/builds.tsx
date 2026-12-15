import type { ReactNode } from "react";
import { linkTarget } from "@/lib/links";
import { BUILDS, type Build } from "@/lib/wrapped-2026-builds";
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
  // An L plate, a road and a warning sign: theory tests
  road: (
    <g {...S}>
      <path d="M12 78 L44 50 H72 L104 78Z" fill="var(--paper-3)" />
      <path d="M58 55 v5 M58 66 v7" />
      <rect fill="var(--paper-3)" height="30" rx="5" width="30" x="10" y="10" />
      <path d="M20 17 v15 h11" stroke="var(--build)" strokeWidth="5" />
      <path d="M96 44 v34" />
      <path d="M96 8 L114 40 H78Z" fill="var(--build)" />
      <path d="M96 20 v8 M96 34 v0.5" />
    </g>
  ),
  // A whiteboard with a tree on it and a speech bubble: interview practice
  board: (
    <g {...S}>
      <path d="M30 60 l-8 18 M66 60 l8 18" />
      <rect fill="var(--paper-3)" height="50" rx="6" width="76" x="10" y="10" />
      <path d="M32 24 L22 44 M32 24 L42 44" />
      <circle cx="32" cy="24" fill="var(--build)" r="6" />
      <circle cx="22" cy="44" fill="var(--paper-3)" r="6" />
      <circle cx="42" cy="44" fill="var(--build)" r="6" />
      <path d="M56 22 h18 M56 32 h12" />
      <path
        d="M80 40 h28 a6 6 0 0 1 6 6 v16 a6 6 0 0 1 -6 6 h-6 v8 l-9 -8 h-13 a6 6 0 0 1 -6 -6 v-16 a6 6 0 0 1 6 -6Z"
        fill="var(--build)"
      />
      <path d="M86 54 h0.5 M94 54 h0.5 M102 54 h0.5" />
    </g>
  ),
  // A script on a screen with a microphone beside it: a teleprompter
  mic: (
    <g {...S}>
      <rect fill="var(--paper-3)" height="56" rx="8" width="72" x="10" y="12" />
      <path d="M22 28 h40 M22 40 h30 M22 52 h36" />
      <path d="M22 40 h18" stroke="var(--build)" strokeWidth="6" />
      <rect fill="var(--build)" height="30" rx="9" width="18" x="91" y="14" />
      <path d="M86 36 a14 14 0 0 0 28 0 M100 50 v14 M92 66 h16" />
    </g>
  ),
  // A shield with a star on it: a co-op game mode
  shield: (
    <g {...S}>
      <path
        d="M60 8 L94 20 V44 C94 62 78 74 60 80 C42 74 26 62 26 44 V20Z"
        fill="var(--paper-3)"
      />
      <path
        d="M60 26 L65 38 L78 38 L68 46 L72 59 L60 51 L48 59 L52 46 L42 38 L55 38Z"
        fill="var(--build)"
      />
      <path d="M12 70 l10 -10 M108 70 l-10 -10" />
    </g>
  ),
  // An open sketchbook with a pencil: a designer's portfolio
  sketch: (
    <g {...S}>
      <path
        d="M60 18 C46 10 26 10 12 14 V72 C26 68 46 68 60 76Z"
        fill="var(--paper-3)"
      />
      <path
        d="M60 18 C74 10 94 10 108 14 V72 C94 68 74 68 60 76Z"
        fill="var(--build)"
      />
      <path d="M60 18 V76" />
      <path d="M22 34 q10 -8 22 0 M24 48 h20" />
      <path d="M72 58 L96 30 L102 36 L78 64 L70 66Z" fill="var(--paper-3)" />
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
        {...linkTarget(build.href)}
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
