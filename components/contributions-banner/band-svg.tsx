"use client";

import type { CSSProperties } from "react";
import type { Week } from "@/components/contribution-graph/types";
import { useContribPalette } from "@/hooks/use-contrib-palette";
import {
  BLOCK,
  CELL,
  cellPopStyle,
  GAP,
  type HoverState,
  RADIUS,
  ROWS,
  sweepDelay,
} from "./grid";

/** A random pop-in delay of up to 0.18 s for every cell, keyed "week-day" */
export function cellJitter(weeks: Week[]) {
  const map = new Map<string, number>();
  for (const [wi, week] of weeks.entries()) {
    for (const di of week.keys()) {
      map.set(`${wi}-${di}`, Math.random() * 0.18);
    }
  }
  return map;
}

/** Height of a seven day band, in grid units */
export const BAND_HEIGHT = ROWS * CELL - GAP;

/** Width of a band of `weeks` weeks, in grid units */
export const bandWidth = (weeks: number) => weeks * CELL - GAP;

/**
 * One band of contribution cells. Cells pop in sweeping out from `centerWi`
 * (spread over `halfSpan` weeks) plus their jitter, and the hovered cell of
 * band `ti` gets a ring.
 */
export function BandSvg({
  weeks,
  ti,
  centerWi,
  halfSpan,
  jitter,
  hovered,
  onHoverChange,
  reduced,
  style,
}: {
  weeks: Week[];
  ti: number;
  centerWi: number;
  halfSpan: number;
  jitter: Map<string, number>;
  hovered: HoverState;
  onHoverChange: (state: HoverState) => void;
  reduced: boolean;
  style: CSSProperties;
}) {
  const palette = useContribPalette();
  const vw = bandWidth(weeks.length);
  const vh = BAND_HEIGHT;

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
    if (hovered?.ti === ti && hovered.wi === wi && hovered.di === di) {
      return;
    }
    onHoverChange({
      activity,
      x: rect.left + ((wi * CELL + BLOCK / 2) / vw) * rect.width,
      y: rect.top + ((di * CELL) / vh) * rect.height,
      date: activity.date,
      ti,
      wi,
      di,
    });
  };

  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: decorative grid, the hover tooltip carries the numbers
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: mouse hover only drives the tooltip
    <svg
      className="cursor-crosshair"
      onMouseLeave={() => onHoverChange(null)}
      onMouseMove={handleMouseMove}
      overflow="visible"
      preserveAspectRatio="xMidYMid meet"
      style={style}
      viewBox={`0 0 ${vw} ${vh}`}
    >
      {weeks.map((week, wi) => {
        const base = reduced ? 0 : sweepDelay(wi, centerWi, halfSpan);
        return week.map((activity, di) => {
          if (!activity) {
            return null;
          }
          const isHovered =
            hovered?.ti === ti && hovered?.wi === wi && hovered?.di === di;
          const delay = base + (jitter.get(`${wi}-${di}`) ?? 0);
          return (
            <g
              // biome-ignore lint/suspicious/noArrayIndexKey: a cell is identified by its week and day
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
