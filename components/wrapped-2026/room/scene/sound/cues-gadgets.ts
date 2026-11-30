/* The cues for the room's switches: the fans, the air conditioner, the
   lamps, the smart display and the console. */

import type { Fans } from "./fans";
import type { Cue, CuePlay } from "./types";
import type { Voice } from "./voice";

export function gadgetCues(v: Voice, f: Fans) {
  const { click, hiss, thump, tone } = v;
  const { BIG_FAN, DESK_FAN, fanOff, fanOn, SMALL_FAN } = f;

  return {
    deskFanOn: (a, t) => fanOn(a, t, DESK_FAN),
    deskFanOff: (a, t) => fanOff(a, t, DESK_FAN),
    bigFanOn: (a, t) => fanOn(a, t, BIG_FAN),
    bigFanOff: (a, t) => fanOff(a, t, BIG_FAN),
    smallFanOn: (a, t) => fanOn(a, t, SMALL_FAN),
    smallFanOff: (a, t) => fanOff(a, t, SMALL_FAN),

    /** Two rising beeps from the unit, the louvre motor, then the air
        coming up */
    airconOn: (a, t) => {
      tone(a, t, { freq: 1760, len: 0.07, loud: 0.03, rise: 0.004 });
      tone(a, t, { freq: 2350, at: 0.1, len: 0.1, loud: 0.03, rise: 0.004 });
      tone(a, t, {
        freq: 140,
        to: 185,
        at: 0.28,
        len: 0.7,
        wave: "triangle",
        loud: 0.012,
        rise: 0.08,
        hold: 0.45,
        lowpass: 600,
      });
      hiss(a, t, {
        at: 0.35,
        len: 2.2,
        loud: 0.026,
        filter: "lowpass",
        freq: 300,
        to: 1500,
        q: 0.6,
        rise: 1.1,
        hold: 0.45,
      });
    },
    /** The same beeps falling, the louvre closing and the air dying away */
    airconOff: (a, t) => {
      tone(a, t, { freq: 2350, len: 0.06, loud: 0.026, rise: 0.004 });
      tone(a, t, { freq: 1568, at: 0.09, len: 0.12, loud: 0.026, rise: 0.004 });
      tone(a, t, {
        freq: 185,
        to: 135,
        at: 0.22,
        len: 0.6,
        wave: "triangle",
        loud: 0.01,
        rise: 0.06,
        hold: 0.35,
        lowpass: 600,
      });
      hiss(a, t, {
        len: 1.3,
        loud: 0.02,
        filter: "lowpass",
        freq: 1400,
        to: 240,
        q: 0.6,
        rise: 0.05,
        hold: 0.1,
      });
    },

    /** The lava lamp warming up: a slow bubble that rises and pops */
    lavaOn: (a, t) => {
      tone(a, t, {
        freq: 170,
        to: 430,
        glide: 0.24,
        len: 0.28,
        loud: 0.03,
        rise: 0.03,
      });
      tone(a, t, {
        freq: 640,
        to: 900,
        glide: 0.06,
        at: 0.24,
        len: 0.08,
        loud: 0.012,
        rise: 0.008,
      });
    },

    /** And going cold: the bubble sinks back down */
    lavaOff: (a, t) => {
      tone(a, t, {
        freq: 430,
        to: 140,
        glide: 0.26,
        len: 0.3,
        loud: 0.03,
        rise: 0.02,
      });
    },

    /** A coin in the little arcade machine: four square notes going up */
    arcade: (a, t) => {
      [523, 659, 784, 1047].forEach((freq, i) => {
        tone(a, t, {
          freq,
          at: i * 0.06,
          len: 0.075,
          wave: "square",
          loud: 0.016,
          rise: 0.003,
          lowpass: 2600,
        });
      });
    },

    /** The light stick: a little chain rattle, then the switch */
    lampOn: (a, t) => {
      tone(a, t, { freq: 5200, len: 0.025, loud: 0.008, rise: 0.002 });
      tone(a, t, {
        freq: 4700,
        at: 0.024,
        len: 0.025,
        loud: 0.008,
        rise: 0.002,
      });
      tone(a, t, {
        freq: 5600,
        at: 0.046,
        len: 0.025,
        loud: 0.007,
        rise: 0.002,
      });
      click(a, t, 0.085, 2400, 0.045, 0.02);
      thump(a, t, 0.085, 190, 0.03, 0.06);
    },
    /** Off: the switch first, lower, and the chain falling back after */
    lampOff: (a, t) => {
      click(a, t, 0, 1800, 0.035, 0.02);
      thump(a, t, 0, 160, 0.025, 0.06);
      tone(a, t, {
        freq: 4600,
        at: 0.07,
        len: 0.025,
        loud: 0.006,
        rise: 0.002,
      });
      tone(a, t, {
        freq: 4200,
        at: 0.094,
        len: 0.025,
        loud: 0.005,
        rise: 0.002,
      });
      tone(a, t, { freq: 3900, at: 0.12, len: 0.03, loud: 0.004, rise: 0.002 });
    },

    /** The smart display waking: one soft tone that leans up, and a glint
        above it */
    hubOn: (a, t) => {
      tone(a, t, {
        freq: 587,
        to: 880,
        glide: 0.1,
        len: 0.5,
        loud: 0.032,
        rise: 0.02,
      });
      tone(a, t, { freq: 1320, at: 0.08, len: 0.42, loud: 0.01, rise: 0.03 });
    },
    hubOff: (a, t) => {
      tone(a, t, {
        freq: 880,
        to: 523,
        glide: 0.16,
        len: 0.38,
        loud: 0.026,
        rise: 0.015,
      });
    },

    /** The console in its dock: the dock's click, then two notes a fifth
        apart, rising */
    switchOn: (a, t) => {
      click(a, t, 0, 3000, 0.018, 0.008);
      tone(a, t, {
        freq: 987.77,
        at: 0.02,
        len: 0.13,
        wave: "triangle",
        loud: 0.04,
        rise: 0.006,
      });
      tone(a, t, {
        freq: 1479.98,
        at: 0.1,
        len: 0.34,
        wave: "triangle",
        loud: 0.04,
        rise: 0.006,
      });
      tone(a, t, { freq: 2959.96, at: 0.1, len: 0.2, loud: 0.006 });
    },
    /** The same two notes the other way down, an octave lower and softer */
    switchOff: (a, t) => {
      tone(a, t, {
        freq: 739.99,
        len: 0.12,
        wave: "triangle",
        loud: 0.03,
        rise: 0.006,
      });
      tone(a, t, {
        freq: 493.88,
        at: 0.08,
        len: 0.26,
        wave: "triangle",
        loud: 0.028,
        rise: 0.006,
      });
      click(a, t, 0.3, 2400, 0.012, 0.008);
    },
  } satisfies Partial<Record<Cue, CuePlay>>;
}
