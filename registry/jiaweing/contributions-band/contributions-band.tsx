"use client";

import {
  type ComponentProps,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

interface ContributionDay {
  /** The day as "2026-03-09" */
  date: string;
  /** How much happened that day */
  count: number;
  /** 0 (nothing) to 4 (most). Worked out from the counts when left out. */
  level?: number;
}

type ContributionsBandProps = Omit<
  ComponentProps<"div">,
  "children" | "ref"
> & {
  /** One entry per day, oldest first, with no days missing */
  days: ContributionDay[];
  /** Five CSS colours, from an empty day to the busiest */
  colors?: readonly string[];
  /** The day a week starts on: 0 is Sunday, 1 is Monday */
  weekStart?: 0 | 1;
  /** Fade the band out at its left and right ends */
  fade?: boolean;
  /** The narrowest the whole band is drawn, in pixels. A narrower box crops the oldest weeks instead of shrinking the squares further. */
  minWidth?: number;
  /** Pop the cells in from the middle the first time it is seen */
  animate?: boolean;
  /** The word after the count: one of them, then several */
  unit?: readonly [string, string];
  /** What a screen reader hears. Defaults to the total and the unit. */
  label?: string;
  /** Draws your own tooltip content for a day */
  tooltip?: (day: ContributionDay) => ReactNode;
  /** BCP 47 locale for the numbers and the date */
  locale?: string;
};

// The grid is drawn in these units and scaled to the width it is given
const BLOCK = 13;
const GAP = 4;
const CELL = BLOCK + GAP;
const ROWS = 7;
const RADIUS = 3;
// Seconds for the pop to travel from the middle to both ends
const REVEAL = 1;
const BAND_HEIGHT = ROWS * CELL - GAP;

const DEFAULT_COLORS = [
  "color-mix(in oklab, var(--primary) 7%, transparent)",
  "color-mix(in oklab, var(--primary) 24%, transparent)",
  "color-mix(in oklab, var(--primary) 44%, transparent)",
  "color-mix(in oklab, var(--primary) 66%, transparent)",
  "color-mix(in oklab, var(--primary) 90%, transparent)",
];

const SIDE_FADE =
  "[mask-image:linear-gradient(to_right,transparent_0%,black_6%,black_94%,transparent_100%)]";

const STYLES = `
@keyframes jw-cband-pop {
  from { opacity: 0; transform: scale(0); }
  to { opacity: 1; transform: scale(1); }
}
.jw-cband-cell { transform-box: fill-box; transform-origin: center; }
.jw-cband[data-in="false"] .jw-cband-cell { opacity: 0; }
.jw-cband[data-in="true"] .jw-cband-cell {
  animation: jw-cband-pop 350ms cubic-bezier(0.34, 1.56, 0.64, 1) var(--d, 0s) both;
}
.jw-cband-tip {
  transition: left 140ms ease-out, top 140ms ease-out, opacity 140ms ease-out;
}
@media (prefers-reduced-motion: reduce) {
  .jw-cband .jw-cband-cell { opacity: 1 !important; animation: none !important; }
  .jw-cband-tip { transition: none; }
}
`;

interface Cell {
  day: ContributionDay;
  key: string;
  wi: number;
  di: number;
  fill: string;
  delay: string;
}

interface Hover {
  day: ContributionDay;
  wi: number;
  di: number;
  /** Where the tooltip points, in percent of the band's own box */
  left: number;
  top: number;
}

/** 0 to 4 from the day's own level, or from its share of the busiest day */
function levelOf(day: ContributionDay, max: number) {
  if (typeof day.level === "number") {
    return Math.max(0, Math.min(4, Math.round(day.level)));
  }
  if (day.count <= 0 || max <= 0) {
    return 0;
  }
  return Math.max(1, Math.min(4, Math.ceil((day.count / max) * 4)));
}

/** A small delay that looks random but is the same on every render, so the
    server and the browser agree */
function jitter(wi: number, di: number) {
  return (((wi * 7 + di + 1) * 9301 + 49_297) % 233_280) / 233_280;
}

/** Later the further a week is from the middle, easing out toward the ends */
function sweepDelay(wi: number, centre: number, half: number) {
  const distance = Math.min(1, Math.abs(wi - centre) / Math.max(1, half));
  return REVEAL * (1 - Math.sqrt(1 - distance));
}

/** Lays the days out a week to a column, each on its weekday row */
function layOut(
  days: ContributionDay[],
  weekStart: number,
  colors: readonly string[]
) {
  const first = days[0];
  if (!first) {
    return { cells: [] as Cell[], weeks: 0, total: 0 };
  }
  const offset =
    (new Date(`${first.date}T00:00:00Z`).getUTCDay() - weekStart + 7) % 7;
  const weeks = Math.ceil((offset + days.length) / 7);
  const centre = (weeks - 1) / 2;
  let max = 0;
  let total = 0;
  for (const day of days) {
    max = Math.max(max, day.count);
    total += day.count;
  }
  const cells = days.map((day, index): Cell => {
    const wi = Math.floor((offset + index) / 7);
    const di = (offset + index) % 7;
    const delay = sweepDelay(wi, centre, weeks / 2) + jitter(wi, di) * 0.18;
    return {
      day,
      key: day.date,
      wi,
      di,
      fill: colors[levelOf(day, max)] ?? colors[0] ?? "currentColor",
      delay: `${delay.toFixed(3)}s`,
    };
  });
  return { cells, weeks, total };
}

/** Keeps the tooltip inside the band near its two ends */
function tipShift(x: number) {
  if (x < 14) {
    return "translate(-14px, calc(-100% - 10px))";
  }
  if (x > 86) {
    return "translate(calc(-100% + 14px), calc(-100% - 10px))";
  }
  return "translate(-50%, calc(-100% - 10px))";
}

/**
 * A stretch of days drawn as one band of squares, a week to a column, the
 * way a contribution calendar looks. The squares pop in from the middle, and
 * the day under the pointer shows its count in a tooltip that glides along.
 */
function ContributionsBand({
  days,
  colors = DEFAULT_COLORS,
  weekStart = 0,
  fade = false,
  minWidth = 560,
  animate = true,
  unit = ["contribution", "contributions"],
  label,
  tooltip,
  locale = "en-US",
  className,
  ...props
}: ContributionsBandProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [hover, setHover] = useState<Hover | null>(null);
  const [open, setOpen] = useState(false);

  const { cells, weeks, total } = useMemo(
    () => layOut(days, weekStart, colors),
    [days, weekStart, colors]
  );
  const grid = useMemo(() => {
    const map = new Map<string, ContributionDay>();
    for (const cell of cells) {
      map.set(`${cell.wi}-${cell.di}`, cell.day);
    }
    return map;
  }, [cells]);
  const numbers = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const dates = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
    [locale]
  );

  useEffect(() => {
    const el = ref.current;
    if (!(el && animate)) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [animate]);

  if (weeks === 0) {
    return null;
  }

  const width = weeks * CELL - GAP;
  const noun = (count: number) => (count === 1 ? unit[0] : unit[1]);

  const point = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }
    const x = ((event.clientX - rect.left) / rect.width) * width;
    const y = ((event.clientY - rect.top) / rect.height) * BAND_HEIGHT;
    const wi = Math.floor(x / CELL);
    const di = Math.floor(y / CELL);
    const day = grid.get(`${wi}-${di}`);
    if (!day) {
      setOpen(false);
      return;
    }
    // The band can be wider than its box and cropped, so the tooltip is placed
    // from where the square really is on screen, not from its place in the grid
    const box = ref.current?.getBoundingClientRect() ?? rect;
    const cx = rect.left + ((wi * CELL + BLOCK / 2) / width) * rect.width;
    const cy = rect.top + ((di * CELL) / BAND_HEIGHT) * rect.height;
    const left = ((cx - box.left) / Math.max(1, box.width)) * 100;
    const top = ((cy - box.top) / Math.max(1, box.height)) * 100;
    setOpen(true);
    setHover((current) =>
      current && current.wi === wi && current.di === di
        ? current
        : { day, wi, di, left, top }
    );
  };

  const leave = (event: PointerEvent<SVGSVGElement>) => {
    // A finger lifting keeps the day it tapped on show; a mouse leaving hides it
    if (event.pointerType === "mouse") {
      setOpen(false);
    }
  };

  const tipX = hover ? hover.left : 50;
  const tipY = hover ? hover.top : 0;

  return (
    <div
      className={cn("jw-cband relative w-full", className)}
      data-in={animate ? seen : "static"}
      data-slot="contributions-band"
      ref={ref}
      {...props}
    >
      <style>{STYLES}</style>
      {/* Laid out from the end, so a cropped band keeps the newest weeks. The
          padding gives the ring round a top or bottom square room in the mask. */}
      <div
        className={cn(
          "-my-1 flex items-start justify-end overflow-x-clip py-1",
          fade && SIDE_FADE
        )}
      >
        {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: the pointer only drives the tooltip, the label carries the total */}
        <svg
          aria-label={
            label ??
            `${numbers.format(total)} ${noun(total)} in ${days.length} days`
          }
          className="block h-auto w-full min-w-(--band-min) shrink-0 cursor-crosshair touch-pan-y overflow-visible"
          onPointerDown={point}
          onPointerLeave={leave}
          onPointerMove={point}
          role="img"
          style={{ "--band-min": `${minWidth}px` } as CSSProperties}
          viewBox={`0 0 ${width} ${BAND_HEIGHT}`}
        >
          {cells.map((cell) => (
            <rect
              className="jw-cband-cell fill-(--cell)"
              height={BLOCK}
              key={cell.key}
              rx={RADIUS}
              style={
                { "--cell": cell.fill, "--d": cell.delay } as CSSProperties
              }
              width={BLOCK}
              x={cell.wi * CELL}
              y={cell.di * CELL}
            />
          ))}
          {hover && open ? (
            <rect
              className="text-foreground"
              fill="none"
              height={BLOCK + 4}
              pointerEvents="none"
              rx={RADIUS + 2}
              stroke="currentColor"
              strokeWidth={1.5}
              width={BLOCK + 4}
              x={hover.wi * CELL - 2}
              y={hover.di * CELL - 2}
            />
          ) : null}
        </svg>
      </div>
      {hover ? (
        <div
          aria-hidden="true"
          className={cn(
            "jw-cband-tip pointer-events-none absolute top-(--tip-y) left-(--tip-x) z-10 whitespace-nowrap rounded-lg bg-popover/85 px-2.5 py-1.5 text-muted-foreground text-xs shadow-md ring-1 ring-foreground/10 backdrop-blur-md [transform:var(--tip-shift)]",
            open ? "opacity-100" : "opacity-0"
          )}
          data-slot="contributions-band-tooltip"
          style={
            {
              "--tip-x": `${tipX.toFixed(2)}%`,
              "--tip-y": `${tipY.toFixed(2)}%`,
              "--tip-shift": tipShift(tipX),
            } as CSSProperties
          }
        >
          {tooltip ? (
            tooltip(hover.day)
          ) : (
            <>
              <span className="font-medium text-foreground tabular-nums">
                {numbers.format(hover.day.count)}
              </span>{" "}
              {noun(hover.day.count)} on{" "}
              {dates.format(new Date(`${hover.day.date}T00:00:00Z`))}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}

export { ContributionsBand, type ContributionDay, type ContributionsBandProps };
