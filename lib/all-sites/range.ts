/* Date ranges for the all-sites stats view. Every range is made of whole
   days and ends yesterday in Singapore, so no source shows a half day. Shared
   with the client, so the picker and the server agree on the same ranges. */

export const PRESETS = [
  { id: "7d", label: "7 days", days: 7 },
  { id: "28d", label: "28 days", days: 28 },
  { id: "90d", label: "90 days", days: 90 },
  { id: "6mo", label: "6 months", days: 182 },
  { id: "12mo", label: "12 months", days: 365 },
] as const;

export type PresetId = (typeof PRESETS)[number]["id"];

export const DEFAULT_PRESET: PresetId = "28d";

/** Search Console keeps 16 months, the longest of the three sources */
export const MAX_DAYS = 486;

const DAY_MS = 86_400_000;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export interface DayRange {
  from: string;
  to: string;
}

export function iso(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function addDays(date: string, n: number) {
  return iso(new Date(Date.parse(`${date}T00:00:00Z`) + n * DAY_MS));
}

export function daysBetween(from: string, to: string) {
  return (
    Math.round(
      (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS
    ) + 1
  );
}

/** Today's date in Singapore */
export function todaySgt(now = new Date()) {
  return iso(new Date(now.getTime() + 8 * 3_600_000));
}

/** Every date from `from` to `to`, both included */
export function eachDay({ from, to }: DayRange) {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    out.push(d);
  }
  return out;
}

/** Splits a range into pieces of at most `days` days, for APIs that cap
    how wide one query can be */
export function chunk({ from, to }: DayRange, days: number): DayRange[] {
  const out: DayRange[] = [];
  for (let start = from; start <= to; start = addDays(start, days)) {
    const end = addDays(start, days - 1);
    out.push({ from: start, to: end < to ? end : to });
  }
  return out;
}

export function presetRange(id: PresetId, now = new Date()): DayRange {
  const preset = PRESETS.find((p) => p.id === id) ?? PRESETS[1];
  const to = addDays(todaySgt(now), -1);
  return { from: addDays(to, -(preset.days - 1)), to };
}

const validDay = (s: string) =>
  ISO_DAY.test(s) && iso(new Date(`${s}T00:00:00Z`)) === s;

/** The oldest day a custom range may start on: MAX_DAYS before yesterday */
export function earliestDay(now = new Date()) {
  return addDays(todaySgt(now), -MAX_DAYS);
}

/** True for a preset id, whose read is shared by every visitor */
export const isPreset = (value: string | null | undefined) =>
  !value || PRESETS.some((p) => p.id === value);

/** Reads `?range=` as a preset id or "YYYY-MM-DD..YYYY-MM-DD". Anything else,
    a range in the future, one older than the sources keep or one wider than
    that gets null. */
export function parseRange(
  value: string | null | undefined,
  now = new Date()
): DayRange | null {
  if (!value) {
    return presetRange(DEFAULT_PRESET, now);
  }
  if (PRESETS.some((p) => p.id === value)) {
    return presetRange(value as PresetId, now);
  }
  const [from, to, extra] = value.split("..");
  if (extra !== undefined || !(from && to && validDay(from) && validDay(to))) {
    return null;
  }
  const latest = addDays(todaySgt(now), -1);
  if (
    from > to ||
    to > latest ||
    from < earliestDay(now) ||
    daysBetween(from, to) > MAX_DAYS
  ) {
    return null;
  }
  return { from, to };
}

/** The range after a day is picked in the calendar: the second pick closes a
    range that has one end, in either order, and the next one starts anew.
    An end that is not there is "". */
export function pickDay({ from, to }: DayRange, day: string): DayRange {
  const end = from || to;
  if (!end || (from && to)) {
    return { from: day, to: "" };
  }
  return day < end ? { from: day, to: end } : { from: end, to: day };
}
