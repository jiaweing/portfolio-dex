/* The room's live events: a one-off spectacle for a visitor who leaves the
   room open long enough, or who presses "Make something happen". This file
   holds what the interface and the scene share: the events by name, what the
   cards say, and when one may happen.
   No three.js in here, so the interface can use it before the scene loads. */

export const LIVE_NAMES = ["whale", "float", "drift"] as const;
export type LiveName = (typeof LIVE_NAMES)[number];
/** What the scene tells the interface as an event goes along */
export type LiveStep = "body" | "outro" | "end";

export const LIVE_COPY: Record<
  LiveName,
  {
    title: string;
    /** On the card when it came by itself, to someone who stayed */
    seen: string;
    /** On the card when the visitor asked for it */
    asked: string;
    /** With motion turned off, when all there is of it is this line */
    calm: string;
  }
> = {
  whale: {
    title: "The Paper Whale",
    seen: "A paper whale swam past the window and had a look in. Only people who stay a while get to see it.",
    asked:
      "A paper whale swam past the window and had a look in. It left a small one on the air conditioner.",
    calm: "A paper whale just drifted past the window.",
  },
  float: {
    title: "Gravity Took a Break",
    seen: "Everything in the room lifted off for a moment, then settled back. You stayed long enough to see it.",
    asked:
      "Everything in the room lifted off for a moment, then settled back. Something small stayed up on the air conditioner.",
    calm: "Everything in the room just lifted off for a moment.",
  },
  drift: {
    title: "Adrift",
    seen: "The room slipped out among the stars and found its way back. Hardly anyone sees that.",
    asked:
      "The room slipped out among the stars and found its way back. It brought a small planet home.",
    calm: "The room just slipped out among the stars and back.",
  },
};

const STORE_AT = "u26-room-live-at";
const STORE_SEEN = "u26-room-live-seen";

/** Nothing happens for the first three minutes of looking at the room */
export const LIVE_QUIET_MS = 180_000;
/** After that, the dice are rolled every 30 to 60 seconds */
export const LIVE_CHANCE = 0.3;
export const liveNextRoll = () => 30_000 + Math.random() * 30_000;
/** By eight minutes it has happened */
export const LIVE_LATEST_MS = 480_000;
/** The same visitor does not see one again for a day */
const COOLDOWN_MS = 24 * 60 * 60 * 1000;

/* One visit is one page load: the time spent looking adds up across trips
   in and out of the room, and an event happens at most once. */
export const liveVisit = { ms: 0, played: false };

const isName = (value: unknown): value is LiveName =>
  (LIVE_NAMES as readonly unknown[]).includes(value);

/** ?event=now (or ?event=1) plays one at once, and ?event=whale, float or
    drift picks which */
export function liveForced(
  search: string = window.location.search
): LiveName | "any" | null {
  const value = new URLSearchParams(search).get("event");
  if (value === null || ["0", "off", "false"].includes(value)) {
    return null;
  }
  return isName(value) ? value : "any";
}

export function liveRested(now: number = Date.now()) {
  try {
    const at = Number(window.localStorage.getItem(STORE_AT) ?? 0);
    return !(at > 0) || now - at >= COOLDOWN_MS;
  } catch {
    return true;
  }
}

export function liveMarkPlayed(now: number = Date.now()) {
  try {
    window.localStorage.setItem(STORE_AT, String(now));
  } catch {
    // Private windows may refuse; it still only happens once this visit
  }
}

/** The events this visitor was there for, which leave a souvenir each */
export function liveSeen(): LiveName[] {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORE_SEEN) ?? "[]");
    return Array.isArray(saved) ? saved.filter(isName) : [];
  } catch {
    return [];
  }
}

export function liveMarkSeen(name: LiveName) {
  const next = [...new Set([...liveSeen(), name])];
  try {
    window.localStorage.setItem(STORE_SEEN, JSON.stringify(next));
  } catch {
    // The souvenir still shows for this visit
  }
  return next;
}

/** One at random, from the ones not seen yet while there are any */
export function livePick(seen: LiveName[] = liveSeen()): LiveName {
  const fresh = LIVE_NAMES.filter((name) => !seen.includes(name));
  const pool = fresh.length > 0 ? fresh : LIVE_NAMES;
  return pool[Math.floor(Math.random() * pool.length)];
}
