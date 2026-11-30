/* The cues for the room's devices: the speaker, the cameras, the computer
   and its screens, the phone, the mic, the neon and the curtains. */

import type { Fans } from "./fans";
import type { Cue, CuePlay } from "./types";
import type { Voice } from "./voice";

export function deviceCues(v: Voice, f: Fans) {
  const { click, envelope, hiss, thump, tone } = v;
  const { screenOn } = f;

  return {
    /** The small speaker: a low thump from its cone and a soft blip */
    speaker: (a, t) => {
      click(a, t, 0, 2000, 0.01, 0.012);
      thump(a, t, 0.01, 110, 0.065, 0.24);
      hiss(a, t, {
        at: 0.01,
        len: 0.07,
        loud: 0.025,
        filter: "lowpass",
        freq: 320,
      });
      tone(a, t, {
        freq: 1046.5,
        at: 0.16,
        len: 0.14,
        loud: 0.014,
        rise: 0.01,
      });
    },

    /** The camera: the first blade's sharp tick, then the heavier clack of
        the second */
    shutter: (a, t) => {
      click(a, t, 0, 4200, 0.09, 0.008);
      click(a, t, 0.055, 1700, 0.09, 0.022);
      thump(a, t, 0.055, 230, 0.02, 0.05);
    },

    /** The pocket camera's gimbal: a servo swinging out and back, then the
        record blip */
    gimbal: (a, t) => {
      const osc = a.createOscillator();
      const lp = a.createBiquadFilter();
      const gain = a.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(540, t + 0.2);
      osc.frequency.exponentialRampToValueAtTime(360, t + 0.46);
      lp.type = "lowpass";
      lp.frequency.value = 900;
      envelope(gain.gain, t, 0.5, 0.011, 0.04, 0.38);
      osc.connect(lp).connect(gain).connect(a.destination);
      osc.start(t);
      osc.stop(t + 0.52);
      tone(a, t, {
        freq: 1318.5,
        at: 0.52,
        len: 0.09,
        loud: 0.02,
        rise: 0.005,
      });
    },

    /** The tower: the power button, its fans rushing up, and a couple of
        drive ticks */
    pc: (a, t) => {
      click(a, t, 0, 2400, 0.04, 0.012);
      tone(a, t, {
        freq: 60,
        to: 120,
        glide: 0.4,
        at: 0.02,
        len: 0.95,
        wave: "sawtooth",
        loud: 0.012,
        rise: 0.2,
        hold: 0.3,
        lowpass: 320,
      });
      hiss(a, t, {
        at: 0.03,
        len: 1.0,
        loud: 0.036,
        filter: "bandpass",
        freq: 260,
        to: 720,
        q: 0.8,
        rise: 0.28,
        hold: 0.2,
        flutter: [6, 22, 0.3],
      });
      click(a, t, 0.36, 3800, 0.012, 0.006);
      click(a, t, 0.47, 3200, 0.01, 0.006);
      click(a, t, 0.52, 3500, 0.008, 0.006);
    },

    // The three screens on the main desk, the Dell, and the TV
    monitors: (a, t) => screenOn(a, t, 1),
    screen: (a, t) => screenOn(a, t, 0.8),
    tv: (a, t) => screenOn(a, t, 1.4),

    /** Two short buzzes, like a phone on a stand */
    phone: (a, t) => {
      for (const at of [0, 0.12]) {
        tone(a, t, {
          freq: 165,
          at,
          len: 0.075,
          wave: "square",
          loud: 0.028,
          rise: 0.005,
          lowpass: 420,
        });
      }
    },

    /** Two fingertip taps on the mic's foam */
    mic: (a, t) => {
      for (const at of [0, 0.16]) {
        thump(a, t, at, 140, 0.055, 0.12);
        hiss(a, t, {
          at,
          len: 0.05,
          loud: 0.016,
          filter: "lowpass",
          freq: 500,
        });
      }
    },

    /** The neon catching: a mains buzz that stutters in time with the
        flicker, a tick as it strikes, then a steady hum that fades */
    neon: (a, t) => {
      click(a, t, 0, 3000, 0.012, 0.006);
      const buzz = a.createOscillator();
      const band = a.createBiquadFilter();
      const gate = a.createGain();
      const gain = a.createGain();
      const lfo = a.createOscillator();
      const swing = a.createGain();
      buzz.type = "sawtooth";
      buzz.frequency.value = 100;
      band.type = "bandpass";
      band.frequency.value = 520;
      band.Q.value = 2;
      // The bubble flickers about six times a second: so does the buzz
      lfo.type = "square";
      lfo.frequency.value = 6;
      gate.gain.value = 0.5;
      swing.gain.value = 0.5;
      lfo.connect(swing).connect(gate.gain);
      envelope(gain.gain, t, 1.4, 0.034, 0.01, 0.85);
      buzz.connect(band).connect(gate).connect(gain).connect(a.destination);
      buzz.start(t);
      lfo.start(t);
      lfo.stop(t + 0.9);
      buzz.stop(t + 1.42);
    },

    /** Fabric sliding along, and the rings ticking on the rod */
    curtainsOpen: (a, t) => {
      hiss(a, t, {
        len: 0.6,
        loud: 0.045,
        filter: "bandpass",
        freq: 500,
        to: 1600,
        q: 0.7,
        rise: 0.2,
        hold: 0.1,
      });
      [3100, 3500, 3300].forEach((freq, i) => {
        tone(a, t, { freq, at: 0.03 + i * 0.09, len: 0.04, loud: 0.005 });
      });
    },
    curtainsShut: (a, t) => {
      hiss(a, t, {
        len: 0.6,
        loud: 0.04,
        filter: "bandpass",
        freq: 1600,
        to: 500,
        q: 0.7,
        rise: 0.2,
        hold: 0.1,
      });
      [3300, 3000, 2800].forEach((freq, i) => {
        tone(a, t, { freq, at: 0.03 + i * 0.09, len: 0.04, loud: 0.005 });
      });
    },
  } satisfies Partial<Record<Cue, CuePlay>>;
}
