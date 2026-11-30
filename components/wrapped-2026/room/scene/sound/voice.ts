/* The room's sound building blocks: an envelope, a tone, a hiss of noise,
   and the click and the thump made from them. */

import type { Hiss, Tone } from "./types";

/** The building blocks, sharing the room's one loop of noise */
export function createVoice(noise: (a: AudioContext) => AudioBuffer) {
  /** Up to `loud` over `rise`, held for `hold`, and away by `start + len` */
  const envelope = (
    gain: AudioParam,
    start: number,
    len: number,
    loud: number,
    rise: number,
    hold: number
  ) => {
    gain.setValueAtTime(0.0001, start);
    gain.exponentialRampToValueAtTime(loud, start + rise);
    if (hold > 0) {
      gain.setValueAtTime(loud, start + rise + hold);
    }
    gain.exponentialRampToValueAtTime(0.0001, start + len);
  };

  const tone = (a: AudioContext, t0: number, o: Tone) => {
    const start = t0 + (o.at ?? 0);
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = o.wave ?? "sine";
    osc.frequency.setValueAtTime(o.freq, start);
    if (o.to) {
      osc.frequency.exponentialRampToValueAtTime(
        o.to,
        start + (o.glide ?? o.len)
      );
    }
    envelope(gain.gain, start, o.len, o.loud, o.rise ?? 0.01, o.hold ?? 0);
    if (o.lowpass) {
      const lp = a.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = o.lowpass;
      osc.connect(lp).connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(a.destination);
    osc.start(start);
    osc.stop(start + o.len + 0.02);
  };

  const hiss = (a: AudioContext, t0: number, o: Hiss) => {
    const start = t0 + (o.at ?? 0);
    const end = start + o.len + 0.02;
    const src = a.createBufferSource();
    src.buffer = noise(a);
    src.loop = true;
    const filter = a.createBiquadFilter();
    filter.type = o.filter;
    filter.Q.value = o.q ?? 1;
    filter.frequency.setValueAtTime(o.freq, start);
    if (o.to) {
      filter.frequency.exponentialRampToValueAtTime(o.to, start + o.len);
    }
    const gain = a.createGain();
    envelope(gain.gain, start, o.len, o.loud, o.rise ?? 0.004, o.hold ?? 0);
    src.connect(filter);
    if (o.flutter) {
      const [from, to, depth] = o.flutter;
      const beat = a.createGain();
      beat.gain.value = 1 - depth / 2;
      const lfo = a.createOscillator();
      const swing = a.createGain();
      swing.gain.value = depth / 2;
      lfo.frequency.setValueAtTime(from, start);
      lfo.frequency.linearRampToValueAtTime(to, start + o.len);
      lfo.connect(swing).connect(beat.gain);
      filter.connect(beat).connect(gain);
      lfo.start(start);
      lfo.stop(end);
    } else {
      filter.connect(gain);
    }
    gain.connect(a.destination);
    // A different stretch of the loop each time, so no two presses match
    src.start(start, Math.random() * 0.9);
    src.stop(end);
  };

  /** A small hard click: a switch, a button, a shutter blade */
  const click = (
    a: AudioContext,
    t0: number,
    at: number,
    freq: number,
    loud: number,
    len = 0.012
  ) => {
    hiss(a, t0, { at, len, loud, filter: "bandpass", freq, q: 3, rise: 0.001 });
  };

  /** A soft knock, felt more than heard */
  const thump = (
    a: AudioContext,
    t0: number,
    at: number,
    freq: number,
    loud: number,
    len = 0.14
  ) => {
    tone(a, t0, {
      freq,
      to: freq * 0.45,
      glide: len * 0.7,
      at,
      len,
      loud,
      rise: 0.004,
    });
  };

  return { click, envelope, hiss, thump, tone };
}

export type Voice = ReturnType<typeof createVoice>;
