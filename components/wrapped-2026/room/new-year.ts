/* New Year in the room, the way the big games do it: midnight comes round
   the world one time zone at a time, and the room marks every one of them
   on the hour, with a countdown and fireworks. That is 27 midnights, from
   Kiritimati (14 hours ahead of UTC) at 10:00 UTC on 31 December to Baker
   Island (12 behind) at 12:00 UTC on 1 January. The visitor's own midnight
   is always one of them, also where the clock runs half an hour or 45
   minutes off the rest.
   This file is the calendar and the words. No three.js in here, so the
   interface can use it before the scene loads. */

import { queryParam } from "./query";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** The countdown before midnight, in seconds: ten, nine, eight */
export const NEW_YEAR_COUNT = 10;
/** Word of it goes round this long before */
export const NEW_YEAR_HEADS_UP_MS = MINUTE;
/** Someone who comes in this long after midnight still gets the fireworks */
export const NEW_YEAR_LATE_MS = 3 * MINUTE;

/** Who is at midnight, by whole hours ahead of UTC, as the clocks stand at
    the turn of the year */
const ON_THE_HOUR: Record<number, string[]> = {
  14: ["Kiritimati"],
  13: ["Auckland", "Samoa"],
  12: ["Fiji"],
  11: ["Sydney", "Melbourne"],
  10: ["Brisbane", "Guam"],
  9: ["Tokyo", "Seoul"],
  8: ["Singapore", "Hong Kong", "Perth"],
  7: ["Bangkok", "Jakarta"],
  6: ["Dhaka", "Bishkek"],
  5: ["Karachi", "Tashkent", "the Maldives"],
  4: ["Dubai", "Mauritius"],
  3: ["Istanbul", "Nairobi", "Moscow"],
  2: ["Cairo", "Athens", "Johannesburg"],
  1: ["Paris", "Berlin", "Lagos"],
  0: ["London", "Lisbon", "Accra"],
  [-1]: ["the Azores", "Cape Verde"],
  [-2]: ["Nuuk"],
  [-3]: ["São Paulo", "Buenos Aires"],
  [-4]: ["Halifax", "Caracas"],
  [-5]: ["New York", "Toronto", "Lima"],
  [-6]: ["Chicago", "Mexico City"],
  [-7]: ["Denver", "Calgary"],
  [-8]: ["Los Angeles", "Vancouver"],
  [-9]: ["Anchorage"],
  [-10]: ["Honolulu", "Tahiti"],
  [-11]: ["Pago Pago"],
  [-12]: ["Baker Island"],
};

/** And the clocks that are not on the hour, by minutes ahead of UTC. These
    only come up as the visitor's own midnight. */
const OFF_THE_HOUR: Record<number, string[]> = {
  825: ["the Chatham Islands"],
  630: ["Adelaide"],
  570: ["Darwin"],
  525: ["Eucla"],
  390: ["Yangon"],
  345: ["Kathmandu"],
  330: ["India", "Sri Lanka"],
  270: ["Kabul"],
  210: ["Tehran"],
  [-210]: ["St. John's"],
  [-570]: ["the Marquesas"],
};

const FIRST = 14;
const LAST = -12;

export interface Midnight {
  /** When, in milliseconds since 1970 */
  at: number;
  /** The year it turns */
  year: number;
  /** Where it is midnight */
  places: string[];
  /** It is midnight where the visitor is */
  own: boolean;
}

/** "a", "a and b", "a, b and c" */
const listed = (names: string[]) =>
  names.length < 2
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** Every midnight as `year` turns into the next, first to last. `own` is
    midnight on the visitor's own clock, whatever it is set to. */
export function midnights(
  year: number,
  own: number = new Date(year + 1, 0, 1).getTime()
): Midnight[] {
  const next = year + 1;
  const utc = Date.UTC(next, 0, 1);
  const list: Midnight[] = [];
  for (let hours = FIRST; hours >= LAST; hours--) {
    const at = utc - hours * HOUR;
    list.push({
      at,
      year: next,
      places: ON_THE_HOUR[hours] ?? [],
      own: at === own,
    });
  }
  if (!list.some((m) => m.own)) {
    const ahead = Math.round((utc - own) / MINUTE);
    list.push({
      at: own,
      year: next,
      places: OFF_THE_HOUR[ahead] ?? [],
      own: true,
    });
    list.sort((a, b) => a.at - b.at);
  }
  return list;
}

