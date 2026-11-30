import type { CalendarDay } from "@/lib/wrapped-2026-contributions";

/* What a calendar of days adds up to: the busiest day (the first one, if
   two tie), the longest run of days with something on them, how many days
   had anything, and the year's total. The grind chapter, the room's cards
   and its desk monitors all read the year from here. */
export function summarise(days: CalendarDay[]) {
  let best: CalendarDay | undefined;
  let streak = 0;
  let longest = 0;
  let active = 0;
  let total = 0;
  for (const d of days) {
    total += d.count;
    if (!best || d.count > best.count) {
      best = d;
    }
    if (d.count > 0) {
      active++;
      streak++;
      longest = Math.max(longest, streak);
    } else {
      streak = 0;
    }
  }
  return { best, longest, active, total };
}
