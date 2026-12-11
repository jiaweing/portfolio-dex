import { lehmer } from "@/registry/jiaweing/hero-scene/hero-scene-clouds";

/* The mountain of the hero scene: envelopes piled into a hill, with a desk
   built on its summit. */

const ENV_KINDS = ["a", "b", "c", "a", "b", "d", "a", "s"] as const;
const PLAIN_KINDS = ["a", "b", "c", "d"] as const;

interface Envelope {
  x: number;
  y: number;
  r: number;
  k: (typeof ENV_KINDS)[number];
  s: number;
}

// The pile: rows of envelopes inside a hill, smaller toward the summit
function pile(): Envelope[] {
  const rand = lehmer(2026);
  const out: Envelope[] = [];
  for (let y = 176; y <= 560; y += 23) {
    const t = (y - 150) / 410;
    const half = 64 + 330 * t ** 0.78;
    const step = 34 + t * 10;
    for (let x = 400 - half + 14; x <= 400 + half - 14; x += step) {
      out.push({
        x: x + (rand() - 0.5) * 16,
        y: y + (rand() - 0.5) * 12,
        r: (rand() - 0.5) * 58,
        k: ENV_KINDS[Math.floor(rand() * ENV_KINDS.length)] ?? "a",
        s: 0.82 + t * 0.34,
      });
    }
  }
  return out;
}

const PILE = pile();

function EnvelopeDefs({ id }: { id: string }) {
  return (
    <defs>
      {PLAIN_KINDS.map((k) => (
        <g id={`${id}-env-${k}`} key={k}>
          <rect
            className={`hs-env hs-env-${k}`}
            height="32"
            rx="2"
            width="48"
            x="-24"
            y="-16"
          />
          <path className="hs-env-flap" d="M-24 -16 L0 4 L24 -16" />
        </g>
      ))}
      {/* The odd one with a stamp on it */}
      <g id={`${id}-env-s`}>
        <rect
          className="hs-env hs-env-a"
          height="32"
          rx="2"
          width="48"
          x="-24"
          y="-16"
        />
        <path className="hs-env-flap" d="M-24 -16 L0 4 L24 -16" />
        <rect className="hs-env-stamp" height="9" width="9" x="11" y="3" />
      </g>
      <linearGradient id={`${id}-flag-foil`} x1="0" x2="1" y1="0" y2="0.3">
        <stop offset="0" stopColor="var(--hs-amber)" />
        <stop offset="0.2" stopColor="var(--hs-pink)" />
        <stop offset="0.4" stopColor="var(--hs-magenta)" />
        <stop offset="0.55" stopColor="var(--hs-indigo)" />
        <stop offset="0.7" stopColor="var(--hs-cyan)" />
        <stop offset="0.85" stopColor="var(--hs-green)" />
        <stop offset="1" stopColor="var(--hs-lime)" />
      </linearGradient>
    </defs>
  );
}

