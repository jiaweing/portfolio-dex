import { COORDS, HOME_COORDS, STAMP_PAGES } from "@/lib/passport-data";
import { MAP, project } from "@/lib/passport-map";

/* The map the passport lies on: Europe to Southeast Asia in dots, a pin on
   every stamped place, and a line out from home to each part of the trip.
   The lines only say "from home to here"; Wrapped does not record routes. */

/** One line from home per cluster of pins, so 30-odd lines do not pile up */
const LINES = [
  "Glasgow",
  "London",
  "Paris",
  "Milan",
  "Rome",
  "Manila",
  "Seoul",
  "Bangkok",
];

const fix = (n: number) => Math.round(n * 100) / 100;

/** A line that lifts off the map between two places, like a flight path */
function arc(
  from: { x: number; y: number },
  to: { x: number; y: number },
  lift: number
) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  // Push the middle out sideways, always towards the top of the map
  const side = dx < 0 ? -1 : 1;
  const cx = mx + (dy / len) * lift * len * side;
  const cy = my - (dx / len) * lift * len * side;
  return `M${fix(from.x)} ${fix(from.y)}Q${fix(cx)} ${fix(cy)} ${fix(to.x)} ${fix(to.y)}`;
}

export function PassportMap() {
  const home = project(HOME_COORDS);
  const pins = STAMP_PAGES.flatMap((stamps, page) =>
    stamps.map((stamp) => ({
      city: stamp.city,
      page,
      ...project(COORDS[stamp.city] ?? HOME_COORDS),
    }))
  );
  const lines = LINES.map((city, i) => ({
    city,
    d: arc(home, project(COORDS[city] ?? HOME_COORDS), 0.16 + (i % 3) * 0.035),
  }));

  return (
    <svg
      aria-hidden="true"
      className="pp-map"
      preserveAspectRatio="xMidYMid slice"
      viewBox={`0 0 ${MAP.width} ${MAP.height}`}
    >
      <path className="pp-map-dots" d={MAP.dots} />
      <g className="pp-map-lines">
        {lines.map((line) => (
          <path d={line.d} key={line.city} pathLength={100} />
        ))}
      </g>
      {/* A plane on the long way out */}
      <g
        className="pp-map-plane"
        style={{ offsetPath: `path("${lines[1]?.d}")` }}
      >
        <path d="M0 -0.62L0.14 -0.18L0.66 0.1V0.25L0.14 0.12L0.11 0.42L0.28 0.54V0.65L0 0.57L-0.28 0.65V0.54L-0.11 0.42L-0.14 0.12L-0.66 0.25V0.1L-0.14 -0.18Z" />
      </g>
      <g className="pp-map-pins">
        {pins.map((pin) => (
          <circle
            cx={fix(pin.x)}
            cy={fix(pin.y)}
            data-page={pin.page}
            key={pin.city}
            r={0.2}
          />
        ))}
      </g>
      <g className="pp-map-home">
        <circle cx={fix(home.x)} cy={fix(home.y)} r={0.75} />
        <circle cx={fix(home.x)} cy={fix(home.y)} r={0.32} />
      </g>
    </svg>
  );
}
