import type { SecretId } from "../../secrets";
import type { Actor, Kit } from "../builders/base";
import { setOff } from "../holding";
import type { V3 } from "../kit";
import type { Cue } from "../sound/types";

/* Where the room's secrets meet the room that runs them. A secret is built
   with the room, like any other part of it, and listens here for what the
   visitor does: every press, by the name of the thing pressed, and a shake
   of the whole room. When one comes out it says so here, and the room that
   is running passes it on to the page. */

/** What a secret does to the whole room while it plays */
export interface Mood {
  /** How dark it gets, 0 to 1, or null to leave the room as it is */
  night: number | null;
  /** How much of the room's own light is left, 1 for all of it */
  light: number;
  /** More light from the strips and the desk lamp */
  glow: number;
  /** How far on the colours of the light strips have been pushed */
  rush: number;
}

/** What the running room does for a secret */
export interface Tell {
  found: (id: SecretId) => void;
  cue: (cue: Cue) => void;
  /** Turns the camera to a spot: degrees round the room, and how close */
  look: (at: V3, azDeg: number, size: number) => void;
}

export interface Hub {
  /** The room's clock, in seconds, kept up to date as it runs */
  time: number;
  /** The clock on the wall, in seconds, for what has to keep time with a
      sound: the room's own clock runs slow when frames are dropped */
  wall: () => number;
  /** Seconds the clocks were jumped on by, when checking the room */
  ahead: number;
  /** Motion is turned off: a secret is found but not played out */
  still: boolean;
  /** The secrets found on earlier visits: what they left stays in the room */
  had: Set<SecretId>;
  /** The secret that has the whole room just now: they take turns */
  show: SecretId | null;
  mood: Mood;
  presses: ((id: string) => void)[];
  shakes: (() => void)[];
  tell: Tell;
  /** A thing in the room was pressed */
  press: (id: string) => void;
  /** The room was dragged hard from side to side */
  shake: () => void;
  /** A secret is out: counted once, and told to the page each time */
  found: (id: SecretId) => void;
}

export function createHub(had: readonly string[] = []): Hub {
  const hub: Hub = {
    time: 0,
    wall: () => performance.now() / 1000 + hub.ahead,
    ahead: 0,
    still: false,
    had: new Set(had as SecretId[]),
    show: null,
    mood: { night: null, light: 1, glow: 0, rush: 0 },
    presses: [],
    shakes: [],
    tell: {
      found: () => undefined,
      cue: () => undefined,
      look: () => undefined,
    },
    press: (id) => {
      for (const fn of hub.presses) {
        fn(id);
      }
    },
    shake: () => {
      for (const fn of hub.shakes) {
        fn();
      }
    },
    found: (id) => {
      hub.had.add(id);
      hub.tell.found(id);
    },
  };
  return hub;
}

/** Calls `then` when one of `ids` has been pressed `count` times inside
    `within` seconds. By the clock on the wall: the room's own stands still
    when motion is turned off, and then no press would ever be too late. */
export function streak(
  hub: Hub,
  ids: string[],
  count: number,
  within: number,
  then: () => void
) {
  let times: number[] = [];
  hub.presses.push((id) => {
    if (!ids.includes(id)) {
      return;
    }
    const now = hub.wall();
    times = [...times.filter((t) => now - t < within), now];
    if (times.length >= count) {
      times = [];
      then();
    }
  });
}

/** Calls `then` when `second` is pressed within `within` seconds of `first` */
export function pair(
  hub: Hub,
  first: string,
  second: string,
  within: number,
  then: () => void
) {
  let at = Number.NEGATIVE_INFINITY;
  hub.presses.push((id) => {
    if (id === first) {
      at = hub.wall();
    } else if (id === second && hub.wall() - at < within) {
      at = Number.NEGATIVE_INFINITY;
      then();
    }
  });
}

// Too big to be thrown about: they stay where they are in a show
const HEAVY = new Set(["wardrobe", "drawers", "bed", "shirts"]);

/** The loose things in the room: everything a show may throw about. Asked
    for once the room is built. */
export function loose(k: Kit): Actor[] {
  return k.actors.filter((a) => a.lift > 0 && !a.wall && !HEAVY.has(a.id));
}

/** Presses a thing as the visitor would: it switches, moves and sounds */
export function pressFor(k: Kit, id: string) {
  const actor = k.actors.find((a) => a.id === id);
  if (!actor) {
    return;
  }
  actor.tap?.();
  setOff(actor, k.secrets.time);
  const cue = actor.cue?.();
  if (cue) {
    k.secrets.tell.cue(cue);
  }
}
