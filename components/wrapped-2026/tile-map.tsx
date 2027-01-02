"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { formatDay, MONTH_SHORT, nf } from "@/lib/format";
import type { CalendarDay } from "@/lib/wrapped-2026-contributions";
import { useSeen } from "./hooks";
import type { Vars } from "./parts";

/* A year of days laid out like a tile map, a week to a column, with a key
   from quiet to loud and a line that reads out the day under the pointer.
   The grind chapter maps contributions on it, the AI chapter tokens. */

/** What the map counts, and how a day's count reads */
export interface MapUnit {
  /** How a day's count is written, and the word after it */
  amount: (count: number) => string;
  noun: (count: number) => string;
  /** The words for each end of the key */
  quiet: string;
  loud: string;
}

const CONTRIBUTIONS: MapUnit = {
  amount: (n) => nf.format(n),
  noun: (n) => (n === 1 ? "contribution" : "contributions"),
  quiet: "quiet",
  loud: "on fire",
};

export function TileMap({
  days,
  best,
  unit = CONTRIBUTIONS,
}: {
  days: CalendarDay[];
  best?: CalendarDay;
  unit?: MapUnit;
}) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.3);
  const [hover, setHover] = useState<CalendarDay | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  // On a phone the map is wider than the screen: start at the recent end,
  // where the best day is
  useEffect(() => {
    const el = scroller.current;
    if (el && el.scrollWidth > el.clientWidth) {
      el.scrollLeft = el.scrollWidth;
    }
  }, []);

  const weeks = useMemo(() => {
    if (days.length === 0) {
      return [];
    }
    // Pad the front so Jan 1 sits on its weekday row
    const first = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    const padded: (CalendarDay | null)[] = [
      ...new Array(first).fill(null),
      ...days,
    ];
    const out: (CalendarDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      out.push(padded.slice(i, i + 7));
    }
    return out;
  }, [days]);

  const shown = hover ?? best;
  const grid: Vars = { "--weeks": weeks.length };

  return (
    <div className="u26-map" data-in={seen} ref={ref}>
      <div className="u26-map-scroll" ref={scroller}>
        <div className="u26-map-inner">
          <div
            aria-label="The year as a map, one square for each day"
            className="u26-map-grid"
            onPointerLeave={() => setHover(null)}
            role="img"
            style={grid}
          >
            {weeks.flatMap((week, wi) =>
              week.map((day, di) => {
                const cell: Vars = { "--i": wi + di };
                return (
                  <i
                    data-best={day !== null && day.date === best?.date}
                    data-l={day ? day.level : "x"}
                    // biome-ignore lint/suspicious/noArrayIndexKey: days are positional
                    key={`${wi}-${di}`}
                    onPointerEnter={() => day && setHover(day)}
                    style={cell}
                  />
                );
              })
            )}
          </div>
          <div aria-hidden="true" className="u26-map-months">
            {MONTH_SHORT.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="u26-map-foot">
        <p className="u26-map-read">
          {shown ? (
            <>
              <b className="u26-num">{unit.amount(shown.count)}</b>
              <span>
                {unit.noun(shown.count)} on {formatDay(shown.date)}
                {shown.date === best?.date ? ", the best day of the year" : ""}
              </span>
            </>
          ) : null}
        </p>
        <p aria-hidden="true" className="u26-map-key">
          <span>{unit.quiet}</span>
          <i data-l="0" />
          <i data-l="1" />
          <i data-l="2" />
          <i data-l="3" />
          <i data-l="4" />
          <span>{unit.loud}</span>
        </p>
      </div>
    </div>
  );
}
