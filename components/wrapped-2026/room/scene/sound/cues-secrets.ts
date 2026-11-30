/* The sounds of the room's secrets. Louder than a press on a gadget: each
   of these is the room doing something on its own. */

import type { CuePlay } from "./types";
import type { Voice } from "./voice";

/** The beat of the dance: scene/secrets/dance keeps the same time */
const BEAT = 0.48;
const BARS = 4;

// A minor, an octave apart for the bass and the tune
const A = 220;
const up = (semitones: number) => A * 2 ** (semitones / 12);
/** The bass note of each bar, and the eight notes played over it */
const SONG: [bass: number, tune: number[]][] = [
  [0, [0, 3, 7, 12, 10, 7, 3, 7]],
  [0, [0, 3, 7, 12, 10, 7, 12, 15]],
  [3, [3, 7, 10, 15, 12, 10, 7, 10]],
  [5, [5, 8, 12, 17, 15, 12, 10, 12]],
];

export function secretCues(v: Voice) {
  const { click, hiss, thump, tone } = v;

  return {
    /** Four bars of four on the floor: kick, clap, hats, an off-beat bass
        and a tune over the top, and one last hit to end on */
    dance: (a, t) => {
      for (let bar = 0; bar < BARS; bar++) {
        const [root, tune] = SONG[bar];
        for (let b = 0; b < 4; b++) {
          const at = (bar * 4 + b) * BEAT;
          thump(a, t, at, 150, 0.2, 0.24);
          click(a, t, at + BEAT / 2, 7600, 0.035, 0.03);
          if (b % 2 === 1) {
            hiss(a, t, {
              at,
              len: 0.13,
              loud: 0.07,
              filter: "bandpass",
              freq: 1500,
              q: 1.1,
            });
          }
          tone(a, t, {
            freq: up(root) / 4,
            at: at + BEAT / 2,
            len: BEAT * 0.46,
            wave: "sawtooth",
            loud: 0.085,
            lowpass: 420,
          });
        }
        tune.forEach((n, i) => {
          tone(a, t, {
            freq: up(n) * 2,
            at: bar * 4 * BEAT + (i * BEAT) / 2,
            len: 0.17,
            wave: "square",
            loud: 0.022,
            lowpass: 2600,
          });
        });
      }
      const end = BARS * 4 * BEAT;
      thump(a, t, end, 150, 0.22, 0.5);
      hiss(a, t, {
        at: end,
        len: 0.9,
        loud: 0.05,
        filter: "highpass",
        freq: 5200,
        rise: 0.004,
      });
      for (const n of [0, 7, 12]) {
        tone(a, t, {
          freq: up(n),
          at: end,
          len: 0.9,
          wave: "triangle",
          loud: 0.04,
        });
      }
    },
    /** Gravity letting go: a slow rise, and a shimmer on top */
    floatUp: (a, t) => {
      tone(a, t, {
        freq: 130,
        to: 520,
        glide: 1.8,
        len: 2.4,
        wave: "sine",
        loud: 0.07,
        rise: 0.3,
        hold: 1.2,
      });
      [0.5, 0.8, 1.1, 1.4, 1.7].forEach((at, i) => {
        tone(a, t, {
          freq: 880 * 2 ** ((i * 4) / 12),
          at,
          len: 0.7,
          wave: "triangle",
          loud: 0.03,
          rise: 0.02,
        });
      });
      hiss(a, t, {
        len: 2.2,
        loud: 0.03,
        filter: "bandpass",
        freq: 500,
        to: 3600,
        q: 1.4,
        rise: 0.4,
        hold: 1,
      });
    },
    /** A room full of things coming down at once */
    landing: (a, t) => {
      thump(a, t, 0, 110, 0.22, 0.3);
      [0, 0.04, 0.09, 0.15, 0.24].forEach((at, i) => {
        click(a, t, at, 900 + i * 500, 0.06, 0.02);
        thump(a, t, at, 240 - i * 20, 0.05, 0.08);
      });
    },
    /** Three knuckles on a door, from the other side */
    knockBack: (a, t) => {
      for (const at of [0, 0.22, 0.44]) {
        thump(a, t, at, 190, 0.2, 0.12);
        click(a, t, at, 1100, 0.09, 0.02);
        tone(a, t, { freq: 320, at, len: 0.09, wave: "triangle", loud: 0.07 });
      }
    },
    /** A plant growing faster than it should: a run of notes going up */
    grow: (a, t) => {
      [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24].forEach((n, i) => {
        tone(a, t, {
          freq: 392 * 2 ** (n / 12),
          at: 0.2 + i * 0.2,
          len: 0.34,
          wave: "triangle",
          loud: 0.045,
          rise: 0.015,
        });
      });
      hiss(a, t, {
        at: 0.2,
        len: 2.4,
        loud: 0.03,
        filter: "bandpass",
        freq: 1800,
        to: 5200,
        q: 1,
        rise: 0.3,
        hold: 1.6,
      });
    },
    /** A short across a keyboard: three bursts, each weaker than the last */
    zap: (a, t) => {
      [0, 0.5, 1].forEach((at, i) => {
        const loud = 0.09 - i * 0.025;
        hiss(a, t, {
          at,
          len: 0.32,
          loud,
          filter: "highpass",
          freq: 2600,
          flutter: [70, 30, 0.9],
        });
        tone(a, t, {
          freq: 1900 - i * 300,
          to: 160,
          glide: 0.28,
          at,
          len: 0.3,
          wave: "sawtooth",
          loud: loud * 0.5,
          lowpass: 3000,
        });
      });
      // And the screens winding down
      tone(a, t, {
        freq: 440,
        to: 70,
        glide: 1.1,
        at: 1.3,
        len: 1.2,
        wave: "square",
        loud: 0.03,
        lowpass: 1200,
      });
    },
    /** A rubber duck, squeezed and let go */
    squeak: (a, t) => {
      tone(a, t, {
        freq: 900,
        to: 1750,
        glide: 0.09,
        len: 0.13,
        wave: "square",
        loud: 0.05,
        lowpass: 3600,
      });
      tone(a, t, {
        freq: 1700,
        to: 1050,
        glide: 0.12,
        at: 0.16,
        len: 0.16,
        wave: "square",
        loud: 0.035,
        lowpass: 3600,
      });
    },
  } satisfies Record<string, CuePlay>;
}