// The desk on the summit: two screens, two towers that never sleep, someone
// at work seen from behind, and a flag
function Summit({ id, flagImage }: { id: string; flagImage?: string }) {
  return (
    <g>
      {/* Flag */}
      <rect className="hs-ink" height="118" rx="2" width="5" x="304" y="34" />
      <circle className="hs-ink" cx="306.5" cy="32" r="5" />
      <g className="hs-flag">
        <path
          d="M304 40 C286 34 270 48 250 42 C240 39 232 41 226 44 L232 62 L224 82 C234 78 244 80 254 83 C272 88 288 76 304 82Z"
          fill={`url(#${id}-flag-foil)`}
          stroke="var(--hs-ink)"
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
        {flagImage ? (
          <image height="26" href={flagImage} width="26" x="255" y="48" />
        ) : null}
      </g>

      {/* Towers */}
      <g>
        <rect
          className="hs-ink"
          height="50"
          rx="3"
          width="24"
          x="474"
          y="102"
        />
        <rect
          className="hs-ink"
          height="42"
          rx="3"
          width="22"
          x="502"
          y="110"
        />
        <circle
          className="hs-led"
          cx="486"
          cy="112"
          fill="var(--hs-lime)"
          r="3"
        />
        <circle
          className="hs-led hs-led-b"
          cx="513"
          cy="120"
          fill="var(--hs-pink)"
          r="3"
        />
        <path
          d="M480 124h12M480 131h12M480 138h12M508 131h10M508 138h10"
          stroke="var(--hs-ink-3)"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </g>

      {/* Screens */}
      <g>
        <rect
          fill="var(--hs-cyan)"
          height="40"
          rx="4"
          stroke="var(--hs-ink)"
          strokeWidth="3"
          width="58"
          x="340"
          y="80"
        />
        <rect
          fill="var(--hs-lime)"
          height="40"
          rx="4"
          stroke="var(--hs-ink)"
          strokeWidth="3"
          width="58"
          x="404"
          y="80"
        />
        <g fill="var(--hs-ink)">
          <rect
            className="hs-screen-line"
            height="3"
            width="30"
            x="347"
            y="89"
          />
          <rect height="3" width="18" x="347" y="96" />
          <rect
            className="hs-screen-line"
            height="3"
            width="38"
            x="347"
            y="103"
          />
          <rect height="3" width="26" x="411" y="89" />
          <rect
            className="hs-screen-line"
            height="3"
            width="40"
            x="411"
            y="96"
          />
          <rect height="3" width="14" x="411" y="103" />
        </g>
        <rect className="hs-ink" height="12" width="6" x="366" y="120" />
        <rect className="hs-ink" height="12" width="6" x="430" y="120" />
      </g>

      {/* Desk */}
      <rect className="hs-ink" height="9" rx="2" width="150" x="326" y="131" />
      <rect className="hs-ink" height="26" width="7" x="334" y="138" />
      <rect className="hs-ink" height="26" width="7" x="461" y="138" />

      {/* Someone at work, from behind, in a chair */}
      <g>
        <rect
          fill="var(--hs-ink-3)"
          height="52"
          rx="10"
          stroke="var(--hs-ink)"
          strokeWidth="2.5"
          width="50"
          x="376"
          y="112"
        />
        <path
          className="hs-ink"
          d="M382 162 C382 132 388 122 401 122 C414 122 420 132 420 162Z"
        />
        <circle className="hs-ink" cx="401" cy="106" r="14" />
        {/* Headphones */}
        <path
          d="M386 106 C386 86 416 86 416 106"
          fill="none"
          stroke="var(--hs-pink)"
          strokeLinecap="round"
          strokeWidth="4"
        />
        <rect
          fill="var(--hs-pink)"
          height="13"
          rx="3"
          width="7"
          x="382"
          y="101"
        />
        <rect
          fill="var(--hs-pink)"
          height="13"
          rx="3"
          width="7"
          x="413"
          y="101"
        />
      </g>
    </g>
  );
}

interface MountainProps {
  /** Names the envelope shapes and the flag's foil, so two scenes never clash */
  id: string;
  /** A small picture printed on the flag */
  flagImage?: string;
}

/** The hill of envelopes with the desk on top */
function Mountain({ id, flagImage }: MountainProps) {
  return (
    <svg
      aria-hidden="true"
      className="hs-mountain"
      focusable="false"
      viewBox="0 0 800 560"
    >
      <EnvelopeDefs id={id} />
      <path
        className="hs-base"
        d="M-10 562 C80 470 190 330 300 214 C330 180 356 162 400 162 C444 162 470 180 500 214 C610 330 720 470 810 562Z"
      />
      {PILE.map((e) => (
        <use
          href={`#${id}-env-${e.k}`}
          key={`${e.x.toFixed(1)}-${e.y.toFixed(1)}`}
          transform={`translate(${e.x.toFixed(1)} ${e.y.toFixed(1)}) rotate(${e.r.toFixed(1)}) scale(${e.s.toFixed(2)})`}
        />
      ))}
      <Summit flagImage={flagImage} id={id} />
    </svg>
  );
}

export { Mountain };
