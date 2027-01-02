import { formatISO, isValid, parse } from "date-fns";

/* Days as people type them and as the calendar holds them. A day is always
   "YYYY-MM-DD" here. A Date only stands for one at midnight in the browser's
   own zone, both ways, so no zone is ever converted. */

const WRITTEN = [
  "yyyy-M-d",
  "d MMM yyyy",
  "d MMMM yyyy",
  "MMM d yyyy",
  "MMMM d yyyy",
];
const SEPARATORS = /[\s,.]+/g;

/** The day a calendar's Date stands for, "2026-12-03" */
export function dayOf(date: Date) {
  return formatISO(date, { representation: "date" });
}

/** "3 Dec 2026", "December 3, 2026" or "2026-12-03" as "2026-12-03". Null
    for anything else, like a half typed date or 30 February. A form with
    slashes is not read, since 3/12 is two different days. */
export function parseDay(text: string): string | null {
  const plain = text.replace(SEPARATORS, " ").trim();
  for (const pattern of WRITTEN) {
    const date = parse(plain, pattern, new Date(2000, 0, 1));
    // A year still being typed reads as one long gone
    if (isValid(date) && date.getFullYear() >= 1000) {
      return dayOf(date);
    }
  }
  return null;
}
