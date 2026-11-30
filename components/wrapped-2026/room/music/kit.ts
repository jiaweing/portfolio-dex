/* The room music's instruments. Every sound is an oscillator or a burst of
   noise shaped on the spot: no samples, no files. Each instrument schedules
   its own short-lived nodes at a given time, and every envelope starts and
   ends at silence, so nothing clicks.

   A Kit is built in layers: its mix bus and envelopes (kit/core), its
   pitched instruments (kit/tones), and here its drums and textures. */

import { type EnvOptions, mtof } from "./kit/core";
import { KitTones } from "./kit/tones";

/** One season's sound world: its own mix bus, room and echo */
export class Kit extends KitTones {
  /* ---------- Drums ---------- */

  kick(ch: AudioNode, t: number, vel = 0.7) {
    const g = this.amp(ch);
    const stop = this.strike(g.gain, t, 0.22 * vel, 0.003, 0.4);
    const s = this.osc("sine", 120, t, stop);
    s.frequency.setTargetAtTime(46, t, 0.03);
    s.connect(g);
  }

  /** Brushed snare: a soft swish of band-limited noise */
  brush(ch: AudioNode, t: number, vel = 0.5, long = false) {
    const g = this.amp(ch);
    const stop = this.strike(
      g.gain,
      t,
      0.06 * vel,
      long ? 0.03 : 0.006,
      long ? 0.4 : 0.22
    );
    this.noiseSrc(t, stop)
      .connect(this.filter("bandpass", 2400, 0.6))
      .connect(g);
  }

  hat(ch: AudioNode, t: number, vel = 0.4, open = false) {
    const g = this.amp(ch);
    const stop = this.strike(g.gain, t, 0.035 * vel, 0.002, open ? 0.22 : 0.05);
    this.noiseSrc(t, stop)
      .connect(this.filter("highpass", 7200, 0.7))
      .connect(g);
  }

  shaker(ch: AudioNode, t: number, vel = 0.4) {
    const g = this.amp(ch);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.025 * vel, t + 0.025);
    g.gain.linearRampToValueAtTime(0, t + 0.08);
    this.noiseSrc(t, t + 0.1)
      .connect(this.filter("bandpass", 6500, 1.2))
      .connect(g);
  }

  /** Hollow wooden tick */
  block(ch: AudioNode, t: number, m = 84, vel = 0.5) {
    const g = this.amp(ch);
    const stop = this.strike(g.gain, t, 0.05 * vel, 0.001, 0.07);
    const s = this.osc("sine", mtof(m), t, stop);
    s.frequency.setTargetAtTime(mtof(m) * 0.93, t, 0.02);
    s.connect(g);
  }

  /** A gong: inharmonic partials that bloom and sag */
  gong(
    ch: AudioNode,
    t: number,
    freq = 92,
    o: EnvOptions & { decay?: number } = {}
  ) {
    const peak = o.gain ?? 0.05;
    const decay = o.decay ?? 6;
    const parts: [number, number][] = [
      [1, 1],
      [1.47, 0.55],
      [2.04, 0.5],
      [2.68, 0.3],
      [3.41, 0.22],
      [4.23, 0.12],
    ];
    parts.forEach(([ratio, level], i) => {
      const g = this.amp(ch, o.pan);
      const a = i === 2 ? 0.5 : 0.03;
      const stop = this.strike(
        g.gain,
        t,
        peak * level,
        a,
        decay / (1 + i * 0.35)
      );
      const s = this.osc("sine", freq * ratio, t, stop);
      s.frequency.setTargetAtTime(freq * ratio * 0.986, t, 1.4);
    });
    const thump = this.noiseSrc(t, t + 0.3);
    const tg = this.ctx.createGain();
    this.strike(tg.gain, t, peak * 0.6, 0.004, 0.18);
    thump
      .connect(this.filter("lowpass", 260, 0.7))
      .connect(tg)
      .connect(ch);
  }

  /** Sleigh-bell shimmer: a quick spray of tiny metallic noise rings */
  jingle(ch: AudioNode, t: number, vel = 0.5, spread = 0.06) {
    const r = this.rnd;
    const count = 4 + Math.floor(r() * 4);
    for (let i = 0; i < count; i++) {
      const at = t + r() * spread;
      const g = this.amp(ch, r() * 0.8 - 0.4);
      const stop = this.strike(
        g.gain,
        at,
        0.05 * vel,
        0.001,
        0.07 + r() * 0.08
      );
      this.noiseSrc(at, stop)
        .connect(this.filter("bandpass", 5200 + r() * 4200, 14))
        .connect(g);
    }
  }

  /* ---------- Textures ---------- */

  /** A short run of bird chirps, quick upward and falling sweeps */
  bird(ch: AudioNode, t: number, o: EnvOptions = {}) {
    const r = this.rnd;
    const g = this.amp(ch, o.pan ?? r() * 1.6 - 0.8);
    const base = 2400 + r() * 1800;
    const count = 2 + Math.floor(r() * 4);
    const trill = r() < 0.35;
    let at = t;
    g.gain.value = 1;
    for (let i = 0; i < count; i++) {
      const f0 = base * (1 + (r() - 0.5) * 0.15);
      const len = 0.06 + r() * 0.06;
      const s = this.osc("sine", f0, at, at + len + 0.02);
      s.frequency.exponentialRampToValueAtTime(
        f0 * (1.3 + r() * 0.3),
        at + len * 0.45
      );
      s.frequency.exponentialRampToValueAtTime(f0 * 0.9, at + len);
      if (trill) {
        const lfo = this.osc("sine", 28 + r() * 14, at, at + len + 0.02);
        const d = this.ctx.createGain();
        d.gain.value = f0 * 0.08;
        lfo.connect(d).connect(s.frequency);
      }
      const eg = this.ctx.createGain();
      eg.gain.setValueAtTime(0, at);
      eg.gain.linearRampToValueAtTime(o.gain ?? 0.014, at + 0.012);
      eg.gain.linearRampToValueAtTime(0, at + len);
      s.connect(eg).connect(g);
      at += len + 0.04 + r() * 0.1;
    }
  }

  /** An endless bed of filtered noise: tape hiss, wind, distant air */
  air(
    ch: AudioNode,
    t: number,
    o: {
      gain: number;
      type?: BiquadFilterType;
      freq: number;
      q?: number;
      /** Slow sweep of the filter */
      sweep?: { rate: number; depth: number };
    }
  ) {
    const src = this.noiseSrc(t, null);
    this.persist.push(src);
    const f = this.filter(o.type ?? "bandpass", o.freq, o.q ?? 0.6);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(o.gain, t + 3);
    src.connect(f).connect(g).connect(ch);
    this.nodes.push(f, g);
    if (o.sweep) {
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = o.sweep.rate;
      const d = this.ctx.createGain();
      d.gain.value = o.sweep.depth;
      lfo.connect(d).connect(f.frequency);
      lfo.start(t);
      this.persist.push(lfo);
      this.nodes.push(d);
    }
  }
}
