/* The room's live events: a one-off set piece for a visitor who leaves the
   room open long enough, or who has found everything in the room and presses
   "What's this?". Each one is loud on purpose: a countdown, hard
   camera cuts, things blowing up or lifting off or swimming past, and the
   room back in one piece at the end.
   This file holds what the interface and the scene share: the events by
   name, what the cards say, what is called out and heard as one plays, and
   when one may happen.
   No three.js in here, so the interface can use it before the scene loads. */

import {
  loadItem,
  loadList,
  removeItem,
  saveItem,
  saveList,
} from "@/lib/storage";
import { newYearLines } from "./new-year";
import { isOff, queryParam } from "./query";

/** The ones that come by chance, or when asked for */
const LIVE_POOL = [
  "strike",
  "launch",
  "rift",
  "whale",
  "float",
  "drift",
] as const;
/** And New Year, which comes by the clock: see new-year.ts */
export const LIVE_NAMES = [...LIVE_POOL, "newyear"] as const;
export type LiveName = (typeof LIVE_NAMES)[number];

/** An event timed to the clock: the moment its countdown reaches nought,
    in milliseconds since 1970, and the year it sees in */
export interface LiveWhen {
  at: number;
  year: number;
}
/** What the scene tells the interface as an event goes along */
export type LiveStep = "body" | "outro" | "end";

/** The sounds an event can ask for: see scene/sound/cues-live.ts */
export type LiveSfx =
  | "alarm"
  | "tick"
  | "ignite"
  | "rumble"
  | "whoosh"
  | "hit"
  | "shield"
  | "shatter"
  | "charge"
  | "laser"
  | "boom"
  | "warp"
  | "land"
  | "crack"
  | "suck"
  | "heart"
  | "whistle"
  | "firework"
  | "song"
  | "splash"
  | "lift";

/** One moment of an event: a word stamped across the room, a sound, or both */
export interface LiveBeat {
  say?: string;
  sfx?: LiveSfx;
  /** A number of the countdown, which is set bigger than a word */
  count?: boolean;
}

interface LiveLines {
  title: string;
  /** Over the countdown, where it is not the usual "Event in" */
  warn?: string;
  /** On the card when it came by itself, to someone who stayed */
  seen: string;
  /** On the card when the visitor asked for it */
  asked: string;
  /** With motion turned off, when all there is of it is this line */
  calm: string;
}

