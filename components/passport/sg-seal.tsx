/* The seal stamped in gold on the cover. A real Singapore passport carries
   the State Arms, whose use outside the state is restricted, so this is the
   site's own seal: the crescent and five stars of the flag inside a beaded
   ring, the way a coin or a medal would set them. */

const C = 100;
const fix = (n: number) => Math.round(n * 100) / 100;

const STAR =
  "M0 -10L2.35 -3.24L9.51 -3.09L3.8 1.24L5.88 8.09L0 4L-5.88 8.09L-3.8 1.24L-9.51 -3.09L-2.35 -3.24Z";

/** Five stars on a ring, one at the top, as on the flag */
const STARS = Array.from({ length: 5 }, (_, i) => {
  const a = ((-90 + i * 72) * Math.PI) / 180;
  return { x: fix(119 + 23 * Math.cos(a)), y: fix(C + 23 * Math.sin(a)) };
});

/** The beads between the two rings */
const BEADS = Array.from({ length: 48 }, (_, i) => {
  const a = (i / 48) * Math.PI * 2;
  return { x: fix(C + 83 * Math.cos(a)), y: fix(C + 83 * Math.sin(a)) };
});

export function SingaporeSeal({ className }: { className?: string }) {
  const paint = "url(#pp-sg-foil)";
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 200 200">
      <defs>
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id="pp-sg-foil"
          x1={20}
          x2={180}
          y1={10}
          y2={190}
        >
          <stop offset="0" stopColor="#b98a3c" />
          <stop offset="0.22" stopColor="#f8e6a8" />
          <stop offset="0.42" stopColor="#c9993f" />
          <stop offset="0.62" stopColor="#fdf1c4" />
          <stop offset="0.82" stopColor="#b88432" />
          <stop offset="1" stopColor="#ecd08a" />
        </linearGradient>
      </defs>
      <circle className="pp-seal-field" cx={C} cy={C} r={77} />
      <g fill="none" stroke={paint}>
        <circle cx={C} cy={C} r={89} strokeWidth={2.6} />
        <circle cx={C} cy={C} r={77} strokeWidth={1.2} />
      </g>
      <g fill={paint}>
        {BEADS.map((b) => (
          <circle cx={b.x} cy={b.y} key={`${b.x} ${b.y}`} r={1.7} />
        ))}
      </g>
      {/* Nudged right so the pair sits in the middle of the ring */}
      <g fill={paint} transform="translate(6 0)">
        {/* The crescent: a disc with a larger bite out of its right side */}
        <path d="M100 58.11A46 46 0 1 0 100 141.89A42 42 0 1 1 100 58.11Z" />
        {STARS.map((s) => (
          <path
            d={STAR}
            key={`${s.x} ${s.y}`}
            transform={`translate(${s.x} ${s.y})`}
          />
        ))}
      </g>
    </svg>
  );
}
