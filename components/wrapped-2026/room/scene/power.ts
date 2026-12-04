import { approach } from "./motion";

/* The room's own lights. Each light is a fixture of its own that a press
   turns on or off: the ceiling strip, the light stick, the two neons, and in
   December the fairy lights and the tree. The switch by the door (or the
   lights button over the room) turns them all off, or all back on. With
   every one of them off the room is in lights out: the screens and the
   little lights on the gear go down too, and all that is left comes in
   through the window. The curtains let the outside in or keep it out. The
   lights read this to know what to do; while the room is open it wins over
   the site's theme. */

export interface Fixture {
  /** Where the press has it heading */
  on: boolean;
  /** How far on it is right now, 0 to 1, as it fades (core/switched.ts) */
  lit: number;
  /** How much of the room's light it gives, against the others */
  share: number;
}

export interface Power {
  /** Any light on. Off, every one of them is off: lights out. */
  on: boolean;
  /** Every light in the room, by its name */
  fixtures: Map<string, Fixture>;
  /** Where the curtains are heading: open lets the outside in */
  open: boolean;
  /** How much the room's lights light it right now, 0 to 1: the shares of
      the fixtures that are on, as they fade (core/switched.ts keeps it) */
  lit: number;
  /** How far out of lights out the room is right now, 0 to 1: the screens
      and the gear follow this (core/switched.ts keeps it) */
  awake: number;
  /** How much light comes in from outside right now, 0 to 1 of a full day
      with the curtains open: by the visitor's own clock, less with the
      curtains shut (core/switched.ts keeps it) */
  outside: number;
  /** Told whenever lights out starts or ends from inside the room, so the
      lights button over it can follow */
  told?: (on: boolean) => void;
}

export const createPower = (): Power => ({
  on: true,
  fixtures: new Map(),
  open: true,
  lit: 1,
  awake: 1,
  outside: 1,
});

/** A light of the room's own, on to begin with. `share` is how much of
    the room it lights: the ceiling most of all. */
export function fixture(power: Power, id: string, share: number): Fixture {
  const made: Fixture = { on: power.on, lit: power.on ? 1 : 0, share };
  power.fixtures.set(id, made);
  return made;
}

/** Whether any light is on, said when it changes */
function settle(power: Power) {
  const any = [...power.fixtures.values()].some((f) => f.on);
  if (any !== power.on) {
    power.on = any;
    power.told?.(any);
  }
}

/** Every light on or off at once: the lights button over the room */
export function setAll(power: Power, on: boolean) {
  for (const f of power.fixtures.values()) {
    f.on = on;
  }
  power.on = on;
}

/** The switch by the door: any light on turns them all off, and with
    them all off it turns them all on. Says so. */
export function flip(power: Power) {
  setAll(power, !power.on);
  power.told?.(power.on);
}

/** One light, pressed: on or off by itself. The last one off is lights out;
    the first one on ends it. */
export function toggle(power: Power, id: string) {
  const f = power.fixtures.get(id);
  if (!f) {
    return;
  }
  f.on = !f.on;
  settle(power);
}

/** How fast the lamps go out or come on */
const FLICK = 9;

/** Moves every light on toward where its press has it heading, `dt`
    seconds on. `awake` is how far out of lights out the room was. Gives
    back how much the lights light the room now, as the shares of the ones
    that are on, and how far out of lights out it is. */
export function fadeLights(power: Power, awake: number, dt: number) {
  let lit = 0;
  let shares = 0;
  for (const f of power.fixtures.values()) {
    f.lit = approach(f.lit, f.on ? 1 : 0, dt, FLICK);
    lit += f.share * f.lit;
    shares += f.share;
  }
  const up = approach(awake, power.on ? 1 : 0, dt, FLICK);
  // No lights of its own yet: the room follows lights out alone
  return { lit: shares > 0 ? lit / shares : up, awake: up };
}

/** Whether a light is heading on */
export const isOn = (power: Power, id: string) =>
  power.fixtures.get(id)?.on ?? power.on;

/** How far on a light is right now, 0 to 1 */
export const litOf = (power: Power, id: string) =>
  power.fixtures.get(id)?.lit ?? power.awake;

/** How bright an unlit lamp looks in full daylight: glass and plastic */
const BULB_DAY = 0.5;

/** How bright the outside makes the room look, 0 to 1, with the lights
    off. Colours here are linear light, so it is squared to fall the way the
    lit walls do: half the outside light looks a lot darker than half. */
export const outsideSeen = (power: Power) => power.outside * power.outside;

/** How bright a lamp that is off still looks right now: only as bright as
    the light that comes in from outside lets it, so a dark bulb at night */
export const unlit = (power: Power) => BULB_DAY * outsideSeen(power);
