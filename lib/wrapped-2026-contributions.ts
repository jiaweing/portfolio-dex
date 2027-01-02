import mainSnapshot from "@/data/contributions-2026.json";
import hqSnapshot from "@/data/contributions-2026-amajorhq.json";

/* The GitHub calendar of 2026 Wrapped. It counts two accounts: jiaweing and
   amajorhq, Jia Wei's second account (created Jul 2026, used by no one else).

   data/contributions-2026.json (jiaweing, every day of the year) and
   data/contributions-2026-amajorhq.json (amajorhq, only its active days) are
   the calendars as the contributions API returned them after the year ended.
   `bun run og:2026` saves them again, writes their sum to
   data/wrapped-2026-totals.json and redraws the share cards from it in one
   go, so the page, the cards and every text that goes with them agree. */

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

/** The year as it ended: both saved calendars in one. 2026 is over, so the
    page reads this and no longer asks the API. */
export const CALENDAR_2026: CalendarDay[] = wrappedCalendar([], []);