const LIVE_COPY: Record<(typeof LIVE_POOL)[number], LiveLines> = {
  strike: {
    title: "Meteor Storm",
    seen: "A meteor storm hit the room. The shield took nine of them, then the room shot the big one out of the sky. Only people who stay a while get to see it.",
    asked:
      "A meteor storm hit the room. The shield took nine of them, then the room shot the big one out of the sky. A piece of it landed on the air conditioner.",
    calm: "A meteor storm just hit the room. The room won.",
  },
  launch: {
    title: "Liftoff",
    seen: "The room took off, flew through an asteroid field, jumped home at warp speed and stuck the landing. You stayed long enough to be on board.",
    asked:
      "The room took off, flew through an asteroid field, jumped home at warp speed and stuck the landing. A small rocket is parked on the air conditioner.",
    calm: "The room just flew to space and back.",
  },
  rift: {
    title: "The Rift",
    seen: "A rift tore open over the room and swallowed everything in it. Then it all came back with a bang. Hardly anyone sees that.",
    asked:
      "A rift tore open over the room and swallowed everything in it. Then it all came back with a bang. A little piece of it stayed on the air conditioner.",
    calm: "A rift just swallowed the room and spat it back out.",
  },
  whale: {
    title: "The Paper Whale",
    seen: "A paper whale the size of the street swam up to the window, had a good look in, and blew confetti on its way out. Only people who stay a while get to see it.",
    asked:
      "A paper whale the size of the street swam up to the window, had a good look in, and blew confetti on its way out. It left a small one on the air conditioner.",
    calm: "A paper whale just swam past the window.",
  },
  float: {
    title: "Gravity Took a Break",
    seen: "Gravity switched off. Everything in the room lifted off and tumbled about, then it all came down at once. You stayed long enough to see it.",
    asked:
      "Gravity switched off. Everything in the room lifted off and tumbled about, then it all came down at once. Something small never came down: it is on the air conditioner.",
    calm: "Everything in the room just lifted off for a moment.",
  },
  drift: {
    title: "Adrift",
    seen: "The room lost its signal, slipped out among the stars, sailed past a ringed planet and jumped home. Hardly anyone sees that.",
    asked:
      "The room lost its signal, slipped out among the stars, sailed past a ringed planet and jumped home. It brought a small planet back.",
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

/** ?event=now (or ?event=1) plays one at once, and ?event=strike, launch,
    rift, whale, float or drift picks which */
export function liveForced(
  search: string = window.location.search
): LiveName | "any" | null {
  const value = queryParam("event", search);
  if (value === null || isOff(value)) {
    return null;
  }
  return isName(value) ? value : "any";
}

export function liveRested(now: number = Date.now()) {
  const at = Number(loadItem(STORE_AT) ?? 0);
  return !(at > 0) || now - at >= COOLDOWN_MS;
}

export const liveMarkPlayed = (now: number = Date.now()) =>
  saveItem(STORE_AT, String(now));

/** The events this visitor was there for, which leave a souvenir each */
export const liveSeen = (): LiveName[] => loadList(STORE_SEEN, isName);

export function liveMarkSeen(name: LiveName) {
  const next = [...new Set([...liveSeen(), name])];
  saveList(STORE_SEEN, next);
  return next;
}

/** Starting over: nothing seen, and no day's rest before the next one */
export function liveForget() {
  removeItem(STORE_SEEN);
  removeItem(STORE_AT);
  liveVisit.ms = 0;
  liveVisit.played = false;
}

/** One at random, from the ones not seen yet while there are any. Never
    New Year: that one keeps to the clock. */
export function livePick(seen: LiveName[] = liveSeen()): LiveName {
  const fresh = LIVE_POOL.filter((name) => !seen.includes(name));
  const pool = fresh.length > 0 ? fresh : LIVE_POOL;
  return pool[Math.floor(Math.random() * pool.length)];
}

/** The events as a set to collect: what each is called, a line for one
    seen, and a nudge for one still to see. The order is the list's. */
export const LIVE_SHELF: {
  name: LiveName;
  title: string;
  seen: string;
  hint: string;
}[] = [
  {
    name: "strike",
    title: "Meteor Storm",
    seen: "The shield took nine, then the room shot the big one down.",
    hint: "Stay a while. Something might fall out of the sky.",
  },
  {
    name: "launch",
    title: "Liftoff",
    seen: "Up through the asteroids, home at warp speed, a clean landing.",
    hint: "Stay long enough and the room might go somewhere.",
  },
  {
    name: "rift",
    title: "The Rift",
    seen: "The room got swallowed whole and came back with a bang.",
    hint: "Some visitors see the sky over the room tear open.",
  },
  {
    name: "whale",
    title: "The Paper Whale",
    seen: "It swam up to the window, looked in, and blew confetti.",
    hint: "Something very big swims past now and then. Stay a while.",
  },
  {
    name: "float",
    title: "Gravity Took a Break",
    seen: "Everything lifted off, tumbled, and came down at once.",
    hint: "Some visitors see everything in the room let go of the floor.",
  },
  {
    name: "drift",
    title: "Adrift",
    seen: "Out among the stars, past a ringed planet, and home again.",
    hint: "Stay long enough and the room might lose its signal.",
  },
  {
    name: "newyear",
    title: "New Year",
    seen: "You saw a new year in from the room.",
    hint: "Be in the room when the clock strikes midnight.",
  },
];

/** What the cards and notes say for an event. New Year's words depend on
    whose midnight it is. */
export const liveLines = (name: LiveName): LiveLines =>
  name === "newyear" ? newYearLines() : LIVE_COPY[name];
