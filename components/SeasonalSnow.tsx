import { cn } from "@/lib/utils";

/* Winter on a card, in five looks, so a grid of cards does not wear the
   same snow cap on every tile. Hand a card its look by its place in the
   grid (`snowLook`), and neighbours come out different. */

export type SnowLook = "cap" | "icicles" | "drift" | "flurry" | "frost";

/** The looks in the order a grid walks through them */
export const SNOW_LOOKS: readonly SnowLook[] = [
  "cap",
  "flurry",
  "icicles",
  "frost",
  "drift",
];

/** A look for the card at this place in a grid */
export const snowLook = (index: number): SnowLook =>
  SNOW_LOOKS[index % SNOW_LOOKS.length];

const round = (n: number) => Math.round(n * 100) / 100;

/** A six armed snowflake of radius 10 round the origin, a short branch
    each side of every arm */
const FLAKE = Array.from({ length: 6 }, (_, i) => {
  const a = (i * Math.PI) / 3 - Math.PI / 2;
  const at = (r: number, turn = 0, from = [0, 0]) =>
    `${round(from[0] + Math.cos(a + turn) * r)} ${round(from[1] + Math.sin(a + turn) * r)}`;
  const fork = [Math.cos(a) * 6, Math.sin(a) * 6];
  const twig = `${round(fork[0])} ${round(fork[1])}`;
  return `M0 0 L${at(10)} M${twig} L${at(3.4, 0.8, fork)} M${twig} L${at(3.4, -0.8, fork)}`;
}).join(" ");

function Flake({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <path
      d={FLAKE}
      transform={`translate(${x} ${y}) scale(${size / 10})`}
      vectorEffect="non-scaling-stroke"
    />
  );
}

/** Lengths of the icicles, right to left, uneven like real ones */
const ICICLES = [9, 14, 6, 16, 8, 12, 5, 11, 7, 4];

/** A thin ledge of snow with icicles hanging off it, 104 wide */
const ICICLE_PATH = (() => {
  let d = "M0 0 H104 V3";
  ICICLES.forEach((length, i) => {
    const x = 98 - i * 10;
    const tip = 3 + length;
    d += ` L${x + 3} 3 L${x + 0.9} ${tip - 1.6} Q${x} ${tip + 0.6} ${x - 0.9} ${tip - 1.6} L${x - 3} 3`;
  });
  return `${d} L5 3 Q1.5 3 0 0 Z`;
})();

/** The snow's own white, a touch of blue so it reads on a pale card */
const SNOW = "fill-white dark:fill-zinc-100";
/** A thin blue shade under the snow's edge, so white still shows up on the
    palest tiles */
const SNOW_EDGE = "drop-shadow-[0_1px_1px_rgb(56_189_248/0.6)]";
/** Icicles are ice, not snow: a pale blue */
const ICE = "fill-sky-100 dark:fill-sky-100/90";
const FROST_INK = "stroke-sky-400/70 dark:stroke-sky-300/80";

export function SnowAccent({
  look = "cap",
  className,
}: {
  look?: SnowLook;
  className?: string;
}) {
  const base = "pointer-events-none absolute z-10";

  if (look === "icicles") {
    // A ledge of icicles along the top, toward the right
    return (
      <svg
        aria-hidden
        className={cn(
          base,
          "top-0 right-4 h-[18px] w-[104px]",
          SNOW_EDGE,
          className
        )}
        viewBox="0 0 104 18"
      >
        <path className={ICE} d={ICICLE_PATH} />
      </svg>
    );
  }

  if (look === "drift") {
    // A drift banked up in the bottom corner
    return (
      <svg
        aria-hidden
        className={cn(
          base,
          "right-0 bottom-0 h-5 w-32 drop-shadow-[0_-1px_1px_rgb(56_189_248/0.6)]",
          className
        )}
        preserveAspectRatio="none"
        viewBox="0 0 128 24"
      >
        <path
          className={SNOW}
          d="M0 24 C20 24 26 15 44 14 C60 13 64 5 84 5 C102 5 110 11 128 9 V24 Z"
        />
      </svg>
    );
  }

  if (look === "flurry") {
    // A scatter of flakes coming down in the top corner
    return (
      <svg
        aria-hidden
        className={cn(base, "top-3 right-3 size-20", className)}
        fill="none"
        viewBox="0 0 80 80"
      >
        <g className={FROST_INK} strokeLinecap="round" strokeWidth="1.3">
          <Flake size={9} x={62} y={14} />
          <Flake size={4.5} x={38} y={10} />
          <Flake size={5.5} x={70} y={44} />
          <Flake size={3.5} x={46} y={32} />
          <Flake size={3} x={22} y={20} />
          <Flake size={4} x={56} y={66} />
        </g>
      </svg>
    );
  }

  if (look === "frost") {
    // One big frost flake, half off the right edge
    return (
      <svg
        aria-hidden
        className={cn(
          base,
          "top-1/2 -right-10 size-28 -translate-y-1/2",
          className
        )}
        fill="none"
        viewBox="0 0 112 112"
      >
        <g className={FROST_INK} strokeLinecap="round" strokeWidth="1.5">
          <Flake size={50} x={56} y={56} />
        </g>
        <g className={FROST_INK} strokeLinecap="round" strokeWidth="1.2">
          <Flake size={7} x={10} y={18} />
        </g>
      </svg>
    );
  }

  // A snow cap resting on the top edge
  return (
    <svg
      aria-hidden
      className={cn(base, "inset-x-0 top-0 h-3 w-full", SNOW_EDGE, className)}
      preserveAspectRatio="none"
      viewBox="0 0 100 10"
    >
      <path
        className={SNOW}
        d="M0 0 H100 V3 Q96 7 92 4 Q87 8 81 4.5 Q76 7.5 70 4 Q64 8 58 4.5 Q52 7 47 4 Q41 8.5 35 4.5 Q29 7 24 4 Q18 8 12 4.5 Q6 7.5 0 4 Z"
      />
    </svg>
  );
}
