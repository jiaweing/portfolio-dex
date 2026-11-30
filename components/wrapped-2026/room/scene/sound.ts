/* The room's sounds, made on the spot from a few oscillators and one short
   loop of noise. No files to download, and nothing plays until the visitor
   has pressed something. Each gadget in the room has a sound of its own, and
   the ones that switch on and off sound different each way: off is mostly
   on played backwards, and a little quieter. Everything stays soft, so it
   sits under the room music rather than over it. */

import { deviceCues } from "./sound/cues-devices";
import { gadgetCues } from "./sound/cues-gadgets";
import { createFans } from "./sound/fans";
import type { Cue, CuePlay, Wave } from "./sound/types";
import { createVoice } from "./sound/voice";

export type { Cue } from "./sound/types";

export function createSound() {
  let ctx: AudioContext | null = null;
  let noiseLoop: AudioBuffer | null = null;
  let on = true;

  const audio = () => {
    if (!on) {
      return null;
    }
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) {
        return null;
      }
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => undefined);
    }
    return ctx;
  };

  /** One second of white noise, made once and looped by everything */
  const noise = (a: AudioContext) => {
    if (!noiseLoop) {
      noiseLoop = a.createBuffer(1, a.sampleRate, a.sampleRate);
      const data = noiseLoop.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return noiseLoop;
  };

  const voice = createVoice(noise);
  const { tone } = voice;
  const fans = createFans(voice);

  /* ---------- The cues ---------- */

  const cues: Record<Cue, CuePlay> = {
    ...gadgetCues(voice, fans),
    ...deviceCues(voice, fans),
  };

  const note = (
    freq: number,
    at: number,
    len: number,
    wave: Wave = "triangle",
    loud = 0.07
  ) => {
    const a = audio();
    if (!a) {
      return;
    }
    tone(a, a.currentTime, { freq, at, len, wave, loud, rise: 0.012 });
  };

  return {
    setOn(value: boolean) {
      on = value;
    },
    /** A gadget was pressed */
    play(cue: Cue) {
      const a = audio();
      if (a) {
        cues[cue](a, a.currentTime);
      }
    },
    /** A toy was poked */
    poke() {
      note(520, 0, 0.09, "square", 0.03);
      note(700, 0.05, 0.1, "square", 0.025);
    },
    /** Something already found was picked up again */
    pick() {
      note(660, 0, 0.14);
      note(880, 0.07, 0.16);
    },
    /** A new find */
    unlock() {
      note(523.25, 0, 0.16);
      note(659.25, 0.09, 0.16);
      note(783.99, 0.18, 0.18);
      note(1046.5, 0.27, 0.34, "triangle", 0.08);
    },
    /** The last find */
    fanfare() {
      const run = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      run.forEach((f, i) => {
        note(f, i * 0.12, i === run.length - 1 ? 0.7 : 0.2, "triangle", 0.08);
      });
      note(261.63, 0.72, 0.8, "sawtooth", 0.025);
    },
    /** Something is about to happen: two low, uneasy notes */
    omen() {
      note(110, 0, 0.9, "sine", 0.09);
      note(116.5, 0.5, 1.1, "sine", 0.08);
      note(880, 1.3, 0.08, "square", 0.012);
      note(660, 1.9, 0.08, "square", 0.012);
    },
    /** A live event begins: a slow chord that opens upward */
    swell() {
      const chord = [196, 293.66, 392, 493.88, 587.33];
      chord.forEach((f, i) => {
        note(f, i * 0.28, 2.6 - i * 0.2, "sine", 0.05);
      });
      note(1174.66, 1.5, 1.4, "triangle", 0.03);
    },
    dispose() {
      ctx?.close().catch(() => undefined);
      ctx = null;
      noiseLoop = null;
    },
  };
}

export type Sound = ReturnType<typeof createSound>;
