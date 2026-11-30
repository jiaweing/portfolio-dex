import type { Activity } from "@/components/contribution-graph/types";

export const BLOCK = 13;
export const GAP = 4;
export const CELL = BLOCK + GAP;
export const ROWS = 7;
export const RADIUS = 3;

export const REVEAL_DURATION = 1.0;
export const SWEEP_EDGE_PCT = 8;

export type HoverState = {
  activity: Activity;
  x: number;
  y: number;
  date: string;
  ti: number;
  wi: number;
  di: number;
} | null;

export function sweepDelay(wi: number, centerWi: number, halfWeeks: number) {
  const dist = Math.abs(wi - centerWi) / halfWeeks;
  return REVEAL_DURATION * (1 - Math.sqrt(1 - Math.min(1, dist)));
}

export const cellPopStyle = {
  transformBox: "fill-box" as const,
  transformOrigin: "center",
} as const;
