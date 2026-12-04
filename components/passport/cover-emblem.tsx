/* The emblem stamped in foil on the cover. Real passports carry their
   country's arms there, and those belong to the state, so this cover
   carries no national symbol at all: just a globe drawn in meridians and
   parallels, the mark people read as "passport" anywhere in the world. */

const C = 100;
const R = 84;
const fix = (n: number) => Math.round(n * 100) / 100;

/** Half the width of the globe at `dy` above or below its middle */
const chord = (dy: number) => fix(Math.sqrt(R * R - dy * dy));

/** The parallels: the equator and two either side of it */
const PARALLELS = [0, -32, 32, -62, 62]
  .map((dy) => `M${fix(C - chord(dy))} ${C + dy}H${fix(C + chord(dy))}`)
  .join("");

export function CoverEmblem({ className }: { className?: string }) {
  const paint = "url(#pp-cover-foil)";
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 200 200">
      <defs>
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id="pp-cover-foil"
          x1={10}
          x2={190}
          y1={10}
          y2={190}
        >
          <stop offset="0" stopColor="#e9cf92" />
          <stop offset="0.26" stopColor="#fff2cd" />
          <stop offset="0.48" stopColor="#eed79e" />
          <stop offset="0.68" stopColor="#fff6da" />
          <stop offset="0.86" stopColor="#e4c886" />
          <stop offset="1" stopColor="#f8e7b8" />
        </linearGradient>
      </defs>
      <circle className="pp-cover-globe" cx={C} cy={C} r={R} />
      <g fill="none" stroke={paint} strokeLinecap="round" strokeWidth={3.4}>
        <ellipse cx={C} cy={C} rx={30} ry={R} />
        <ellipse cx={C} cy={C} rx={60} ry={R} />
        <path d={`M${C} ${C - R}V${C + R}`} />
        <path d={PARALLELS} />
        <circle cx={C} cy={C} r={R} strokeWidth={5.6} />
      </g>
    </svg>
  );
}
