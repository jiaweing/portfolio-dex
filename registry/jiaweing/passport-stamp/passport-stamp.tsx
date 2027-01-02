import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  useId,
} from "react";

import { cn } from "@/lib/utils";

type StampShape =
  | "circle"
  | "circle-dots"
  | "oval"
  | "rect"
  | "rect-band"
  | "ticket"
  | "triangle"
  | "hexagon"
  | "octagon";

type StampInk =
  | "red"
  | "blue"
  | "green"
  | "violet"
  | "teal"
  | "magenta"
  | "orange"
  | "black"
  | "indigo";

type PassportStampProps = Omit<ComponentProps<"div">, "children"> & {
  /** The big line. Long two word names wrap onto two lines. */
  city: string;
  /** The smaller line */
  country: string;
  /** A year or a fuller date, printed as given */
  date: string;
  /** The border and layout of the stamp */
  shape?: StampShape;
  /** Ink colour, tuned for light and dark. Add a text colour class for your own. */
  ink?: StampInk;
  /** Rotation in degrees, clockwise */
  tilt?: number;
  /** Seed for the worn ink grain. Defaults to one picked from the city. */
  grain?: number;
};

// Ink multiplies into the paper in light mode and glows in dark mode
const INKS: Record<StampInk, string> = {
  red: "text-[#c0262d] dark:text-[#ff7a7a]",
  blue: "text-[#1f4fbf] dark:text-[#82a8ff]",
  green: "text-[#1d7a3a] dark:text-[#74dc90]",
  violet: "text-[#6b2fb3] dark:text-[#c6a0ff]",
  teal: "text-[#0f7c86] dark:text-[#62d7e0]",
  magenta: "text-[#b0226e] dark:text-[#ff88c4]",
  orange: "text-[#b85a10] dark:text-[#ffb06a]",
  black: "text-[#26282e] dark:text-[#e9e5dc]",
  indigo: "text-[#2e2a8c] dark:text-[#aaa6ff]",
};

// The three grain seeds the stamps wear, so no two neighbours look alike
const GRAINS = [3, 11, 27];

const LINES = "fill-none stroke-current";
const FILL = "fill-current stroke-none";
const CITY = "fill-current font-extrabold tracking-[0.04em]";
const SMALL = "fill-current font-bold tracking-[0.08em]";

// Rough width of a bold capital, in ems, letter spacing included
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
}

