/* The room's own lights. The switch by the door turns them on and off, and
   the curtains let the outside in or keep it out. The lights read this to
   know what to do; while the room is open it wins over the site's theme. */

export interface Power {
  /** The switch by the door: the ceiling strip, the desk lamp, the light
      stick and the fairy lights */
  on: boolean;
  /** Where the curtains are heading: open lets the outside in */
  open: boolean;
}

export const createPower = (): Power => ({ on: true, open: true });

/** How bright a little lamp still looks with the switch off: a dark bulb */
export const UNLIT = 0.14;
