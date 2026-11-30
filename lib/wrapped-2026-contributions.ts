import mainSnapshot from "@/data/contributions-2026.json";
import hqSnapshot from "@/data/contributions-2026-amajorhq.json";

/* The GitHub calendar of 2026 Wrapped. It counts two accounts: jiaweing and
   amajorhq, Jia Wei's second account (created Jul 2026, used by no one else).

   The page asks the contributions API for both. data/contributions-2026.json
   (jiaweing, every day of the year) and data/contributions-2026-amajorhq.json
   (amajorhq, only its active days) are the same calendars as the API returned
   them on 30 Nov 2026. They stand in for an account the API does not answer
   for, and their sum is the figure the share cards print. To refresh them,
   save /v4/<account>?y=2026 from the API and keep the 2026 days. */

/** One day of a year's calendar, as the contributions API returns it; the
    tokens chapter lays its days out in the same shape */
export interface CalendarDay {
  count: number;
  date: string;
  level: number;
}

const YEAR = "2026";

const ofYear = (days: CalendarDay[]) =>
  days.filter((d) => d.date.startsWith(YEAR));

/** One calendar with the second account's days added on */
function addAccount(base: CalendarDay[], extra: CalendarDay[]): CalendarDay[] {
  const byDate = new Map(extra.map((d) => [d.date, d] as const));
  return base.map((d) => {
    const more = byDate.get(d.date);
    return more
      ? {
          ...d,
          count: d.count + more.count,
          level: Math.max(d.level, more.level),
        }
      : d;
  });
}

/** The year's calendar from what the API returned for each account. An
    account with no days from the API (it failed or was rate limited) uses
    its saved calendar, so the total never drops to one account or to zero. */
export function wrappedCalendar(
  main: CalendarDay[],
  hq: CalendarDay[]
): CalendarDay[] {
  const liveMain = ofYear(main);
  const liveHq = ofYear(hq);
  return addAccount(
    liveMain.length > 0 ? liveMain : mainSnapshot,
    liveHq.length > 0 ? liveHq : hqSnapshot
  );
}

/** Both saved calendars together: 6,363 contributions on 30 Nov 2026 */
export const SNAPSHOT_CONTRIBUTIONS = wrappedCalendar([], []).reduce(
  (sum, d) => sum + d.count,
  0
);
