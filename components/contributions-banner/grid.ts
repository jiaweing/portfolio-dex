import {
  differenceInCalendarDays,
  eachDayOfInterval,
  formatISO,
  getDay,
  nextDay,
  parseISO,
  subWeeks,
} from "date-fns";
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

export function buildWeeks(activities: Activity[]) {
  if (!activities.length) return [];
  const sorted = [...activities].sort((a, b) => a.date.localeCompare(b.date));
  const map = new Map(activities.map((a) => [a.date, a]));

  const filled: Activity[] = eachDayOfInterval({
    start: parseISO(sorted[0]!.date),
    end: parseISO(sorted[sorted.length - 1]!.date),
  }).map((day) => {
    const date = formatISO(day, { representation: "date" });
    return map.get(date) ?? { date, count: 0, level: 0 };
  });

  const firstDate = parseISO(filled[0]!.date);
  const calStart =
    getDay(firstDate) === 0 ? firstDate : subWeeks(nextDay(firstDate, 0), 1);
  const pad = differenceInCalendarDays(firstDate, calStart);
  const padded = [...Array(pad).fill(undefined), ...filled] as Array<
    Activity | undefined
  >;
  const n = Math.ceil(padded.length / 7);
  return Array.from({ length: n }, (_, i) => padded.slice(i * 7, i * 7 + 7));
}

export function sweepDelay(wi: number, centerWi: number, halfWeeks: number) {
  const dist = Math.abs(wi - centerWi) / halfWeeks;
  return REVEAL_DURATION * (1 - Math.sqrt(1 - Math.min(1, dist)));
}

export const cellPopStyle = {
  transformBox: "fill-box" as const,
  transformOrigin: "center",
} as const;
