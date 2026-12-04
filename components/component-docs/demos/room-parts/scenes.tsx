/* The pictures behind the night previews: flat shapes in a few inks, the
   way the room draws what is outside its window. They are drawn to an 800
   wide board and cropped from the bottom middle, so they keep their
   proportions at any width. */

const BOARD = "xMidYMax slice";

function Pine({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect fill="oklch(0.24 0.04 50)" height="10" width="6" x="-3" y="-8" />
      <path d="M-22 -8 L0 -44 L22 -8Z" fill="oklch(0.33 0.07 185)" />
      <path d="M-17 -30 L0 -62 L17 -30Z" fill="oklch(0.37 0.08 185)" />
      <path d="M-12 -50 L0 -78 L12 -50Z" fill="oklch(0.41 0.08 185)" />
      <path d="M-7 -66 L0 -78 L7 -66 L3 -63 L0 -67 L-3 -63Z" fill="#f4f6ff" />
    </g>
  );
}

/** Hills at dusk, with pines and a cabin with its light on */
export function DuskHills() {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: a backdrop, hidden from screen readers
    <svg
      aria-hidden
      className="absolute inset-x-0 bottom-0 h-[64%] w-full"
      preserveAspectRatio={BOARD}
      viewBox="0 0 800 260"
    >
      <path
        d="M0 128 Q130 60 270 104 T540 82 T800 112 V260 H0Z"
        fill="oklch(0.36 0.1 300)"
      />
      <path
        d="M0 176 Q170 110 340 160 T650 138 T800 164 V260 H0Z"
        fill="oklch(0.27 0.08 280)"
      />
      <Pine s={0.8} x={70} y={166} />
      <Pine s={1.1} x={128} y={160} />
      <Pine s={0.7} x={212} y={150} />
      <Pine s={0.95} x={278} y={160} />
      <Pine s={0.75} x={352} y={166} />
      <Pine s={0.9} x={604} y={160} />
      <Pine s={1.05} x={690} y={156} />
      <Pine s={0.8} x={744} y={164} />
      <path
        d="M0 214 Q210 176 410 204 T800 190 V260 H0Z"
        fill="oklch(0.84 0.05 265)"
      />
      <path
        d="M0 226 Q200 192 400 216 T800 204 V260 H0Z"
        fill="oklch(0.95 0.02 255)"
      />
      {/* The cabin */}
      <g transform="translate(432 152)">
        <rect fill="oklch(0.34 0.07 45)" height="46" width="76" x="0" y="22" />
        <path d="M-10 26 L38 -8 L86 26Z" fill="#f4f6ff" />
        <path d="M-2 26 L38 -1 L78 26Z" fill="oklch(0.28 0.06 40)" />
        <rect fill="oklch(0.28 0.06 40)" height="20" width="10" x="56" y="-6" />
        <rect fill="#f4f6ff" height="4" width="14" x="54" y="-9" />
        <rect
          fill="oklch(0.86 0.15 80)"
          height="18"
          rx="2"
          width="20"
          x="12"
          y="34"
        />
        <rect fill="oklch(0.24 0.05 40)" height="26" width="14" x="48" y="42" />
      </g>
    </svg>
  );
}

/** x, width and height of each tower, back row then front row */
const BACK_ROW = [
  [20, 70, 150],
  [120, 54, 196],
  [200, 88, 128],
  [316, 60, 210],
  [404, 96, 160],
  [528, 50, 188],
  [604, 84, 136],
  [712, 68, 172],
];
const FRONT_ROW = [
  [-10, 96, 92],
  [96, 70, 122],
  [176, 110, 80],
  [300, 84, 110],
  [396, 120, 70],
  [528, 76, 126],
  [614, 100, 88],
  [724, 90, 108],
];
const WINDOW_INKS = [
  "oklch(0.86 0.15 80)",
  "oklch(0.878 0.138 202.9)",
  "oklch(0.86 0.15 80)",
  "oklch(0.699 0.226 351.9)",
];

function Tower({
  x,
  w,
  h,
  fill,
  seed,
}: {
  x: number;
  w: number;
  h: number;
  fill: string;
  seed: number;
}) {
  const lit: { key: string; cx: number; cy: number; ink: string }[] = [];
  const cols = Math.floor((w - 12) / 14);
  const rows = Math.floor((h - 16) / 18);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // A fixed scatter: about a third of the windows have a light on
      const roll = (seed * 31 + r * 17 + c * 7 + r * c * 3) % 10;
      if (roll < 3) {
        lit.push({
          key: `${r}-${c}`,
          cx: x + 8 + c * 14,
          cy: 220 - h + 10 + r * 18,
          ink: WINDOW_INKS[(seed + r + c) % WINDOW_INKS.length],
        });
      }
    }
  }
  return (
    <g>
      <rect fill={fill} height={h} width={w} x={x} y={220 - h} />
      {lit.map((win) => (
        <rect
          fill={win.ink}
          height="8"
          key={win.key}
          opacity="0.85"
          width="7"
          x={win.cx}
          y={win.cy}
        />
      ))}
    </g>
  );
}

