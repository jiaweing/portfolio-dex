/* The emblem stamped in foil on the cover. A real Singapore passport carries
   the State Arms there, and only the Government may use those, so this is
   the site's own emblem cut to the same outline: the flag's crescent and
   five stars in a beaded ring, a laurel spray rising either side of it, and
   the ribbon with the motto underneath. */

const CX = 150;
const CY = 94;
const fix = (n: number) => Math.round(n * 100) / 100;

const STAR =
  "M0 -10L2.35 -3.24L9.51 -3.09L3.8 1.24L5.88 8.09L0 4L-5.88 8.09L-3.8 1.24L-9.51 -3.09L-2.35 -3.24Z";

/** Five stars on a ring, one at the top, as on the flag */
const STARS = Array.from({ length: 5 }, (_, i) => {
  const a = ((-90 + i * 72) * Math.PI) / 180;
  return { x: fix(17 + 20 * Math.cos(a)), y: fix(20 * Math.sin(a)) };
});

/** The beads between the two rings */
const BEADS = Array.from({ length: 44 }, (_, i) => {
  const a = (i / 44) * Math.PI * 2;
  return { x: fix(CX + 66.5 * Math.cos(a)), y: fix(CY + 66.5 * Math.sin(a)) };
});

/** A laurel leaf lying along +x from its stalk */
const LEAF = "M0 0C8 -9 20 -8.5 29 0C20 6 8 6 0 0Z";

/** The left spray's stem, from the ribbon up and round the ring */
const STEM = [
  [132, 202],
  [60, 198],
  [16, 130],
  [40, 22],
] as const;

function stemAt(t: number) {
  const u = 1 - t;
  const [a, b, c, d] = STEM;
  const at = (i: 0 | 1) =>
    u * u * u * a[i] +
    3 * u * u * t * b[i] +
    3 * u * t * t * c[i] +
    t * t * t * d[i];
  const slope = (i: 0 | 1) =>
    3 * u * u * (b[i] - a[i]) +
    6 * u * t * (c[i] - b[i]) +
    3 * t * t * (d[i] - c[i]);
  return {
    x: at(0),
    y: at(1),
    angle: (Math.atan2(slope(1), slope(0)) * 180) / Math.PI,
  };
}

/** Leaves in pairs up the stem, smaller toward the tip, and one to end it */
const LEAVES = [
  ...Array.from({ length: 10 }, (_, i) => {
    const t = 0.16 + i * 0.084;
    const p = stemAt(t);
    const size = fix(1.08 - i * 0.045);
    return [-34, 30].map((lean) => ({
      x: fix(p.x),
      y: fix(p.y),
      angle: fix(p.angle + lean),
      size,
    }));
  }).flat(),
  (() => {
    const p = stemAt(1);
    return { x: fix(p.x), y: fix(p.y), angle: fix(p.angle), size: 0.62 };
  })(),
];

const STEM_PATH = `M${STEM[0].join(" ")}C${STEM.slice(1)
  .map((p) => p.join(" "))
  .join(" ")}`;

/* The ribbon: a band that sags in the middle, its two tails folded behind */
const RIBBON = "M30 176Q150 232 270 176L279 205Q150 262 21 205Z";
const TAIL = "M25 190L5 185L14 201L3 219L36 213Z";
const MOTTO_LINE = "M25 197Q150 253 275 197";

function Spray() {
  return (
    <>
      <path d={STEM_PATH} fill="none" strokeLinecap="round" strokeWidth={3} />
      {LEAVES.map((leaf) => (
        <path
          d={LEAF}
          key={`${leaf.x} ${leaf.y} ${leaf.angle}`}
          stroke="none"
          transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle}) scale(${leaf.size})`}
        />
      ))}
    </>
  );
}

export function SingaporeSeal({ className }: { className?: string }) {
  const paint = "url(#pp-sg-foil)";
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 300 244">
      <defs>
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id="pp-sg-foil"
          x1={20}
          x2={280}
          y1={10}
          y2={240}
        >
          <stop offset="0" stopColor="#e9cf92" />
          <stop offset="0.26" stopColor="#fff2cd" />
          <stop offset="0.48" stopColor="#eed79e" />
          <stop offset="0.68" stopColor="#fff6da" />
          <stop offset="0.86" stopColor="#e4c886" />
          <stop offset="1" stopColor="#f8e7b8" />
        </linearGradient>
        <path d={MOTTO_LINE} id="pp-sg-motto" />
      </defs>
      <g fill={paint} stroke={paint}>
        <Spray />
        <g transform="translate(300 0) scale(-1 1)">
          <Spray />
        </g>
      </g>
      <circle className="pp-seal-field" cx={CX} cy={CY} r={62} />
      <g fill="none" stroke={paint}>
        <circle cx={CX} cy={CY} r={72} strokeWidth={2.6} />
        <circle cx={CX} cy={CY} r={61} strokeWidth={1.3} />
      </g>
      <g fill={paint}>
        {BEADS.map((b) => (
          <circle cx={b.x} cy={b.y} key={`${b.x} ${b.y}`} r={1.6} />
        ))}
      </g>
      {/* Nudged right so the pair sits in the middle of the ring */}
      <g fill={paint} transform={`translate(${CX + 4} ${CY})`}>
        {/* The crescent: a disc with a larger bite out of its right side */}
        <path d="M0 -36.43A40 40 0 1 0 0 36.43A36.5 36.5 0 1 1 0 -36.43Z" />
        {STARS.map((s) => (
          <path
            d={STAR}
            key={`${s.x} ${s.y}`}
            transform={`translate(${s.x} ${s.y}) scale(0.86)`}
          />
        ))}
      </g>
      <g fill={paint}>
        <path d={TAIL} />
        <path d={TAIL} transform="translate(300 0) scale(-1 1)" />
      </g>
      <path
        className="pp-seal-ribbon"
        d={RIBBON}
        stroke={paint}
        strokeLinejoin="round"
        strokeWidth={2.2}
      />
      <text className="pp-seal-motto" fill={paint} textAnchor="middle">
        <textPath href="#pp-sg-motto" startOffset="50%">
          Majulah Singapura
        </textPath>
      </text>
    </svg>
  );
}
