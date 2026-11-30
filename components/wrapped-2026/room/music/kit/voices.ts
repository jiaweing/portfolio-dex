/* The kit's keys, strings and winds. */

import { type EnvOptions, KitCore, mtof } from "./core";

export class KitVoices extends KitCore {
  /* ---------- Keys ---------- */

  /** Electric piano: a sine bent by its own twin, warm and bell-edged */
  ep(
    ch: AudioNode,
    t: number,
    m: number,
    len: number,
    vel = 0.7,
    o: EnvOptions = {}
  ) {
    const f = mtof(m);
    const peak = (o.gain ?? 0.1) * vel;
    const g = this.amp(ch, o.pan);
    const stop = this.hold(g.gain, t, peak, 0.004, 0.3, 1.4, len, 0.45);
    const car = this.osc("sine", f, t, stop);
    const mod = this.osc("sine", f, t, stop);
    const depth = this.ctx.createGain();
    const idx = f * (0.5 + vel * 0.9) * (m > 76 ? 0.5 : 1);
    depth.gain.setValueAtTime(idx, t);
    depth.gain.setTargetAtTime(idx * 0.12, t, 0.22);
    mod.connect(depth).connect(car.frequency);
    // The tine's little ping
    const tine = this.osc("sine", f * 7.02, t, t + 0.4);
    const tg = this.ctx.createGain();
    this.strike(tg.gain, t, 0.12 * vel, 0.002, 0.18);
    tine.connect(tg).connect(g);
    car.connect(g);
  }

  /** FM bell: celesta (ratio 4), music box (ratio ~7), chimes (ratio ~1.4) */
  bell(
    ch: AudioNode,
    t: number,
    m: number,
    o: EnvOptions & {
      ratio?: number;
      index?: number;
      decay?: number;
      bright?: number;
      cents?: number;
    } = {}
  ) {
    const f = mtof(m) * 2 ** ((o.cents ?? 0) / 1200);
    const ratio = o.ratio ?? 4;
    const g = this.amp(ch, o.pan);
    const stop = this.strike(g.gain, t, o.gain ?? 0.06, 0.003, o.decay ?? 1.4);
    const car = this.osc("sine", f, t, stop);
    const mod = this.osc("sine", f * ratio, t, stop);
    const depth = this.ctx.createGain();
    const idx = f * (o.index ?? 1.2);
    depth.gain.setValueAtTime(idx, t);
    depth.gain.setTargetAtTime(0, t, o.bright ?? 0.08);
    mod.connect(depth).connect(car.frequency);
    car.connect(g);
  }

  /** Mallet bar: a wooden fundamental and its quick fourth harmonic */
  marimba(ch: AudioNode, t: number, m: number, vel = 0.7, o: EnvOptions = {}) {
    const f = mtof(m);
    const peak = (o.gain ?? 0.09) * vel;
    const g = this.amp(ch, o.pan);
    const decay = Math.max(0.25, 0.9 - (m - 60) * 0.02);
    const stop = this.strike(g.gain, t, peak, 0.002, decay);
    this.osc("sine", f, t, stop).connect(g);
    const h = this.osc("sine", f * 3.93, t, t + 0.2);
    const hg = this.ctx.createGain();
    this.strike(hg.gain, t, 0.35, 0.001, 0.09);
    h.connect(hg).connect(g);
    const knock = this.noiseSrc(t, t + 0.05);
    const kg = this.ctx.createGain();
    this.strike(kg.gain, t, peak * 0.25, 0.001, 0.025);
    knock
      .connect(this.filter("bandpass", f * 2, 1.5))
      .connect(kg)
      .connect(ch);
  }

  /* ---------- Strings and winds ---------- */