/* ---------- The clock ---------- */

let skew: number | undefined;

/** The time, which can be set from the address to try this out:
    ?clock=2026-12-31T15:59:00Z starts the clock there and lets it run */
export function roomNow() {
  if (skew === undefined) {
    const set = typeof window === "undefined" ? null : queryParam("clock");
    const at = set ? Date.parse(set) : Number.NaN;
    skew = Number.isNaN(at) ? 0 : at - Date.now();
  }
  return Date.now() + skew;
}

/** A moment on the room's clock as the real clock has it, for the scene,
    which keeps real time */
export const onRealClock = (at: number) => at - (roomNow() - Date.now());

/** The midnights played since the page loaded: each happens once */
const played = new Set<number>();
/** The one that is playing, for the words that go with it */
export const newYearNow: { moment: Midnight | null } = { moment: null };

export function newYearBegin(moment: Midnight) {
  played.add(moment.at);
  newYearNow.moment = moment;
}

/** True from half a day before the first midnight to just after the last:
    the only time the room needs to keep an eye on the clock for this */
export function newYearSeason(now: number = roomNow()) {
  const year = new Date(now).getUTCFullYear();
  return [year - 1, year].some((from) => {
    const first = Date.UTC(from + 1, 0, 1) - FIRST * HOUR;
    const last = Date.UTC(from + 1, 0, 1) - LAST * HOUR;
    return now > first - 12 * HOUR && now < last + NEW_YEAR_LATE_MS;
  });
}

/** The midnight to play or to wait for: one that has only just gone, else
    the next to come. Null when the turn of the year is not near. */
export function nextMidnight(now: number = roomNow()): Midnight | null {
  const year = new Date(now).getUTCFullYear();
  for (const from of [year - 1, year]) {
    for (const m of midnights(from)) {
      if (m.at + NEW_YEAR_LATE_MS > now && !played.has(m.at)) {
        return m.at - now < 2 * HOUR ? m : null;
      }
    }
  }
  return null;
}

/* ---------- The words ---------- */

/** The year the next fireworks see in, when no midnight is set: the one
    coming, or the one that has just begun */
const yearNear = (now: number = roomNow()) => {
  const date = new Date(now);
  return date.getFullYear() + (date.getMonth() >= 6 ? 1 : 0);
};

export const newYearYear = () => newYearNow.moment?.year ?? yearNear();

/** What the cards and notes say for a midnight. With none, the room is
    only being asked for its fireworks early. */
export function newYearLines(m: Midnight | null = newYearNow.moment) {
  const keep = "A party hat is on the air conditioner.";
  if (!m) {
    const early = `The room saw the new year in early, with a countdown and fireworks. ${keep}`;
    return {
      title: "Happy New Year",
      warn: "New year in",
      place: "Happy New Year",
      seen: early,
      asked: early,
      calm: "The room just saw the new year in with fireworks.",
    };
  }
  const where = m.own || m.places.length === 0 ? "" : listed(m.places);
  const first = m.places[0];
  const seen = where
    ? `It turned ${m.year} in ${where}, and the room saw it in with fireworks. ${keep}`
    : `It turned ${m.year} where you are, and the sky over the room went off. Happy New Year. ${keep}`;
  return {
    title: where ? `${m.year} in ${first}` : "Happy New Year",
    warn: where ? `Midnight in ${first} in` : "Your midnight in",
    /** Stamped across the room once the first fireworks are up */
    place: where ? `Midnight in ${first}` : `Hello ${m.year}`,
    seen,
    asked: seen,
    calm: where
      ? `It just turned ${m.year} in ${where}. Happy New Year to them.`
      : `It just turned ${m.year}. Happy New Year.`,
  };
}

/** Word of the midnight that is a minute off, or less */
export function newYearHeadsUp(m: Midnight) {
  const where = m.own || m.places.length === 0 ? "" : listed(m.places);
  return {
    title: where ? `Almost midnight in ${m.places[0]}` : "Almost midnight",
    body: where
      ? `${m.year} is about to reach ${where}. Stay in the room.`
      : `${m.year} is about to reach you. Stay in the room.`,
  };
}
