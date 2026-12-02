import type { ReactNode } from "react";
import type { Stamp, StampShape } from "@/lib/passport-data";

/* One rubber stamp, drawn in SVG so its words scale with it. Each shape
   has its own border and its own spots for the city, the country and the
   date. The city is the big line, the country the small one. */

// Rough width of a bold capital in Geist, in ems, letter spacing included
const CAP_WIDTH = 0.72;

const fitSize = (text: string, width: number, size: number) =>
  Math.min(size, width / (Math.max(text.length, 1) * CAP_WIDTH));

/** Long two word names go on two lines, split nearest the middle */
function cityLines(city: string): string[] {
  const upper = city.toUpperCase();
  if (upper.length <= 9 || !upper.includes(" ")) {
    return [upper];
  }
  const mid = upper.length / 2;
  let split = -1;
  for (let i = 0; i < upper.length; i++) {
    if (
      upper[i] === " " &&
      (split < 0 || Math.abs(i - mid) < Math.abs(split - mid))
    ) {
      split = i;
    }
  }
  return [upper.slice(0, split), upper.slice(split + 1)];
}

interface Spot {
  x: number;
  y: number;
  width: number;
  size: number;
  /** The free band, top and bottom, that a two line city must fit in */
  room?: [number, number];
}

// A capital's height and the gap between lines, in ems
const CAP_HEIGHT = 0.72;
const LEAD = 1.02;

