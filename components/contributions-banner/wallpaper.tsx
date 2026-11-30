"use client";

import { getYear, parseISO } from "date-fns";
import { use, useMemo } from "react";
import type { Activity } from "@/components/contribution-graph";
import { useContribPalette } from "@/hooks/use-contrib-palette";
import {
  BLOCK,
  buildWeeks,
  CELL,
  cellPopStyle,
  GAP,
  type HoverState,
  RADIUS,
  ROWS,
  sweepDelay,
} from "./grid";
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
  const palette = useContribPalette();
  const weeks = useMemo(() => buildWeeks(data), [data]);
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
      .map(([, acts]) => buildWeeks(acts));
  }, [data, fullPage]);

  // Only used for home banner (fullPage uses per-YearBand jitter)
  const jitter = useMemo(() => {
    if (fullPage) return new Map<string, number>();
    const map = new Map<string, number>();
    weeks.forEach((week, wi) =>
      week.forEach((_, di) => map.set(`${wi}-${di}`, Math.random() * 0.18))
    );
    return map;
  }, [weeks, fullPage]);

  const bandH = ROWS * CELL - GAP;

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
  const vw = weeks.length * CELL - GAP;
  const vh = bandH;
  const centerWi = (weeks.length - 1) / 2;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const svgX = (e.clientX - rect.left) * (vw / rect.width);
    const svgY = (e.clientY - rect.top) * (vh / rect.height);
    const wi = Math.floor(svgX / CELL);
    const di = Math.floor(svgY / CELL);
    const activity = weeks[wi]?.[di];
    if (!activity) {
      onHoverChange(null);
      return;
    }
    if (hovered?.ti === 0 && hovered.wi === wi && hovered.di === di) {
      return;
    }
    onHoverChange({
      activity,
      x: rect.left + ((wi * CELL + BLOCK / 2) / vw) * rect.width,
      y: rect.top + ((di * CELL) / vh) * rect.height,
      date: activity.date,
      ti: 0,
      wi,
      di,
    });
  };

  return (
    <svg
      className="cursor-crosshair"
      onMouseLeave={() => onHoverChange(null)}
      onMouseMove={handleMouseMove}
      overflow="visible"
      preserveAspectRatio="xMidYMid meet"
      style={{ display: "block", width: "100%", height: "auto" }}
      viewBox={`0 0 ${vw} ${vh}`}
    >
      {weeks.map((week, wi) => {
        const base = reduced ? 0 : sweepDelay(wi, centerWi, weeks.length / 2);
        return week.map((activity, di) => {
          if (!activity) return null;
          const isHovered =
            hovered?.ti === 0 && hovered?.wi === wi && hovered?.di === di;
          const delay = base + (jitter.get(`${wi}-${di}`) ?? 0);
          return (
            <g
              key={`${wi}-${di}`}
              style={
                reduced
                  ? undefined
                  : {
                      ...cellPopStyle,
                      animation: `cellPop 0.35s cubic-bezier(0.34,1.56,0.64,1) ${delay.toFixed(3)}s both`,
                    }
              }
            >
              <rect
                fill={
                  palette.banner[Math.min(activity.level, 4)] ??
                  palette.banner[0]
                }
                height={BLOCK}
                rx={RADIUS}
                ry={RADIUS}
                width={BLOCK}
                x={wi * CELL}
                y={di * CELL}
              />
              {isHovered && (
                <rect
                  fill="none"
                  height={BLOCK + 4}
                  pointerEvents="none"
                  rx={RADIUS + 2}
                  ry={RADIUS + 2}
                  stroke={palette.highlight}
                  strokeWidth={1.5}
                  width={BLOCK + 4}
                  x={wi * CELL - 2}
                  y={di * CELL - 2}
                />
              )}
            </g>
          );
        });
      })}
    </svg>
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
