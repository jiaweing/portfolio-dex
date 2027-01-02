import saved from "@/data/wrapped-2026-totals.json";
import { nf } from "@/lib/format";

/* The two sums of 2026 Wrapped that the share cards, the meta tags and the
   share texts print. They are worked out once from the saved GitHub calendars
   and the year's social data, and kept in a file of their own: the share menu
   runs in the browser, which should not have to download a year of days for
   two numbers. `bun run og:2026` writes them again with the calendars, and
   lib/wrapped-2026-contributions.test.ts checks that they agree. */

/** Both accounts' contributions in 2026 */
export const CONTRIBUTIONS_2026 = saved.contributions;

/** Followers across the channels the page charts, on the last day of 2026 */
export const FOLLOWERS_2026 = saved.followers;

/** A total for something printed once and read for years: down to the full
    hundred with a plus, "22,400+", so it stays true if GitHub still counts a
    few more */
export function roundedTotal(total: number): string {
  if (total < 100) {
    return nf.format(total);
  }
  return `${nf.format(Math.floor(total / 100) * 100)}+`;
}

/** How many times last year's number this year's is: "3.1", and from ten up
    just "19". The page, the room and the share cards all print it this way. */
export function timesOver(now: number, then: number): string {
  const times = now / then;
  return times >= 10 ? String(Math.round(times)) : times.toFixed(1);
}