function City({ city, spot }: { city: string; spot: Spot }) {
  const lines = cityLines(city);
  const longest = lines.reduce((a, b) => (b.length > a.length ? b : a), "");
  const gaps = lines.length - 1;
  let size = fitSize(longest, spot.width, spot.size);
  let middle = spot.y;
  if (gaps > 0 && spot.room) {
    // Two lines shrink to clear the country and the date, with some air
    const [top, bottom] = spot.room;
    size = Math.min(size, ((bottom - top) * 0.9) / (gaps * LEAD + CAP_HEIGHT));
    middle = (top + bottom) / 2;
  }
  const lead = size * LEAD;
  // The baseline sits half a capital below the middle to centre capitals
  const first = middle - (gaps * lead) / 2 + (size * CAP_HEIGHT) / 2;
  return (
    <text
      className="pp-city"
      fontSize={size}
      textAnchor="middle"
      x={spot.x}
      y={first}
    >
      {lines.map((line, i) => (
        <tspan dy={i === 0 ? 0 : lead} key={line} x={spot.x}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

function Line({ text, spot }: { text: string; spot: Spot }) {
  const upper = text.toUpperCase();
  return (
    <text
      className="pp-small"
      fontSize={fitSize(upper, spot.width, spot.size)}
      textAnchor="middle"
      x={spot.x}
      y={spot.y}
    >
      {upper}
    </text>
  );
}

interface Layout {
  box: [number, number];
  border: ReactNode;
  city: Spot;
  country?: Spot;
  date?: Spot;
}

const poly = (points: string, width: number) => (
  <polygon points={points} strokeLinejoin="round" strokeWidth={width} />
);

function layoutFor(shape: StampShape): Layout {
  switch (shape) {
    case "circle":
      // Country and date run round the ring, see ArcWords
      return {
        box: [200, 200],
        border: (
          <>
            <circle cx={100} cy={100} r={95} strokeWidth={5} />
            <circle cx={100} cy={100} r={66} strokeWidth={2} />
            <circle className="pp-fill" cx={19} cy={100} r={4} />
            <circle className="pp-fill" cx={181} cy={100} r={4} />
          </>
        ),
        city: { x: 100, y: 100, width: 108, size: 30, room: [46, 154] },
      };
    case "circle-dots":
      return {
        box: [200, 200],
        border: (
          <>
            <circle cx={100} cy={100} r={94} strokeWidth={3} />
            <circle
              cx={100}
              cy={100}
              r={84}
              strokeDasharray="0.5 8"
              strokeLinecap="round"
              strokeWidth={5}
            />
            <circle cx={100} cy={100} r={73} strokeWidth={2} />
            <path d="M58 140H82M118 140H142" strokeWidth={2} />
          </>
        ),
        country: { x: 100, y: 66, width: 100, size: 13 },
        city: { x: 100, y: 102, width: 124, size: 28, room: [70, 132] },
        date: { x: 100, y: 146, width: 40, size: 16 },
      };
    case "oval":
      return {
        box: [260, 170],
        border: (
          <>
            <ellipse cx={130} cy={85} rx={124} ry={79} strokeWidth={5} />
            <ellipse cx={130} cy={85} rx={110} ry={65} strokeWidth={1.5} />
            <path d="M96 128l4 -8 4 8M156 128l4 -8 4 8" strokeWidth={2} />
          </>
        ),
        country: { x: 130, y: 52, width: 150, size: 14 },
        city: { x: 130, y: 88, width: 180, size: 34, room: [57, 117] },
        date: { x: 130, y: 131, width: 44, size: 15 },
      };
    case "rect":
      return {
        box: [240, 150],
        border: (
          <>
            <rect height={142} rx={6} strokeWidth={4} width={232} x={4} y={4} />
            <rect
              height={126}
              rx={3}
              strokeWidth={1.5}
              width={216}
              x={12}
              y={12}
            />
            <path d="M26 50H214M26 112H214" strokeWidth={1.5} />
          </>
        ),
        country: { x: 120, y: 40, width: 186, size: 14 },
        city: { x: 120, y: 81, width: 192, size: 34, room: [54, 108] },
        date: { x: 120, y: 131, width: 50, size: 15 },
      };
    case "rect-band":
      // The country is knocked out of a solid band, see BandWords
      return {
        box: [240, 150],
        border: (
          <>
            <rect height={140} strokeWidth={7} width={230} x={5} y={5} />
            <rect className="pp-fill" height={34} width={230} x={5} y={5} />
          </>
        ),
        city: { x: 120, y: 86, width: 196, size: 36, room: [43, 117] },
        date: { x: 120, y: 132, width: 50, size: 16 },
      };
    case "ticket":
      return {
        box: [240, 140],
        border: (
          <>
            <path
              d="M20 4H220A16 16 0 0 0 236 20V120A16 16 0 0 0 220 136H20A16 16 0 0 0 4 120V20A16 16 0 0 0 20 4Z"
              strokeWidth={4}
            />
            <rect
              height={108}
              strokeDasharray="6 4"
              strokeWidth={1.5}
              width={196}
              x={22}
              y={16}
            />
          </>
        ),
        country: { x: 120, y: 42, width: 168, size: 13 },
        city: { x: 120, y: 76, width: 176, size: 32, room: [49, 94] },
        date: { x: 120, y: 112, width: 44, size: 15 },
      };
    case "triangle":
      return {
        box: [240, 210],
        border: (
          <>
            {poly("120,6 234,204 6,204", 5)}
            {poly("120,30 212,192 28,192", 1.5)}
          </>
        ),
        date: { x: 120, y: 100, width: 50, size: 15 },
        city: { x: 120, y: 142, width: 100, size: 28, room: [105, 170] },
        country: { x: 120, y: 180, width: 140, size: 12 },
      };
    case "hexagon":
      return {
        box: [230, 200],
        border: (
          <>
            {poly("57,6 173,6 226,100 173,194 57,194 4,100", 5)}
            {poly("64,18 166,18 212,100 166,182 64,182 18,100", 1.5)}
          </>
        ),
        country: { x: 115, y: 52, width: 104, size: 13 },
        city: { x: 115, y: 101, width: 160, size: 32, room: [56, 144] },
        date: { x: 115, y: 158, width: 48, size: 15 },
      };
    default:
      // octagon
      return {
        box: [200, 200],
        border: (
          <>
            {poly("60,4 140,4 196,60 196,140 140,196 60,196 4,140 4,60", 4)}
            {poly(
              "66,16 134,16 184,66 184,134 134,184 66,184 16,134 16,66",
              1.5
            )}
            <path d="M40 72H160M40 130H160" strokeWidth={1.5} />
          </>
        ),
        country: { x: 100, y: 58, width: 116, size: 13 },
        city: { x: 100, y: 101, width: 140, size: 30, room: [75, 127] },
        date: { x: 100, y: 154, width: 46, size: 15 },
      };
  }
}

/** The circle's country over the top of the ring and its date under it */
function ArcWords({ id, stamp }: { id: string; stamp: Stamp }) {
  const country = stamp.country.toUpperCase();
  return (
    <>
      <defs>
        <path d="M22 100A78 78 0 0 1 178 100" id={`${id}-top`} />
        <path d="M14 100A86 86 0 0 0 186 100" id={`${id}-bottom`} />
      </defs>
      <text
        className="pp-small"
        fontSize={fitSize(country, 190, 14)}
        textAnchor="middle"
      >
        <textPath href={`#${id}-top`} startOffset="50%">
          {country}
        </textPath>
      </text>
      <text className="pp-small" fontSize={15} textAnchor="middle">
        <textPath href={`#${id}-bottom`} startOffset="50%">
          {stamp.date}
        </textPath>
      </text>
    </>
  );
}

function BandWords({ stamp }: { stamp: Stamp }) {
  const country = stamp.country.toUpperCase();
  return (
    <text
      className="pp-small pp-knock"
      fontSize={fitSize(country, 190, 15)}
      textAnchor="middle"
      x={120}
      y={27}
    >
      {country}
    </text>
  );
}

const slug = (text: string) => text.toLowerCase().replace(/[^a-z]+/g, "-");

export function PassportStamp({
  stamp,
  index,
}: {
  stamp: Stamp;
  index: number;
}) {
  const layout = layoutFor(stamp.shape);
  const id = `pp-${slug(stamp.city)}`;
  const [w, h] = layout.box;
  return (
    <svg
      aria-label={`${stamp.city}, ${stamp.country}, ${stamp.date}`}
      className="pp-stamp-art"
      role="img"
      viewBox={`0 0 ${w} ${h}`}
    >
      <title>{`${stamp.city}, ${stamp.country}, ${stamp.date}`}</title>
      <g filter={`url(#pp-ink-${index % 3})`}>
        <g className="pp-lines">{layout.border}</g>
        {stamp.shape === "circle" && <ArcWords id={id} stamp={stamp} />}
        {stamp.shape === "rect-band" && <BandWords stamp={stamp} />}
        {layout.country && <Line spot={layout.country} text={stamp.country} />}
        <City city={stamp.city} spot={layout.city} />
        {layout.date && <Line spot={layout.date} text={stamp.date} />}
      </g>
    </svg>
  );
}

/** Ink grain for the stamps: three seeds so no two neighbours wear alike */
export function InkFilters({ children }: { children?: ReactNode }) {
  return (
    <svg aria-hidden="true" className="pp-defs" focusable="false">
      {children}
      <defs>
        {[3, 11, 27].map((seed, i) => (
          <filter id={`pp-ink-${i}`} key={seed}>
            <feTurbulence
              baseFrequency="0.85"
              numOctaves={2}
              result="grain"
              seed={seed}
              type="fractalNoise"
            />
            <feColorMatrix
              in="grain"
              result="worn"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.2 0 0 0 2.5"
            />
            <feComposite in="SourceGraphic" in2="worn" operator="in" />
          </filter>
        ))}
      </defs>
    </svg>
  );
}
