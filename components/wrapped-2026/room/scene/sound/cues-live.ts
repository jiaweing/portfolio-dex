/* What the live events sound like. These are the loud ones: an alarm, a
   countdown, engines, hits, a beam and a blast. Each is a few tones and
   hisses from the same building blocks as the gadgets. */

import type { LiveSfx } from "../../live";
import type { CuePlay } from "./types";
import type { Voice } from "./voice";

/** One dial for all of them: well over the gadgets, but short of clipping
    when a blast lands on top of a rumble */
const LEVEL = 0.8;

export function liveCues(voice: Voice): Record<LiveSfx, CuePlay> {
  const tone: Voice["tone"] = (a, t, o) =>
    voice.tone(a, t, { ...o, loud: o.loud * LEVEL });
  const hiss: Voice["hiss"] = (a, t, o) =>
    voice.hiss(a, t, { ...o, loud: o.loud * LEVEL });
  const thump: Voice["thump"] = (a, t, at, freq, loud, len) =>
    voice.thump(a, t, at, freq, loud * LEVEL, len);
  const click: Voice["click"] = (a, t, at, freq, loud, len) =>
    voice.click(a, t, at, freq, loud * LEVEL, len);
  return {
    /** Three rising wails */
    alarm(a, t) {
      for (let i = 0; i < 3; i++) {
        tone(a, t, {
          freq: 420,
          to: 780,
          glide: 0.5,
          at: i * 0.62,
          len: 0.6,
          wave: "sawtooth",
          loud: 0.05,
          lowpass: 1900,
          rise: 0.03,
          hold: 0.4,
        });
      }
    },
    /** One number of the countdown */
    tick(a, t) {
      tone(a, t, {
        freq: 880,
        len: 0.16,
        wave: "square",
        loud: 0.06,
        lowpass: 2600,
      });
      thump(a, t, 0, 130, 0.2, 0.24);
    },
    /** Engines lighting: a roar that opens up */
    ignite(a, t) {
      hiss(a, t, {
        len: 1.8,
        loud: 0.24,
        filter: "lowpass",
        freq: 260,
        to: 1500,
        rise: 0.12,
        hold: 1.2,
      });
      thump(a, t, 0, 70, 0.3, 0.7);
    },
    /** Something very big, a long way off and getting nearer */
    rumble(a, t) {
      hiss(a, t, {
        len: 3.4,
        loud: 0.24,
        filter: "lowpass",
        freq: 190,
        rise: 0.3,
        hold: 2.2,
        flutter: [18, 9, 0.5],
      });
      tone(a, t, { freq: 48, len: 3.2, loud: 0.14, rise: 0.3, hold: 2.2 });
    },
    /** Something going past, close */
    whoosh(a, t) {
      hiss(a, t, {
        len: 0.6,
        loud: 0.18,
        filter: "bandpass",
        freq: 2600,
        to: 280,
        q: 1.2,
        rise: 0.16,
      });
    },
    /** A rock on the shield */
    hit(a, t) {
      thump(a, t, 0, 115, 0.34, 0.32);
      hiss(a, t, {
        len: 0.34,
        loud: 0.22,
        filter: "lowpass",
        freq: 1000,
        to: 180,
      });
      click(a, t, 0, 2600, 0.12, 0.02);
      tone(a, t, {
        freq: 660,
        to: 330,
        len: 0.5,
        wave: "triangle",
        loud: 0.04,
      });
    },
    /** The shield coming up: three notes, climbing */
    shield(a, t) {
      [440, 660, 990].forEach((freq, i) => {
        tone(a, t, {
          freq,
          at: i * 0.09,
          len: 0.7,
          wave: "triangle",
          loud: 0.07,
        });
      });
      hiss(a, t, {
        len: 0.6,
        loud: 0.05,
        filter: "highpass",
        freq: 3200,
        rise: 0.2,
      });
    },
    /** The shield going: glass */
    shatter(a, t) {
      hiss(a, t, {
        len: 0.7,
        loud: 0.16,
        filter: "highpass",
        freq: 2400,
        to: 6500,
      });
      for (let i = 0; i < 7; i++) {
        click(a, t, i * 0.05 + (i % 3) * 0.02, 3000 + i * 520, 0.11, 0.03);
      }
      thump(a, t, 0, 85, 0.3, 0.4);
    },
    /** Winding up to fire */
    charge(a, t) {
      tone(a, t, {
        freq: 90,
        to: 740,
        glide: 1.6,
        len: 1.75,
        wave: "sawtooth",
        loud: 0.07,
        lowpass: 1700,
        rise: 0.2,
        hold: 1.4,
      });
      hiss(a, t, {
        len: 1.75,
        loud: 0.09,
        filter: "bandpass",
        freq: 400,
        to: 4200,
        q: 2,
        rise: 0.4,
        hold: 1.2,
      });
    },
    /** The beam: a shriek that settles into a hard hum for two seconds */
    laser(a, t) {
      tone(a, t, {
        freq: 1500,
        to: 230,
        glide: 0.25,
        len: 2,
        wave: "sawtooth",
        loud: 0.1,
        lowpass: 2600,
        rise: 0.005,
        hold: 1.7,
      });
      tone(a, t, {
        freq: 55,
        len: 2,
        wave: "square",
        loud: 0.1,
        lowpass: 320,
        hold: 1.75,
      });
      hiss(a, t, {
        len: 2,
        loud: 0.07,
        filter: "bandpass",
        freq: 1900,
        q: 2,
        hold: 1.7,
        flutter: [40, 62, 0.6],
      });
    },
    /** The big one: felt first, then heard */
    boom(a, t) {
      thump(a, t, 0, 72, 0.42, 1.5);
      thump(a, t, 0, 150, 0.26, 0.5);
      hiss(a, t, {
        len: 1.9,
        loud: 0.34,
        filter: "lowpass",
        freq: 2600,
        to: 110,
        rise: 0.005,
      });
      click(a, t, 0, 1800, 0.3, 0.03);
    },
    /** The jump home: everything climbing at once */
    warp(a, t) {
      tone(a, t, {
        freq: 110,
        to: 1760,
        glide: 2.6,
        len: 2.8,
        wave: "sawtooth",
        loud: 0.07,
        lowpass: 3200,
        rise: 0.3,
        hold: 2.4,
      });
      hiss(a, t, {
        len: 2.8,
        loud: 0.11,
        filter: "bandpass",
        freq: 300,
        to: 5200,
        q: 1.5,
        rise: 0.5,
        hold: 2.1,
        flutter: [6, 40, 0.7],
      });
    },
    /** Down, hard, in a cloud of dust */
    land(a, t) {
      thump(a, t, 0, 62, 0.42, 0.95);
      hiss(a, t, { len: 1, loud: 0.3, filter: "lowpass", freq: 1300, to: 140 });
    },
    /** The air tearing */
    crack(a, t) {
      [0, 0.07, 0.11, 0.2, 0.26, 0.4].forEach((at, i) => {
        click(a, t, at, 2100 + ((i * 977) % 3000), 0.14, 0.025);
      });
      hiss(a, t, { len: 0.3, loud: 0.1, filter: "highpass", freq: 4200 });
      tone(a, t, {
        freq: 190,
        to: 58,
        len: 0.6,
        wave: "sawtooth",
        loud: 0.07,
        lowpass: 900,
      });
    },
    /** Everything being pulled one way */
    suck(a, t) {
      hiss(a, t, {
        len: 2.7,
        loud: 0.15,
        filter: "bandpass",
        freq: 190,
        to: 2800,
        q: 2,
        rise: 1.6,
        hold: 0.8,
      });
      tone(a, t, {
        freq: 230,
        to: 52,
        glide: 2.4,
        len: 2.7,
        loud: 0.09,
        rise: 0.4,
        hold: 1.8,
      });
    },
    /** One beat in the dark */
    heart(a, t) {
      thump(a, t, 0, 56, 0.4, 0.3);
      thump(a, t, 0.17, 48, 0.3, 0.34);
    },
    /** The whale calling: two long low notes that bend up and fall away */
    song(a, t) {
      tone(a, t, {
        freq: 118,
        to: 236,
        glide: 1.1,
        len: 1.5,
        loud: 0.13,
        rise: 0.25,
        hold: 0.8,
      });
      tone(a, t, {
        freq: 250,
        to: 150,
        glide: 1.2,
        at: 1.3,
        len: 1.7,
        loud: 0.11,
        rise: 0.3,
        hold: 0.7,
      });
      tone(a, t, {
        freq: 472,
        to: 300,
        glide: 1.2,
        at: 1.3,
        len: 1.5,
        wave: "triangle",
        loud: 0.025,
        rise: 0.4,
        hold: 0.5,
      });
    },
    /** It blows: a burst of spray, then the hiss of it coming down */
    splash(a, t) {
      thump(a, t, 0, 96, 0.3, 0.5);
      hiss(a, t, {
        len: 0.5,
        loud: 0.24,
        filter: "bandpass",
        freq: 700,
        to: 3600,
        q: 0.9,
        rise: 0.03,
      });
      hiss(a, t, {
        at: 0.3,
        len: 1.8,
        loud: 0.1,
        filter: "highpass",
        freq: 2600,
        rise: 0.3,
        hold: 0.5,
        flutter: [26, 13, 0.6],
      });
    },
    /** Weight going out of everything: a soft chord sliding up */
    lift(a, t) {
      [196, 294, 392].forEach((freq, i) => {
        tone(a, t, {
          freq,
          to: freq * 1.5,
          glide: 1.5,
          at: i * 0.12,
          len: 1.9,
          wave: "triangle",
          loud: 0.055,
          rise: 0.3,
          hold: 1,
        });
      });
      hiss(a, t, {
        len: 1.8,
        loud: 0.05,
        filter: "bandpass",
        freq: 500,
        to: 3000,
        q: 2,
        rise: 0.7,
        hold: 0.6,
      });
    },
    /** A shell on its way up: a thin note, climbing */
    whistle(a, t) {
      tone(a, t, {
        freq: 720,
        to: 2300,
        glide: 0.8,
        len: 0.85,
        loud: 0.035,
        rise: 0.1,
        hold: 0.6,
      });
      hiss(a, t, {
        len: 0.85,
        loud: 0.05,
        filter: "bandpass",
        freq: 1800,
        to: 4200,
        q: 3,
        rise: 0.2,
      });
    },
    /** And going off: a thud a long way up, then the crackle coming down */
    firework(a, t) {
      thump(a, t, 0, 92, 0.3, 0.4);
      hiss(a, t, {
        len: 0.22,
        loud: 0.16,
        filter: "lowpass",
        freq: 1400,
        to: 300,
      });
      hiss(a, t, {
        at: 0.12,
        len: 1.1,
        loud: 0.07,
        filter: "highpass",
        freq: 3600,
        rise: 0.1,
        hold: 0.3,
        flutter: [34, 19, 0.9],
      });
    },
  };
}
