"use client";

import {
  type ComponentProps,
  type CSSProperties,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

interface TileMapDay {
  /** The day as "2026-03-09" */
  date: string;
  /** How much happened that day */
  count: number;
  /** 0 (nothing) to 4 (most). Worked out from the counts when left out. */
  level?: number;
}

/** What the map counts, and how a day's count reads */
interface TileMapUnit {
  /** How a day's count is written */
  amount: (count: number) => string;
  /** The word after the count */
  noun: (count: number) => string;
  /** The word at the empty end of the key */
  quiet: string;
  /** The word at the busy end of the key */
  loud: string;
}

type TileMapProps = Omit<ComponentProps<"div">, "children" | "ref"> & {
  /** One entry per day, oldest first, with no days missing */
  days: TileMapDay[];
  /**
   * The day that gets a ring and is read out while nothing is hovered.
   * Left out, it is the busiest day. Pass null for no such day.
   */
  best?: TileMapDay | null;
  /** What is said after the best day's date */
  bestNote?: string;
  /** The wording: how a count is written, its noun and the key's two ends */
  unit?: Partial<TileMapUnit>;
  /** Five CSS colours, from an empty day to the busiest */
  colors?: readonly string[];
  /** The day a week starts on: 0 is Sunday, 1 is Monday */
  weekStart?: 0 | 1;
  /** The narrowest the map gets, in pixels, before it scrolls sideways */
  minWidth?: number;
  /** Which end shows first when the map has to scroll */
  startAt?: "start" | "end";
  /** BCP 47 locale for the month names and the date */
  locale?: string;
};

const DEFAULT_COLORS = [
  "color-mix(in oklab, var(--foreground) 10%, transparent)",
  "color-mix(in oklab, var(--primary) 30%, transparent)",
  "color-mix(in oklab, var(--primary) 52%, transparent)",
  "color-mix(in oklab, var(--primary) 76%, transparent)",
  "var(--primary)",
];

const LEVELS = [0, 1, 2, 3, 4];

const STYLES = `
@keyframes jw-tmap-pop {
  from { opacity: 0; transform: scale(0); }
  to { opacity: 1; transform: scale(1); }
}
.jw-tmap-grid {
  display: grid;
  grid-template-rows: repeat(7, 1fr);
  grid-template-columns: repeat(var(--jw-tmap-weeks), minmax(0, 1fr));
  grid-auto-flow: column;
  gap: 3px;
}
.jw-tmap [data-l] { display: block; aspect-ratio: 1; border-radius: 3px; }
.jw-tmap [data-l="0"] { background: var(--jw-tmap-0); }
.jw-tmap [data-l="1"] { background: var(--jw-tmap-1); }
.jw-tmap [data-l="2"] { background: var(--jw-tmap-2); }
.jw-tmap [data-l="3"] { background: var(--jw-tmap-3); }
.jw-tmap [data-l="4"] { background: var(--jw-tmap-4); }
.jw-tmap [data-l="x"] { visibility: hidden; }
.jw-tmap-grid [data-l] { transition: scale 120ms ease; }
.jw-tmap[data-in="false"] .jw-tmap-grid [data-l] { opacity: 0; }
.jw-tmap[data-in="true"] .jw-tmap-grid [data-l] {
  animation: jw-tmap-pop 420ms cubic-bezier(0.2, 1.5, 0.4, 1) both;
  animation-delay: calc(var(--i) * 11ms);
}
.jw-tmap-grid [data-best="true"] {
  position: relative;
  z-index: 1;
  outline: 2px solid var(--foreground);
  outline-offset: 1.5px;
}
.jw-tmap-grid [data-l]:hover {
  position: relative;
  z-index: 2;
  outline: 2px solid var(--foreground);
  scale: 1.7;
}
@media (prefers-reduced-motion: reduce) {
  .jw-tmap .jw-tmap-grid [data-l] {
    opacity: 1 !important;
    animation: none !important;
    transition: none;
  }
  .jw-tmap .jw-tmap-grid [data-l]:hover { scale: none; }
}
`;

interface Tile {
  key: string;
  day: TileMapDay | null;
  level: number | "x";
  /** Week plus weekday, so the pop runs corner to corner */
  order: number;
}

function levelOf(day: TileMapDay, max: number) {
  if (typeof day.level === "number") {
    return Math.max(0, Math.min(4, Math.round(day.level)));
  }
  if (day.count <= 0 || max <= 0) {
    return 0;
  }
  return Math.max(1, Math.min(4, Math.ceil((day.count / max) * 4)));
}

const utc = (date: string) => new Date(`${date}T00:00:00Z`);

interface MonthMark {
  key: string;
  date: string;
  week: number;
}

interface Layout {
  tiles: Tile[];
  weeks: number;
  busiest: TileMapDay | null;
  months: MonthMark[];
}

/** The tiles in grid order, the busiest day, and where each month starts */
function layOut(days: TileMapDay[], weekStart: number): Layout {
  const first = days[0];
  if (!first) {
    return { tiles: [], weeks: 0, busiest: null, months: [] };
  }
  const offset = (utc(first.date).getUTCDay() - weekStart + 7) % 7;
  let max = 0;
  for (const day of days) {
    max = Math.max(max, day.count);
  }
  // The first of the busiest days, if two tie
  const busiest =
    max > 0 ? (days.find((day) => day.count === max) ?? null) : null;
  const tiles: Tile[] = [];
  for (let pad = 0; pad < offset; pad++) {
    tiles.push({ key: `pad-${pad}`, day: null, level: "x", order: pad });
  }
  const months: MonthMark[] = [];
  for (const [index, day] of days.entries()) {
    const week = Math.floor((offset + index) / 7);
    tiles.push({
      key: day.date,
      day,
      level: levelOf(day, max),
      order: week + ((offset + index) % 7),
    });
    if (index === 0 || day.date.endsWith("-01")) {
      months.push({ key: day.date.slice(0, 7), date: day.date, week });
    }
  }
  // A short first month would sit on top of the next one's name
  const second = months[1];
  if (second && second.week < 3) {
    months.shift();
  }
  return { tiles, weeks: Math.ceil(tiles.length / 7), busiest, months };
}

/**
 * A stretch of days as a map of tiles, a week to a column, with month names
 * under it, a key from quiet to loud, and a line that reads out the day
 * under the pointer. The best day wears a ring and is read out by default.
 */
function TileMap({
  days,
  best,
  bestNote = "the best day of the year",
  unit,
  colors = DEFAULT_COLORS,
  weekStart = 0,
  minWidth = 660,
  startAt = "end",
  locale = "en-US",
  className,
  style,
  ...props
}: TileMapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [hover, setHover] = useState<TileMapDay | null>(null);

  const { tiles, weeks, busiest, months } = useMemo(
    () => layOut(days, weekStart),
    [days, weekStart]
  );
  const numbers = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const monthName = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }),
    [locale]
  );
  const dayName = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }),
    [locale]
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // When the map is wider than its box, open on the recent end
  useEffect(() => {
    const el = scroller.current;
    if (el && startAt === "end" && el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [startAt]);

  const flagged = best === undefined ? busiest : best;
  const shown = hover ?? flagged;
  const amount = unit?.amount ?? ((count: number) => numbers.format(count));
  const noun =
    unit?.noun ??
    ((count: number) => (count === 1 ? "contribution" : "contributions"));

  const vars = {
    "--jw-tmap-weeks": weeks,
    "--jw-tmap-min": `${minWidth}px`,
    "--jw-tmap-0": colors[0],
    "--jw-tmap-1": colors[1],
    "--jw-tmap-2": colors[2],
    "--jw-tmap-3": colors[3],
    "--jw-tmap-4": colors[4],
    ...style,
  } as CSSProperties;

  return (
    <div
      className={cn("jw-tmap w-full", className)}
      data-in={seen}
      data-slot="tile-map"
      ref={ref}
      style={vars}
      {...props}
    >
      <style>{STYLES}</style>
      <div className="overflow-x-auto pb-2" ref={scroller}>
        <div className="min-w-(--jw-tmap-min) px-1 pt-1.5">
          <div
            aria-hidden="true"
            className="jw-tmap-grid"
            onPointerLeave={(event) => {
              // A tap keeps its day on show; a mouse leaving goes back to the best
              if (event.pointerType === "mouse") {
                setHover(null);
              }
            }}
          >
            {tiles.map((tile) => (
              <span
                data-best={tile.day !== null && tile.day.date === flagged?.date}
                data-l={tile.level}
                key={tile.key}
                onPointerEnter={() => {
                  if (tile.day) {
                    setHover(tile.day);
                  }
                }}
                style={{ "--i": tile.order } as CSSProperties}
              />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="mt-2 grid grid-cols-[repeat(var(--jw-tmap-weeks),minmax(0,1fr))] whitespace-nowrap font-semibold text-muted-foreground text-xs"
          >
            {months.map((month) => (
              <span
                className="col-start-(--week) row-start-1"
                key={month.key}
                style={{ "--week": month.week + 1 } as CSSProperties}
              >
                {monthName.format(utc(month.date))}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5">
        <p
          aria-live="polite"
          className="flex min-h-9 items-baseline gap-2.5 font-medium text-sm"
          data-slot="tile-map-readout"
        >
          {shown ? (
            <>
              <b className="font-semibold text-3xl tabular-nums leading-none">
                {amount(shown.count)}
              </b>
              <span>
                {noun(shown.count)} on {dayName.format(utc(shown.date))}
                {shown.date === flagged?.date && bestNote
                  ? `, ${bestNote}`
                  : ""}
              </span>
            </>
          ) : null}
        </p>
        <p
          aria-hidden="true"
          className="flex items-center gap-1.5 font-semibold text-muted-foreground text-xs"
        >
          <span>{unit?.quiet ?? "quiet"}</span>
          {LEVELS.map((level) => (
            <span className="w-3.5" data-l={level} key={level} />
          ))}
          <span>{unit?.loud ?? "busy"}</span>
        </p>
      </div>
    </div>
  );
}

export { TileMap, type TileMapDay, type TileMapProps, type TileMapUnit };
