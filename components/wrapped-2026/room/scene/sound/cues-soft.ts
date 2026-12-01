/* The cues for the soft and light things in the room: the plushies, the
   snowman, the plants and flowers, the shirts on their hangers, the mail,
   the books, the sign and the frames on the wall. */

import type { Cue, CuePlay } from "./types";
import type { Voice } from "./voice";

export function softCues(v: Voice) {
  const { click, hiss, thump, tone } = v;

  /** A squeaker inside something soft: up, then back down */
  const squeaker = (
    a: AudioContext,
    t: number,
    low: number,
    high: number,
    loud: number
  ) => {
    tone(a, t, {
      freq: low,
      to: high,
      glide: 0.08,
      len: 0.12,
      wave: "square",
      loud,
      lowpass: 2800,
    });
    tone(a, t, {
      freq: high,
      to: low * 1.1,
      glide: 0.1,
      at: 0.14,
      len: 0.14,
      wave: "square",
      loud: loud * 0.7,
      lowpass: 2800,
    });
  };

  /** Leaves or petals brushing: `n` little swishes around `freq` */
  const leafy = (
    a: AudioContext,
    t: number,
    freq: number,
    loud: number,
    n: number,
    gap: number
  ) => {
    for (let i = 0; i < n; i++) {
      hiss(a, t, {
        at: i * gap,
        len: 0.1 + (i % 2) * 0.05,
        loud: loud * (1 - i / (n + 1)),
        filter: "bandpass",
        freq: freq * (1 + ((i * 37) % 9) / 20),
        q: 1.4,
        rise: 0.02,
      });
    }
  };

  return {
    /** The pile of plushies on the bed: a soft squash and a low squeak */
    plushSqueeze: (a, t) => {
      thump(a, t, 0, 110, 0.05, 0.16);
      hiss(a, t, {
        len: 0.2,
        loud: 0.025,
        filter: "lowpass",
        freq: 700,
        rise: 0.03,
      });
      squeaker(a, t, 520, 900, 0.02);
    },
    /** The little red panda: a short, high squeak */
    pandaSqueak: (a, t) => squeaker(a, t, 1100, 1900, 0.025),
    /** The elephant hopping: a soft spring boing */
    boing: (a, t) => {
      tone(a, t, {
        freq: 180,
        to: 420,
        glide: 0.12,
        len: 0.32,
        wave: "triangle",
        loud: 0.03,
        rise: 0.01,
      });
      thump(a, t, 0.3, 120, 0.04, 0.1);
    },
    /** Nibble the bunny: a quick squish and a nose twitch */
    squish: (a, t) => {
      hiss(a, t, {
        len: 0.16,
        loud: 0.03,
        filter: "bandpass",
        freq: 600,
        to: 1400,
        q: 2,
        rise: 0.02,
      });
      tone(a, t, { freq: 1500, at: 0.14, len: 0.05, loud: 0.012 });
      tone(a, t, { freq: 1700, at: 0.21, len: 0.05, loud: 0.01 });
      thump(a, t, 0.26, 130, 0.035, 0.08);
    },
    /** The snowman landing: packed snow crunching */
    snowCrunch: (a, t) => {
      for (const at of [0, 0.04, 0.09, 0.15]) {
        hiss(a, t, {
          at,
          len: 0.05,
          loud: 0.035,
          filter: "bandpass",
          freq: 2400 + at * 4000,
          q: 1.8,
          rise: 0.003,
        });
      }
      thump(a, t, 0.02, 120, 0.03, 0.08);
    },

    /** The flowers on the drawers: light petals shivering */
    petals: (a, t) => leafy(a, t, 4200, 0.025, 4, 0.07),
    /** The big plant: broad leaves swishing, lower and slower */
    leaves: (a, t) => leafy(a, t, 1500, 0.04, 3, 0.14),
    /** The flowers on the second desk: stems rustle, and the vase rings */
    vase: (a, t) => {
      leafy(a, t, 3000, 0.022, 3, 0.08);
      tone(a, t, { freq: 1620, at: 0.03, len: 0.6, loud: 0.016, rise: 0.002 });
      tone(a, t, { freq: 2510, at: 0.03, len: 0.4, loud: 0.008, rise: 0.002 });
    },
    /** The shirts pushed along the rail: hangers clacking on the bar */
    hangers: (a, t) => {
      [0, 0.07, 0.13, 0.22, 0.27].forEach((at, i) => {
        tone(a, t, {
          freq: 2700 + ((i * 530) % 1100),
          at,
          len: 0.08,
          loud: 0.01,
          rise: 0.002,
        });
        click(a, t, at, 3600, 0.02, 0.006);
      });
      leafy(a, t, 2200, 0.02, 3, 0.1);
    },

    /** The mail: envelopes flying out and fluttering */
    letters: (a, t) => {
      [0, 0.05, 0.11].forEach((at, i) => {
        hiss(a, t, {
          at,
          len: 0.22,
          loud: 0.03 - i * 0.006,
          filter: "bandpass",
          freq: 2600,
          to: 4400,
          q: 1.5,
          rise: 0.03,
          flutter: [30, 18, 0.6],
        });
      });
      click(a, t, 0.4, 1800, 0.02, 0.012);
    },
    /** The books jumping on their shelf: spines knocking together */
    books: (a, t) => {
      [0, 0.05, 0.09, 0.14].forEach((at, i) => {
        thump(a, t, at, 220 - i * 25, 0.035, 0.07);
        click(a, t, at, 1100 - i * 100, 0.018, 0.012);
      });
    },
    /** The name sign over the door rocking on its string */
    signSwing: (a, t) => {
      [0, 0.2, 0.38, 0.54].forEach((at, i) => {
        click(a, t, at, i % 2 ? 1300 : 1600, 0.03 - i * 0.006, 0.014);
        thump(a, t, at, 300, 0.018 - i * 0.003, 0.05);
      });
    },
    /** The photo frame swinging on its nail: little taps on the wall */
    frameRattle: (a, t) => {
      [0, 0.13, 0.25, 0.35].forEach((at, i) => {
        click(a, t, at, 2000 + i * 150, 0.028 - i * 0.005, 0.01);
      });
      tone(a, t, { freq: 3300, len: 0.18, loud: 0.006, rise: 0.002 });
    },
    /** The diploma: a fingertip on the glass of its frame */
    frameTap: (a, t) => {
      click(a, t, 0, 3000, 0.03, 0.006);
      tone(a, t, { freq: 2900, len: 0.25, loud: 0.012, rise: 0.002 });
      tone(a, t, { freq: 4350, len: 0.15, loud: 0.005, rise: 0.002 });
      thump(a, t, 0, 260, 0.02, 0.05);
    },
  } satisfies Partial<Record<Cue, CuePlay>>;
}
