"use client";

import { useInView } from "framer-motion";
import { useMemo, useRef } from "react";
import type { Week } from "@/components/contribution-graph/types";
import { BAND_HEIGHT, BandSvg, bandWidth, cellJitter } from "./band-svg";
import type { HoverState } from "./grid";

export function YearBand({
  band,
  ti,
  centerWi,
  maxWeeks,
  hovered,
  onHoverChange,
  reduced,
}: {
  band: Week[];
  ti: number;
  centerWi: number;
  maxWeeks: number;
  hovered: HoverState;
  onHoverChange: (state: HoverState) => void;
  reduced: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "300px 0px" });
  const jitter = useMemo(() => cellJitter(band), [band]);
  const vw = bandWidth(band.length);

  return (
    <div
      ref={ref}
      style={{ width: "100%", aspectRatio: `${vw} / ${BAND_HEIGHT}` }}
    >
      {inView && (
        <BandSvg
          centerWi={centerWi}
          halfSpan={maxWeeks / 2}
          hovered={hovered}
          jitter={jitter}
          onHoverChange={onHoverChange}
          reduced={reduced}
          style={{ display: "block", width: "100%" }}
          ti={ti}
          weeks={band}
        />
      )}
    </div>
  );
}