  /** Plucked zither: bright, falling quickly, with an optional pressed bend */
  pluck(
    ch: AudioNode,
    t: number,
    m: number,
    o: EnvOptions & {
      decay?: number;
      /** Start this many semitones off and slide in */
      from?: number;
      /** Bend this many semitones after `bendAt` seconds */
      bend?: number;
      bendAt?: number;
    } = {}
  ) {
    const f = mtof(m);
    const decay = o.decay ?? 1.7;
    const g = this.amp(ch, o.pan);
    const stop = this.strike(g.gain, t, o.gain ?? 0.08, 0.002, decay);
    const lp = this.filter("lowpass", Math.min(9000, f * 9), 2.5);
    lp.frequency.setValueAtTime(Math.min(9000, f * 9), t);
    lp.frequency.setTargetAtTime(f * 2, t, 0.14);
    lp.connect(g);
    for (const [type, level] of [
      ["sawtooth", 0.6],
      ["triangle", 0.8],
    ] as const) {
      const o1 = this.osc(type, f, t, stop);
      if (o.from) {
        o1.frequency.setValueAtTime(f * 2 ** (o.from / 12), t);
        o1.frequency.setTargetAtTime(f, t + 0.02, 0.05);
      }
      if (o.bend) {
        const at = t + (o.bendAt ?? 0.3);
        o1.frequency.setValueAtTime(f, at);
        o1.frequency.setTargetAtTime(f * 2 ** (o.bend / 12), at, 0.07);
      }
      const lg = this.ctx.createGain();
      lg.gain.value = level;
      o1.connect(lg).connect(lp);
    }
  }

  /** Bowed two-string fiddle: nasal, swelling, sliding and singing */
  bowed(
    ch: AudioNode,
    t: number,
    m: number,
    len: number,
    o: EnvOptions & { from?: number } = {}
  ) {
    const f = mtof(m);
    const peak = o.gain ?? 0.045;
    const g = this.amp(ch, o.pan);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak * 0.7, t + 0.14);
    g.gain.linearRampToValueAtTime(peak, t + Math.max(0.2, len * 0.6));
    g.gain.setTargetAtTime(0, t + len, 0.05);
    const stop = t + len + 0.35;
    const s = this.osc("sawtooth", f, t, stop);
    if (o.from !== undefined) {
      s.frequency.setValueAtTime(mtof(o.from), t);
      s.frequency.setTargetAtTime(f, t + 0.04, 0.05);
    }
    const lfo = this.osc("sine", 5.4 + this.rnd() * 0.6, t, stop);
    const vib = this.ctx.createGain();
    vib.gain.setValueAtTime(0, t);
    vib.gain.linearRampToValueAtTime(f * 0.014, t + Math.min(0.6, len));
    lfo.connect(vib).connect(s.frequency);
    const body = this.filter("peaking", 1250, 1.2);
    body.gain.value = 7;
    s.connect(this.filter("highpass", 280, 0.6))
      .connect(body)
      .connect(this.filter("lowpass", 3400, 0.6))
      .connect(g);
  }

  /** Breathy flute: sine and a breath of noise, with a late vibrato */
  flute(
    ch: AudioNode,
    t: number,
    m: number,
    len: number,
    o: EnvOptions & { from?: number } = {}
  ) {
    const f = mtof(m);
    const peak = o.gain ?? 0.05;
    const g = this.amp(ch, o.pan);
    const stop = this.hold(g.gain, t, peak, 0.07, 0.85, 0.2, len, 0.18);
    const lfo = this.osc("sine", 4.8, t, stop);
    const vib = this.ctx.createGain();
    vib.gain.setValueAtTime(0, t);
    vib.gain.linearRampToValueAtTime(f * 0.007, t + Math.min(0.5, len));
    for (const [type, mult, level] of [
      ["sine", 1, 1],
      ["triangle", 1, 0.25],
      ["sine", 2, 0.1],
    ] as const) {
      const s = this.osc(type, f * mult, t, stop);
      if (o.from !== undefined) {
        s.frequency.setValueAtTime(mtof(o.from) * mult, t);
        s.frequency.setTargetAtTime(f * mult, t + 0.01, 0.035);
      }
      lfo.connect(vib).connect(s.frequency);
      const lg = this.ctx.createGain();
      lg.gain.value = level;
      s.connect(lg).connect(g);
    }
    const breath = this.noiseSrc(t, stop);
    const bg = this.ctx.createGain();
    this.hold(bg.gain, t, 0.22, 0.04, 0.35, 0.15, len, 0.1);
    breath
      .connect(this.filter("bandpass", f * 1.5, 2))
      .connect(bg)
      .connect(g);
  }
}
