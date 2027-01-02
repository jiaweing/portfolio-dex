import { BY_DISTANCE } from "@/lib/passport-data";

/* The chart printed over the whole of the last page: home at its foot, and
   a line out to every place stamped, each at its true direction and
   distance. Distance is drawn on a square root scale, so the places a short
   hop away still stand clear of home while Europe stays on the page. The
   rings are spun lines like the ones engraved under banknotes. */

// The page in a passport's own millimetres, and where home sits on it
const PAGE = { w: 88, h: 125 };
const HOME = { x: 55.5, y: 94 };
/** How far out the furthest ring of the scale reaches, and what it is */
const REACH = { mm: 60, km: 11_000 };

const fix = (n: number) => Math.round(n * 100) / 100;

const radius = (km: number) => REACH.mm * Math.sqrt(km / REACH.km);

/** A point `out` mm from home, `bearing` degrees clockwise from north */
function at(bearing: number, out: number) {
  const turn = (bearing * Math.PI) / 180;
  return {
    x: fix(HOME.x + out * Math.sin(turn)),
    y: fix(HOME.y - out * Math.cos(turn)),
  };
}

/** A ring that waves in and out `waves` times on its way round */
function spunRing(out: number, waves: number, swing: number) {
  const half = 180 / waves;
  const start = at(0, out);
  let d = `M${start.x} ${start.y}`;
  for (let i = 0; i < waves * 2; i++) {
    const side = i % 2 === 0 ? swing : -swing;
    // A curve's handle stands twice as far out as the curve itself goes
    const handle = at((i + 0.5) * half, out + side * 2);
    const to = at((i + 1) * half, out);
    d += `Q${handle.x} ${handle.y} ${to.x} ${to.y}`;
  }
  return `${d}Z`;
}

const RINGS = [
  { km: 1000, waves: 30 },
  { km: 5000, waves: 66 },
  { km: 10_000, waves: 94 },
].map(({ km, waves }) => {
  const out = radius(km);
  return {
    km,
    out: fix(out),
    label: at(6, out),
    spun: spunRing(out, waves, 0.85) + spunRing(out, waves, -0.85),
  };
});

const PLACES = BY_DISTANCE.map((place) => ({
  ...place,
  ...at(place.bearing, radius(place.km)),
}));

/** The places named on the chart, enough to read it by, and where each name
    goes so that no two meet: out along its own line, or beside its dot */
const NAMES: Record<string, "along" | "above" | "below" | "right"> = {
  Rome: "along",
  Venice: "along",
  Paris: "along",
  London: "along",
  "Isle of Skye": "along",
  Bangkok: "above",
  Changsha: "above",
  Seoul: "above",
  Jeju: "right",
  Taipei: "right",
  Manila: "below",
};
const SHORT: Record<string, string> = { "Isle of Skye": "Skye" };

function Name({ place }: { place: (typeof PLACES)[number] }) {
  const { city, bearing, x, y } = place;
  const text = SHORT[city] ?? city;
  switch (NAMES[city]) {
    case "along":
      // Everything named this way lies to the west, so it ends at its dot
      return (
        <text
          textAnchor="end"
          transform={`translate(${x} ${y}) rotate(${fix(bearing + 90)})`}
          x={-2.2}
          y={0.95}
        >
          {text}
        </text>
      );
    case "above":
      return (
        <text textAnchor="middle" x={x} y={y - 2.2}>
          {text}
        </text>
      );
    case "below":
      return (
        <text textAnchor="middle" x={x} y={y + 3.8}>
          {text}
        </text>
      );
    case "right":
      return (
        <text x={x + 2.1} y={y + 1.1}>
          {text}
        </text>
      );
    default:
      return null;
  }
}

export function PassportChart() {
  const label = `${PLACES.length} places drawn by direction and distance from Singapore`;
  return (
    <svg
      aria-label={label}
      className="pp-chart"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      viewBox={`0 0 ${PAGE.w} ${PAGE.h}`}
    >
      <title>{label}</title>
      <defs>
        {/* Rainbow printing: one ink running into the next across the page */}
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id="pp-rainbow"
          x1={0}
          x2={PAGE.w}
          y1={30}
          y2={70}
        >
          <stop className="pp-rainbow-a" offset="0" />
          <stop className="pp-rainbow-b" offset="0.5" />
          <stop className="pp-rainbow-c" offset="1" />
        </linearGradient>
      </defs>
      <use
        className="pp-chart-rose"
        height={46}
        href="#pp-rosette"
        width={46}
        x={HOME.x - 23}
        y={HOME.y - 23}
      />
      <g className="pp-chart-rings">
        {RINGS.map(({ km, out, spun }) => (
          <g key={km}>
            <path d={spun} />
            <circle cx={HOME.x} cy={HOME.y} r={out} />
          </g>
        ))}
      </g>
      <path
        className="pp-chart-lines"
        d={PLACES.map(({ x, y }) => `M${HOME.x} ${HOME.y}L${x} ${y}`).join("")}
      />
      <g className="pp-chart-scale">
        {RINGS.map(({ km, label: spot }) => (
          <text key={km} textAnchor="middle" x={spot.x} y={spot.y + 0.85}>
            {km.toLocaleString("en")} km
          </text>
        ))}
      </g>
      {PLACES.map(({ city, ink, x, y }) => (
        <circle
          className={`pp-chart-place pp-ink-${ink}`}
          cx={x}
          cy={y}
          key={city}
          r={0.8}
        />
      ))}
      <g className="pp-chart-home">
        <circle cx={HOME.x} cy={HOME.y} r={1.9} />
        <circle cx={HOME.x} cy={HOME.y} r={0.9} />
      </g>
      <g className="pp-chart-names">
        {PLACES.map((place) => (
          <Name key={place.city} place={place} />
        ))}
        <text textAnchor="end" x={HOME.x - 3.4} y={HOME.y + 1.6}>
          Singapore
        </text>
      </g>
    </svg>
  );
}