function City({ city, spot }: { city: string; spot: Spot }) {
  const lines = cityLines(city);
  const longest = lines.reduce((a, b) => (b.length > a.length ? b : a), "");
  // Two lines take the room of one, so each is smaller and clears the date
  const size = fitSize(
    longest,
    spot.width,
    lines.length > 1 ? spot.size * 0.72 : spot.size
  );
  const lead = size * 1.02;
  // The baseline sits a third of an em below the middle to centre capitals
  const first = spot.y - ((lines.length - 1) * lead) / 2 + size * 0.36;
  return (
    <text
      className={CITY}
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
      className={SMALL}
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

function layoutFor(shape: StampShape, id: string): Layout {
  switch (shape) {
    case "circle":
      // Country and date run round the ring, see ArcWords
      return {
        box: [200, 200],
        border: (
          <>
            <circle cx={100} cy={100} r={95} strokeWidth={5} />
            <circle cx={100} cy={100} r={66} strokeWidth={2} />
            <circle className={FILL} cx={19} cy={100} r={4} />
            <circle className={FILL} cx={181} cy={100} r={4} />
          </>
        ),
        city: { x: 100, y: 100, width: 108, size: 30 },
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
        city: { x: 100, y: 102, width: 124, size: 28 },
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
        city: { x: 130, y: 88, width: 180, size: 34 },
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
        city: { x: 120, y: 81, width: 192, size: 34 },
        date: { x: 120, y: 131, width: 50, size: 15 },
      };
    case "rect-band":
      // The country is knocked out of a solid band, see BandWords
      return {
        box: [240, 150],
        border: (
          <>
            <rect height={140} strokeWidth={7} width={230} x={5} y={5} />
            <rect
              className={FILL}
              height={34}
              mask={`url(#${id}-knock)`}
              width={230}
              x={5}
              y={5}
            />
          </>
        ),
        city: { x: 120, y: 86, width: 196, size: 36 },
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
        city: { x: 120, y: 76, width: 176, size: 32 },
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
        city: { x: 120, y: 142, width: 100, size: 28 },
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
        city: { x: 115, y: 101, width: 160, size: 32 },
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
        city: { x: 100, y: 101, width: 140, size: 30 },
        date: { x: 100, y: 154, width: 46, size: 15 },
      };
  }
}

/** The circle's country over the top of the ring and its date under it */
function ArcWords({
  id,
  country,
  date,
}: {
  id: string;
  country: string;
  date: string;
}) {
  const upper = country.toUpperCase();
  return (
    <>
      <defs>
        <path d="M22 100A78 78 0 0 1 178 100" id={`${id}-top`} />
        <path d="M14 100A86 86 0 0 0 186 100" id={`${id}-bottom`} />
      </defs>
      <text
        className={SMALL}
        fontSize={fitSize(upper, 190, 14)}
        textAnchor="middle"
      >
        <textPath href={`#${id}-top`} startOffset="50%">
          {upper}
        </textPath>
      </text>
      <text className={SMALL} fontSize={15} textAnchor="middle">
        <textPath href={`#${id}-bottom`} startOffset="50%">
          {date}
        </textPath>
      </text>
    </>
  );
}

/** Cuts the country out of the solid band so the paper shows through */
function BandWords({ id, country }: { id: string; country: string }) {
  const upper = country.toUpperCase();
  return (
    <defs>
      <mask id={`${id}-knock`} maskUnits="userSpaceOnUse">
        <rect fill="white" height={150} width={240} x={0} y={0} />
        <text
          className="font-bold tracking-[0.08em]"
          fill="black"
          fontSize={fitSize(upper, 190, 15)}
          textAnchor="middle"
          x={120}
          y={27}
        >
          {upper}
        </text>
      </mask>
    </defs>
  );
}

function hash(text: string) {
  let h = 7;
  for (let i = 0; i < text.length; i++) {
    h = (h * 31 + text.charCodeAt(i)) % 2_147_483_647;
  }
  return h;
}

/**
 * A rubber passport stamp drawn in SVG, so its words scale with it. Each
 * shape has its own border and its own spots for the city, the country and
 * the date, with a worn ink grain over the lot.
 */
function PassportStamp({
  city,
  country,
  date,
  shape = "circle",
  ink = "red",
  tilt = 0,
  grain,
  className,
  style,
  ...props
}: PassportStampProps) {
  const id = `ps${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const layout = layoutFor(shape, id);
  const [w, h] = layout.box;
  const seed = grain ?? GRAINS[hash(city) % GRAINS.length];
  const label = `${city}, ${country}, ${date}`;

  return (
    <div
      className={cn(
        "opacity-[0.88] mix-blend-multiply [transform:rotate(var(--stamp-tilt))] dark:mix-blend-screen",
        INKS[ink],
        className
      )}
      data-slot="passport-stamp"
      style={{ "--stamp-tilt": `${tilt}deg`, ...style } as CSSProperties}
      {...props}
    >
      <svg
        aria-label={label}
        className="block h-auto w-full overflow-visible font-sans"
        role="img"
        viewBox={`0 0 ${w} ${h}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <title>{label}</title>
        <defs>
          <filter id={`${id}-ink`}>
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
        </defs>
        {shape === "rect-band" && <BandWords country={country} id={id} />}
        <g filter={`url(#${id}-ink)`}>
          <g className={LINES}>{layout.border}</g>
          {shape === "circle" && (
            <ArcWords country={country} date={date} id={id} />
          )}
          {layout.country && <Line spot={layout.country} text={country} />}
          <City city={city} spot={layout.city} />
          {layout.date && <Line spot={layout.date} text={date} />}
        </g>
      </svg>
    </div>
  );
}

export {
  PassportStamp,
  type PassportStampProps,
  type StampInk,
  type StampShape,
};
