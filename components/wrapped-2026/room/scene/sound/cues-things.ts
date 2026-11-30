/* The cues for the plain things in the room: the keyboards and mice, the
   cup, the flowers, the books, the doors. Short and soft, like the rest. */

import type { CuePlay } from "./types";
import type { Voice } from "./voice";

export function thingCues(v: Voice) {
  const { click, hiss, thump, tone } = v;

  return {
    /** A few keys in a quick run, and the space bar last */
    keys: (a, t) => {
      [0, 0.06, 0.11, 0.19, 0.24].forEach((at, i) => {
        click(a, t, at, 2300 + ((i * 410) % 900), 0.05, 0.014);
        thump(a, t, at, 210, 0.016, 0.04);
      });
      click(a, t, 0.33, 1500, 0.06, 0.02);
      thump(a, t, 0.33, 150, 0.03, 0.07);
    },
    /** Two clicks of a mouse button */
    mouseClick: (a, t) => {
      click(a, t, 0, 3400, 0.06, 0.008);
      click(a, t, 0.05, 2600, 0.04, 0.008);
      click(a, t, 0.17, 3400, 0.06, 0.008);
      click(a, t, 0.22, 2600, 0.04, 0.008);
    },
    /** A computer waking: one warm chord */
    chime: (a, t) => {
      for (const freq of [174.6, 261.6, 349.2, 523.3]) {
        tone(a, t, {
          freq,
          len: 1.3,
          wave: "triangle",
          loud: 0.028,
          rise: 0.02,
        });
      }
    },
    /** Soft things brushing together */
    rustle: (a, t) => {
      [0, 0.12, 0.23].forEach((at, i) => {
        hiss(a, t, {
          at,
          len: 0.16,
          loud: 0.035 - i * 0.008,
          filter: "bandpass",
          freq: 3200 - i * 500,
          q: 0.8,
          rise: 0.04,
        });
      });
    },
    /** A spoon against a cup */
    clink: (a, t) => {
      tone(a, t, { freq: 2140, len: 0.5, loud: 0.035, rise: 0.002 });
      tone(a, t, { freq: 3270, len: 0.3, loud: 0.018, rise: 0.002 });
      click(a, t, 0, 4200, 0.03, 0.006);
    },
    /** A page turning */
    page: (a, t) => {
      hiss(a, t, {
        len: 0.26,
        loud: 0.05,
        filter: "bandpass",
        freq: 1800,
        to: 5200,
        q: 1.2,
        rise: 0.05,
      });
      click(a, t, 0.24, 2400, 0.03, 0.01);
    },
    /** A door running along its track */
    slide: (a, t) => {
      hiss(a, t, {
        len: 0.6,
        loud: 0.05,
        filter: "bandpass",
        freq: 520,
        to: 760,
        q: 2.4,
        rise: 0.08,
        hold: 0.36,
      });
      thump(a, t, 0.56, 130, 0.06, 0.1);
    },
    /** A hinge that wants oil */
    creak: (a, t) => {
      tone(a, t, {
        freq: 330,
        to: 520,
        glide: 0.5,
        len: 0.62,
        wave: "sawtooth",
        loud: 0.016,
        rise: 0.06,
        hold: 0.4,
        lowpass: 1500,
      });
      thump(a, t, 0.58, 110, 0.05, 0.1);
    },
    /** A handheld starting up: two square notes */
    blip: (a, t) => {
      tone(a, t, { freq: 988, len: 0.08, wave: "square", loud: 0.03 });
      tone(a, t, {
        freq: 1319,
        at: 0.08,
        len: 0.34,
        wave: "square",
        loud: 0.03,
      });
    },
    /** Something set down */
    thud: (a, t) => {
      thump(a, t, 0, 150, 0.09, 0.14);
      click(a, t, 0, 900, 0.03, 0.012);
    },
    /** A knob turned a notch */
    knob: (a, t) => {
      click(a, t, 0, 1900, 0.05, 0.01);
      click(a, t, 0.07, 2100, 0.04, 0.01);
      click(a, t, 0.14, 2300, 0.035, 0.01);
    },
    /** A pillow punched into shape */
    puff: (a, t) => {
      thump(a, t, 0, 95, 0.07, 0.16);
      hiss(a, t, {
        len: 0.22,
        loud: 0.04,
        filter: "lowpass",
        freq: 900,
        rise: 0.02,
      });
    },
  } satisfies Record<string, CuePlay>;
}
