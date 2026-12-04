import { dotsOf as textDots } from "../effects/dots";

/* The year in lights over the room at New Year: its numbers as dots, the
   way a scoreboard has them. The dots themselves are in effects/dots.ts,
   shared with the dot lights component. */

/** Where the dots of a year are, in dots from its middle: x across, y up */
export function dotsOf(year: number) {
  return textDots(String(year));
}
