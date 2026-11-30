/* Number and date wording used across the site: one formatter and one list
   of month names, so a page never keeps its own copy. */

/** 1,234,567 */
export const nf = new Intl.NumberFormat("en-US");

/** 1.2M, 83.4K */
export const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Jan, Feb, Mar */
export const MONTH_SHORT = MONTH_NAMES.map((m) => m.slice(0, 3));

/** J, F, M */
export const MONTH_INITIALS = MONTH_NAMES.map((m) => m[0]);

/** "2026-03-09" as "Mar 9" */
export function formatDay(date: string) {
  const [, m, d] = date.split("-").map(Number);
  return `${MONTH_SHORT[m - 1]} ${d}`;
}

/** Sun, Mon, Tue */
export const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** 75 seconds as "1:15" */
export function formatClock(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
