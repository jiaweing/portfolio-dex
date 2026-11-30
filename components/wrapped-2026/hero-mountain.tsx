import { lehmer } from "@/lib/random";

/* The mountain of the key art: 4,100 applications piled into a hill, with
   the desk built on its summit. */

const ENV_KINDS = ["a", "b", "c", "a", "b", "d", "a", "s"] as const;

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
        k: ENV_KINDS[Math.floor(rand() * ENV_KINDS.length)],
        s: 0.82 + t * 0.34,
      });
    }
  }
  return out;
}

const PILE = pile();

function EnvelopeDefs() {
  return (
    <defs>
      {(["a", "b", "c", "d"] as const).map((k) => (
        <g id={`u26-env-${k}`} key={k}>
          <rect
            className={`u26-env u26-env-${k}`}
            height="32"
            rx="2"
            width="48"
            x="-24"
            y="-16"
          />
          <path className="u26-env-flap" d="M-24 -16 L0 4 L24 -16" />
        </g>
      ))}
      {/* The odd one with a stamp on it */}
      <g id="u26-env-s">
        <rect
          className="u26-env u26-env-a"
          height="32"
          rx="2"
          width="48"
          x="-24"
          y="-16"
        />
        <path className="u26-env-flap" d="M-24 -16 L0 4 L24 -16" />
        <rect className="u26-env-stamp" height="9" width="9" x="11" y="3" />
      </g>
      <linearGradient id="u26-flag-foil" x1="0" x2="1" y1="0" y2="0.3">
        <stop offset="0" stopColor="var(--amber)" />
        <stop offset="0.2" stopColor="var(--pink)" />
        <stop offset="0.4" stopColor="var(--magenta)" />
        <stop offset="0.55" stopColor="var(--indigo)" />
        <stop offset="0.7" stopColor="var(--cyan)" />
        <stop offset="0.85" stopColor="var(--green)" />
        <stop offset="1" stopColor="var(--lime)" />
      </linearGradient>
    </defs>
  );
}

// The desk on the summit: two screens, two towers that never sleep, the
// founder from behind, and the A Major flag
function Summit() {
  return (
    <g>
      {/* Flag */}
      <rect className="u26-ink" height="118" rx="2" width="5" x="304" y="34" />
      <circle className="u26-ink" cx="306.5" cy="32" r="5" />
      <g className="u26-flag">
        <path
          d="M304 40 C286 34 270 48 250 42 C240 39 232 41 226 44 L232 62 L224 82 C234 78 244 80 254 83 C272 88 288 76 304 82Z"
          fill="url(#u26-flag-foil)"
          stroke="var(--ink)"
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
        <image height="26" href="/logos/amajor.svg" width="26" x="255" y="48" />
      </g>

      {/* Towers */}
      <g>
        <rect
          className="u26-ink"
          height="50"
          rx="3"
          width="24"
          x="474"
          y="102"
        />
        <rect
          className="u26-ink"
          height="42"
          rx="3"
          width="22"
          x="502"
          y="110"
        />
        <circle
          className="u26-led"
          cx="486"
          cy="112"
          fill="var(--lime)"
          r="3"
        />
        <circle
          className="u26-led u26-led--b"
          cx="513"
          cy="120"
          fill="var(--pink)"
          r="3"
        />
        <path
          d="M480 124h12M480 131h12M480 138h12M508 131h10M508 138h10"
          stroke="var(--ink-3)"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </g>

      {/* Screens */}
      <g>
        <rect
          fill="var(--cyan)"
          height="40"
          rx="4"
          stroke="var(--ink)"
          strokeWidth="3"
          width="58"
          x="340"
          y="80"
        />
        <rect
          fill="var(--lime)"
          height="40"
          rx="4"
          stroke="var(--ink)"
          strokeWidth="3"
          width="58"
          x="404"
          y="80"
        />
        <g fill="var(--ink)">
          <rect
            className="u26-screen-line"
            height="3"
            width="30"
            x="347"
            y="89"
          />
          <rect height="3" width="18" x="347" y="96" />
          <rect
            className="u26-screen-line"
            height="3"
            width="38"
            x="347"
            y="103"
          />
          <rect height="3" width="26" x="411" y="89" />
          <rect
            className="u26-screen-line"
            height="3"
            width="40"
            x="411"
            y="96"
          />
          <rect height="3" width="14" x="411" y="103" />
        </g>
        <rect className="u26-ink" height="12" width="6" x="366" y="120" />
        <rect className="u26-ink" height="12" width="6" x="430" y="120" />
      </g>

      {/* Desk */}
      <rect className="u26-ink" height="9" rx="2" width="150" x="326" y="131" />
      <rect className="u26-ink" height="26" width="7" x="334" y="138" />
      <rect className="u26-ink" height="26" width="7" x="461" y="138" />

      {/* The founder, from behind, in a chair */}
      <g>
        <rect
          fill="var(--ink-3)"
          height="52"
          rx="10"
          stroke="var(--ink)"
          strokeWidth="2.5"
          width="50"
          x="376"
          y="112"
        />
        <path
          className="u26-ink"
          d="M382 162 C382 132 388 122 401 122 C414 122 420 132 420 162Z"
        />
        <circle className="u26-ink" cx="401" cy="106" r="14" />
        {/* Headphones */}
        <path
          d="M386 106 C386 86 416 86 416 106"
          fill="none"
          stroke="var(--pink)"
          strokeLinecap="round"
          strokeWidth="4"
        />
        <rect fill="var(--pink)" height="13" rx="3" width="7" x="382" y="101" />
        <rect fill="var(--pink)" height="13" rx="3" width="7" x="413" y="101" />
      </g>
    </g>
  );
}

export function Mountain() {
  return (
    <svg aria-hidden="true" className="u26-mountain" viewBox="0 0 800 560">
      <EnvelopeDefs />
      <path
        className="base"
        d="M-10 562 C80 470 190 330 300 214 C330 180 356 162 400 162 C444 162 470 180 500 214 C610 330 720 470 810 562Z"
      />
      {PILE.map((e) => (
        <use
          href={`#u26-env-${e.k}`}
          key={`${e.x.toFixed(1)}-${e.y.toFixed(1)}`}
          transform={`translate(${e.x.toFixed(1)} ${e.y.toFixed(1)}) rotate(${e.r.toFixed(1)}) scale(${e.s.toFixed(2)})`}
        />
      ))}
      <Summit />
    </svg>
  );
}
