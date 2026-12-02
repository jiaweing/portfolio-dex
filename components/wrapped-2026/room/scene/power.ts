/* The room's own lights. The switch on the window wall (or the lights
   button over the room) turns them on and off, and the curtains let the
   outside in or keep it out. The lights read this to know what to do; while
   the room is open it wins over the site's theme. */

export interface Power {
  /** The switch: every light in the room, the ceiling strip, the lamps, the
      light stick, the fairy lights, the neon, the light bars and the LEDs.
      The screens stay on, turned down to a soft glow. */
  on: boolean;
  /** Where the curtains are heading: open lets the outside in */
  open: boolean;
  /** How far on the lights are right now, 0 to 1, as they fade out or in
      (core/switched.ts keeps it) */
  lit: number;
  /** How much light comes in from outside right now, 0 to 1 of a full day
      with the curtains open: by the visitor's own clock, less with the
      curtains shut (core/switched.ts keeps it) */
  outside: number;
  /** Told whenever the switch is pressed in the room, so the lights button
      over it can follow */
  told?: (on: boolean) => void;
}

export const createPower = (): Power => ({
  on: true,
  open: true,
  lit: 1,
  outside: 1,
});

/** Flips the lights from the switch in the room, and says so */
export function flip(power: Power) {
  power.on = !power.on;
  power.told?.(power.on);
}

/** How bright an unlit lamp looks in full daylight: glass and plastic */
const BULB_DAY = 0.5;

/** How bright the outside makes the room look, 0 to 1, with the lights
    off. Colours here are linear light, so it is squared to fall the way the
    lit walls do: half the outside light looks a lot darker than half. */
export const outsideSeen = (power: Power) => power.outside * power.outside;

/** How bright a lamp that is off still looks right now: only as bright as
    the light that comes in from outside lets it, so a dark bulb at night */
export const unlit = (power: Power) => BULB_DAY * outsideSeen(power);
