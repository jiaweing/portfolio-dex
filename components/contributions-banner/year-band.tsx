"use client";

import { useInView } from "framer-motion";
import { useCallback, useMemo, useRef } from "react";
import { useContribPalette } from "@/hooks/use-contrib-palette";
import {
  BLOCK,
  type buildWeeks,
  CELL,
  cellPopStyle,
  GAP,
  type HoverState,
  RADIUS,
  ROWS,
  sweepDelay,
} from "./grid";

export function YearBand({
  band,
  ti,
  centerWi,
  maxWeeks,
  hovered,
  onHoverChange,
  reduced,
}: {
  band: ReturnType<typeof buildWeeks>;
  ti: number;
  centerWi: number;
  maxWeeks: number;
  hovered: HoverState;
  onHoverChange: (state: HoverState) => void;
  reduced: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "300px 0px" });
  const palette = useContribPalette();

  const jitter = useMemo(() => {
    const map = new Map<string, number>();
    band.forEach((week, wi) =>
      week.forEach((_, di) => map.set(`${wi}-${di}`, Math.random() * 0.18))
    );
    return map;
  }, [band]);

  const bandH = ROWS * CELL - GAP;
  const vw = band.length * CELL - GAP;

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const svg = e.currentTarget;
      const rect = svg.getBoundingClientRect();
      const svgX = (e.clientX - rect.left) * (vw / rect.width);
      const svgY = (e.clientY - rect.top) * (bandH / rect.height);
      const wi = Math.floor(svgX / CELL);
      const di = Math.floor(svgY / CELL);
      const activity = band[wi]?.[di];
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
        y: rect.top + ((di * CELL) / bandH) * rect.height,
        date: activity.date,
        ti,
        wi,
        di,
      });
    },
    [band, bandH, vw, ti, hovered, onHoverChange]
  );

  return (
    <div ref={ref} style={{ width: "100%", aspectRatio: `${vw} / ${bandH}` }}>
      {inView && (
        <svg
          className="cursor-crosshair"
          onMouseLeave={() => onHoverChange(null)}
          onMouseMove={handleMouseMove}
          overflow="visible"
          preserveAspectRatio="xMidYMid meet"
          style={{ display: "block", width: "100%" }}
          viewBox={`0 0 ${vw} ${bandH}`}
        >
          {band.map((week, wi) => {
            const base = reduced ? 0 : sweepDelay(wi, centerWi, maxWeeks / 2);
            return week.map((activity, di) => {
              if (!activity) return null;
              const isHovered =
                hovered?.ti === ti && hovered?.wi === wi && hovered?.di === di;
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
      )}
    </div>
  );
}
