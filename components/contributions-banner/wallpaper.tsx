"use client";

import { getYear, parseISO } from "date-fns";
import { use, useMemo } from "react";
import { groupByWeeks } from "@/components/contribution-graph/data";
import type { Activity } from "@/components/contribution-graph/types";
import { BandSvg, cellJitter } from "./band-svg";
import { BLOCK, type HoverState } from "./grid";
import { YearBand } from "./year-band";

export function Wallpaper({
  data,
  hovered,
  onHoverChange,
  fullPage = false,
  reduced = false,
}: {
  data: Activity[];
  hovered: HoverState;
  onHoverChange: (state: HoverState) => void;
  fullPage?: boolean;
  reduced?: boolean;
}) {
  const weeks = useMemo(() => groupByWeeks(data), [data]);
  if (!weeks.length) return null;

  const yearBands = useMemo(() => {
    if (!fullPage) return null;
    const byYear = new Map<number, Activity[]>();
    for (const a of data) {
      const y = getYear(parseISO(a.date));
      if (!byYear.has(y)) byYear.set(y, []);
      byYear.get(y)!.push(a);
    }
    return [...byYear.entries()]
      .sort(([a], [b]) => b - a)
      .map(([, acts]) => groupByWeeks(acts));
  }, [data, fullPage]);

  // Only used for home banner (fullPage uses per-YearBand jitter)
  const jitter = useMemo(() => {
    if (fullPage) return new Map<string, number>();
    return cellJitter(weeks);
  }, [weeks, fullPage]);

  if (fullPage && yearBands && yearBands.length > 0) {
    const maxWeeks = Math.max(...yearBands.map((b) => b.length));
    const centerWi = (maxWeeks - 1) / 2;

    return (
      <div
        className="cursor-crosshair"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: BLOCK,
          width: "100%",
        }}
      >
        {yearBands.map((band, ti) => (
          <YearBand
            band={band}
            centerWi={centerWi}
            hovered={hovered}
            key={ti}
            maxWeeks={maxWeeks}
            onHoverChange={onHoverChange}
            reduced={reduced}
            ti={ti}
          />
        ))}
      </div>
    );
  }

  // Home banner: single band
  return (
    <BandSvg
      centerWi={(weeks.length - 1) / 2}
      halfSpan={weeks.length / 2}
      hovered={hovered}
      jitter={jitter}
      onHoverChange={onHoverChange}
      reduced={reduced}
      style={{ display: "block", width: "100%", height: "auto" }}
      ti={0}
      weeks={weeks}
    />
  );
}

export function BannerContent({
  contributions,
  hovered,
  onHoverChange,
  fullPage,
  reduced,
}: {
  contributions: Promise<Activity[]>;
  hovered: HoverState;
  onHoverChange: (state: HoverState) => void;
  fullPage?: boolean;
  reduced?: boolean;
}) {
  const data = use(contributions);
  return (
    <Wallpaper
      data={data}
      fullPage={fullPage}
      hovered={hovered}
      onHoverChange={onHoverChange}
      reduced={reduced}
    />
  );
}