/** Two rows of towers with a scatter of lit windows */
export function Skyline({ className }: { className?: string }) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: a backdrop, hidden from screen readers
    <svg
      aria-hidden
      className={className}
      preserveAspectRatio={BOARD}
      viewBox="0 0 800 220"
    >
      {BACK_ROW.map(([x, w, h], i) => (
        <Tower
          fill="oklch(0.2 0.06 280)"
          h={h}
          key={x}
          seed={i + 2}
          w={w}
          x={x}
        />
      ))}
      {FRONT_ROW.map(([x, w, h], i) => (
        <Tower
          fill="oklch(0.14 0.04 275)"
          h={h}
          key={x}
          seed={i + 11}
          w={w}
          x={x}
        />
      ))}
    </svg>
  );
}

/** A row of roofs with chimneys and an aerial, for a sign to hang over */
export function Rooftops({ className }: { className?: string }) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: a backdrop, hidden from screen readers
    <svg
      aria-hidden
      className={className}
      preserveAspectRatio={BOARD}
      viewBox="0 0 800 110"
    >
      <g fill="oklch(0.25 0.09 300)">
        <path d="M0 110 V70 L70 34 L140 70 V110Z" />
        <path d="M560 110 V62 L650 22 L740 62 V110Z" />
        <rect height="30" width="16" x="690" y="20" />
      </g>
      <g fill="oklch(0.15 0.05 295)">
        <path d="M110 110 V78 L210 30 L310 78 V110Z" />
        <rect height="34" width="18" x="250" y="26" />
        <path d="M290 110 V58 H470 V110Z" />
        <rect height="20" width="46" x="318" y="38" />
        <path d="M450 110 V84 L530 46 L610 84 V110Z" />
        <path d="M700 110 V80 L770 48 L840 80 V110Z" />
        {/* The aerial */}
        <rect height="50" width="3" x="420" y="8" />
        <rect height="3" width="30" x="406" y="14" />
        <rect height="3" width="20" x="411" y="24" />
      </g>
      <rect fill="oklch(0.86 0.15 80)" height="10" width="9" x="196" y="64" />
      <rect fill="oklch(0.86 0.15 80)" height="10" width="9" x="356" y="76" />
      <rect
        fill="oklch(0.878 0.138 202.9)"
        height="10"
        width="9"
        x="524"
        y="72"
      />
    </svg>
  );
}

/** A dark ridge with the glow of something burning behind it */
export function Ridge() {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: a backdrop, hidden from screen readers
    <svg
      aria-hidden
      className="absolute inset-x-0 bottom-0 h-[46%] w-full"
      preserveAspectRatio={BOARD}
      viewBox="0 0 800 200"
    >
      <path
        d="M0 120 L90 70 L150 100 L250 36 L340 96 L420 60 L520 110 L610 50 L700 104 L800 66 V200 H0Z"
        fill="oklch(0.27 0.07 35)"
      />
      <path
        d="M0 160 L110 112 L200 150 L310 98 L400 146 L500 116 L590 158 L690 108 L800 150 V200 H0Z"
        fill="oklch(0.13 0.02 40)"
      />
    </svg>
  );
}

/** The meteor: a rock with three flames trailing up and to the right */
export function Meteor({ className }: { className?: string }) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: a backdrop, hidden from screen readers
    <svg aria-hidden className={className} viewBox="0 0 200 160">
      <path
        d="M200 0 C150 22 104 50 60 96 C52 112 74 134 92 124 C136 92 172 50 200 0Z"
        fill="oklch(0.62 0.22 30)"
      />
      <path
        d="M178 22 C140 42 104 66 68 100 C64 112 78 124 90 118 C124 92 154 60 178 22Z"
        fill="oklch(0.76 0.17 55)"
      />
      <path
        d="M150 48 C124 64 98 84 74 106 C72 114 80 120 88 116 C110 98 132 76 150 48Z"
        fill="oklch(0.9 0.14 90)"
      />
      <path
        d="M40 96 L62 84 L88 92 L96 116 L82 140 L54 146 L34 130 L30 110Z"
        fill="oklch(0.36 0.04 50)"
      />
      <path
        d="M40 96 L62 84 L88 92 L70 104 L46 108Z"
        fill="oklch(0.46 0.05 55)"
      />
      <circle cx="58" cy="124" fill="oklch(0.28 0.03 50)" r="6" />
      <circle cx="78" cy="118" fill="oklch(0.28 0.03 50)" r="4" />
    </svg>
  );
}
