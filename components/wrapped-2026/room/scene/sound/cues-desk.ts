/* The cues for the things on the desks and shelves that used to share a
   sound: the second keyboard and mouse, the headphones, the iPad, the Dell
   and the Acer, the second tower, the Mac mini, the MacBook's lid, the
   awards on the high shelf, the bead toy, and the Christmas tree and
   lights. */

import type { Fans } from "./fans";
import type { Cue, CuePlay } from "./types";
import type { Voice } from "./voice";

export function deskCues(v: Voice, f: Fans) {
  const { click, hiss, thump, tone } = v;
  const { screenOn } = f;

  /** A small bell or bit of metal, ringing out: two partials */
  const ring = (
    a: AudioContext,
    t: number,
    at: number,
    freq: number,
    loud: number,
    len = 0.5
  ) => {
    tone(a, t, { freq, at, len, loud, rise: 0.002 });
    tone(a, t, {
      freq: freq * 2.76,
      at,
      len: len * 0.5,
      loud: loud * 0.4,
      rise: 0.002,
    });
  };

  return {
    /** The Ducky: deeper, rounder keys than the main keyboard */
    keysThock: (a, t) => {
      [0, 0.07, 0.13, 0.2].forEach((at, i) => {
        thump(a, t, at, 170 + ((i * 23) % 40), 0.05, 0.05);
        click(a, t, at, 1200 + ((i * 230) % 500), 0.03, 0.012);
      });
    },

    /** The MX Master: its wheel spun free, then one click */
    scrollWheel: (a, t) => {
      hiss(a, t, {
        len: 0.5,
        loud: 0.02,
        filter: "bandpass",
        freq: 3000,
        to: 2200,
        q: 4,
        rise: 0.02,
        flutter: [60, 12, 0.7],
      });
      click(a, t, 0.55, 3000, 0.05, 0.008);
    },

    /** The headphones: a soft cushion pat, then their power-on tones */
    headphones: (a, t) => {
      thump(a, t, 0, 130, 0.04, 0.1);
      tone(a, t, { freq: 880, at: 0.12, len: 0.12, loud: 0.016, rise: 0.01 });
      tone(a, t, {
        freq: 1318.5,
        at: 0.24,
        len: 0.22,
        loud: 0.016,
        rise: 0.01,
      });
    },

    /** The iPad on its arm: a tap on glass and a soft unlock click */
    ipad: (a, t) => {
      click(a, t, 0, 2600, 0.025, 0.006);
      thump(a, t, 0, 300, 0.015, 0.04);
      click(a, t, 0.12, 4200, 0.02, 0.005);
      tone(a, t, {
        freq: 1760,
        to: 2349,
        glide: 0.06,
        at: 0.12,
        len: 0.12,
        loud: 0.008,
      });
    },

    /** The Galaxy on the bed: a tap on its glass and a two-note ding */
    galaxy: (a, t) => {
      click(a, t, 0, 2600, 0.02, 0.006);
      tone(a, t, {
        freq: 1175,
        at: 0.08,
        len: 0.22,
        wave: "triangle",
        loud: 0.022,
        rise: 0.004,
      });
      tone(a, t, {
        freq: 1568,
        at: 0.18,
        len: 0.4,
        wave: "triangle",
        loud: 0.022,
        rise: 0.004,
      });
    },

    // The Dell and the Acer waking, each with a size of its own, and the
    // Acer with the small blip of its menu
    dell: (a, t) => screenOn(a, t, 0.95),
    /** The little stats screen over the guestbook: a small screen waking,
        then its numbers ticking over */
    statsScreen: (a, t) => {
      screenOn(a, t, 0.6);
      for (const at of [0.3, 0.36, 0.42]) {
        click(a, t, at, 4000, 0.012, 0.005);
      }
    },
    acer: (a, t) => {
      screenOn(a, t, 0.7);
      tone(a, t, { freq: 1568, at: 0.3, len: 0.08, loud: 0.01 });
    },

    /** The second tower: a softer button, smaller fans, one POST beep */
    pc2: (a, t) => {
      click(a, t, 0, 3000, 0.035, 0.01);
      hiss(a, t, {
        at: 0.03,
        len: 0.8,
        loud: 0.026,
        filter: "bandpass",
        freq: 420,
        to: 1100,
        q: 0.9,
        rise: 0.25,
        hold: 0.15,
        flutter: [8, 30, 0.3],
      });
      tone(a, t, {
        freq: 1000,
        at: 0.55,
        len: 0.12,
        wave: "square",
        loud: 0.01,
        lowpass: 2400,
      });
    },

    /** The Mac mini: its button, then a startup chord, lower than the
        MacBook's */
    macmini: (a, t) => {
      click(a, t, 0, 2000, 0.03, 0.01);
      for (const freq of [130.8, 196, 261.6, 392]) {
        tone(a, t, {
          freq,
          at: 0.1,
          len: 1.4,
          wave: "triangle",
          loud: 0.024,
          rise: 0.02,
        });
      }
    },

    /** The MacBook lid coming down onto its magnets */
    lidShut: (a, t) => {
      hiss(a, t, {
        len: 0.18,
        loud: 0.012,
        filter: "lowpass",
        freq: 900,
        rise: 0.1,
      });
      thump(a, t, 0.18, 230, 0.04, 0.06);
      click(a, t, 0.18, 2200, 0.025, 0.006);
    },

    /** The BLOCK71 cup spinning up: a whoosh, and the metal ringing */
    trophy: (a, t) => {
      hiss(a, t, {
        len: 0.6,
        loud: 0.02,
        filter: "bandpass",
        freq: 800,
        to: 2400,
        q: 1.5,
        rise: 0.3,
        flutter: [4, 12, 0.5],
      });
      ring(a, t, 0.62, 1240, 0.02, 0.7);
    },
    /** The plaque wobbling: a wooden block rocking on its stand */
    plaque: (a, t) => {
      [0, 0.1, 0.19, 0.27].forEach((at, i) => {
        click(a, t, at, 900 + (i % 2) * 300, 0.035 - i * 0.006, 0.02);
        thump(a, t, at, 240, 0.025 - i * 0.004, 0.05);
      });
    },
    /** The medal swinging on its hook: a little metal jingle */
    medal: (a, t) => {
      [0, 0.22, 0.42, 0.6].forEach((at, i) => {
        ring(a, t, at, 2300 + (i % 2) * 280, 0.012 - i * 0.002, 0.3);
      });
    },

    /** The bead toy: each bead a wooden note going up the row */
    beads: (a, t) => {
      [587, 659, 784, 880, 988, 1175].forEach((freq, i) => {
        tone(a, t, {
          freq,
          at: i * 0.07,
          len: 0.18,
          wave: "triangle",
          loud: 0.018,
          rise: 0.002,
        });
      });
    },

    /** The Christmas tree shaken: its ornaments and bells jingling */
    ornaments: (a, t) => {
      [0, 0.05, 0.11, 0.16, 0.24, 0.31].forEach((at, i) => {
        ring(a, t, at, 2600 + ((i * 410) % 1300), 0.008, 0.35);
      });
      // The needles brushing as it shakes
      hiss(a, t, {
        len: 0.4,
        loud: 0.02,
        filter: "highpass",
        freq: 3500,
        rise: 0.05,
        flutter: [12, 6, 0.6],
      });
    },
    /** The string lights: a quick glassy sparkle */
    twinkle: (a, t) => {
      [2093, 2637, 3136, 2794].forEach((freq, i) => {
        ring(a, t, i * 0.06, freq, 0.009, 0.3);
      });
    },

    /** The "dream" sign over the wardrobe: a quick crackle as it stutters,
        thinner and higher than the bed's neon */
    dreamNeon: (a, t) => {
      tone(a, t, {
        freq: 120,
        len: 0.85,
        wave: "sawtooth",
        loud: 0.012,
        rise: 0.02,
        hold: 0.5,
        lowpass: 1400,
      });
      hiss(a, t, {
        len: 0.7,
        loud: 0.02,
        filter: "bandpass",
        freq: 3200,
        q: 2,
        rise: 0.01,
        hold: 0.4,
        flutter: [38, 30, 0.9],
      });
    },
  } satisfies Partial<Record<Cue, CuePlay>>;
}
