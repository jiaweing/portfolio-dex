/* The room music's instruments. Every sound is an oscillator or a burst of
   noise shaped on the spot: no samples, no files. Each instrument schedules
   its own short-lived nodes at a given time, and every envelope starts and
   ends at silence, so nothing clicks. */

export type Rnd = () => number;

/** A small seeded random source, so a season can be replayed exactly */
export function rng(seed: number): Rnd {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d_2b_79_f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

export const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);

type Shared = { noise: AudioBuffer; impulse: AudioBuffer };
const shared = new WeakMap<BaseAudioContext, Shared>();

function makeShared(ctx: BaseAudioContext): Shared {
  const sr = ctx.sampleRate;
  const noise = ctx.createBuffer(1, sr * 2, sr);
  const n = noise.getChannelData(0);
  for (let i = 0; i < n.length; i++) {
    n[i] = Math.random() * 2 - 1;
  }
  // A soft room: decaying noise that darkens as it fades
  const secs = 2.6;
  const len = Math.floor(sr * secs);
  const impulse = ctx.createBuffer(2, len, sr);
  for (let c = 0; c < 2; c++) {
    const d = impulse.getChannelData(c);
    let z = 0;
    for (let i = 0; i < len; i++) {
      const x = i / len;
      const k = 0.55 - 0.45 * x;
      z += k * (Math.random() * 2 - 1 - z);
      const pre = Math.min(1, i / (sr * 0.012));
      d[i] = z * pre * (1 - x) ** 2.6;
    }
  }
  return { noise, impulse };
}

export type ChannelOptions = {
  gain?: number;
  pan?: number;
  /** Reverb send, 0 to 1 */
  rev?: number;
  /** Echo send, 0 to 1 */
  dly?: number;
  lowpass?: number;
  highpass?: number;
  /** Gentle volume wobble, like a Rhodes tremolo */
  trem?: { rate: number; depth: number };
};

export type EnvOptions = {
  gain?: number;
  pan?: number;
};

/** One season's sound world: its own mix bus, room and echo */
export class Kit {
  readonly ctx: BaseAudioContext;
  readonly rnd: Rnd;
  /** The season's fader, for crossfades */
  readonly fade: GainNode;
  private readonly dry: GainNode;
  private readonly revIn: GainNode;
  private readonly dlyIn: GainNode;
  private readonly delayL: DelayNode;
  private readonly delayR: DelayNode;
  private readonly sh: Shared;
  private readonly persist: AudioScheduledSourceNode[] = [];
  private readonly nodes: AudioNode[] = [];

  constructor(ctx: BaseAudioContext, out: AudioNode, rnd: Rnd) {
    this.ctx = ctx;
    this.rnd = rnd;
    let sh = shared.get(ctx);
    if (!sh) {
      sh = makeShared(ctx);
      shared.set(ctx, sh);
    }
    this.sh = sh;

    this.fade = this.keep(ctx.createGain());
    this.fade.gain.value = 0;
    this.fade.connect(out);

    this.dry = this.keep(ctx.createGain());
    this.dry.connect(this.fade);

    this.revIn = this.keep(ctx.createGain());
    const verb = this.keep(ctx.createConvolver());
    verb.buffer = sh.impulse;
    const revOut = this.keep(ctx.createGain());
    revOut.gain.value = 0.9;
    this.revIn.connect(verb).connect(revOut).connect(this.fade);

    // A ping-pong echo, darkening on every repeat
    this.dlyIn = this.keep(ctx.createGain());
    this.delayL = this.keep(ctx.createDelay(2));
    this.delayR = this.keep(ctx.createDelay(2));
    const fb = this.keep(ctx.createGain());
    fb.gain.value = 0.34;
    const tone = this.keep(ctx.createBiquadFilter());
    tone.type = "lowpass";
    tone.frequency.value = 3200;
    const panL = this.keep(ctx.createStereoPanner());
    const panR = this.keep(ctx.createStereoPanner());
    panL.pan.value = -0.7;
    panR.pan.value = 0.7;
    this.dlyIn.connect(this.delayL);
    this.delayL.connect(panL).connect(this.fade);
    this.delayL.connect(this.delayR);
    this.delayR.connect(panR).connect(this.fade);
    this.delayR.connect(fb).connect(tone).connect(this.delayL);
    panL.connect(this.revIn);
    panR.connect(this.revIn);
    this.setDelay(0.6);
  }

  private keep<T extends AudioNode>(node: T): T {
    this.nodes.push(node);
    return node;
  }

  setDelay(seconds: number) {
    this.delayL.delayTime.value = seconds;
    this.delayR.delayTime.value = seconds;
  }

  /** A mixer strip: level, filter, pan and sends, made once per season */
  channel(o: ChannelOptions = {}): GainNode {
    const c = this.ctx;
    const input = this.keep(c.createGain());
    input.gain.value = o.gain ?? 1;
    let tail: AudioNode = input;
    if (o.highpass) {
      const hp = this.keep(c.createBiquadFilter());
      hp.type = "highpass";
      hp.frequency.value = o.highpass;
      hp.Q.value = 0.5;
      tail = tail.connect(hp);
    }
    if (o.lowpass) {
      const lp = this.keep(c.createBiquadFilter());
      lp.type = "lowpass";
      lp.frequency.value = o.lowpass;
      lp.Q.value = 0.4;
      tail = tail.connect(lp);
    }
    if (o.trem) {
      const tg = this.keep(c.createGain());
      tg.gain.value = 1 - o.trem.depth;
      const lfo = c.createOscillator();
      lfo.frequency.value = o.trem.rate;
      const depth = this.keep(c.createGain());
      depth.gain.value = o.trem.depth;
      lfo.connect(depth).connect(tg.gain);
      lfo.start();
      this.persist.push(lfo);
      tail = tail.connect(tg);
    }
    const pan = this.keep(c.createStereoPanner());
    pan.pan.value = o.pan ?? 0;
    tail.connect(pan);
    pan.connect(this.dry);
    if (o.rev) {
      const s = this.keep(c.createGain());
      s.gain.value = o.rev;
      pan.connect(s).connect(this.revIn);
    }
    if (o.dly) {
      const s = this.keep(c.createGain());
      s.gain.value = o.dly;
      pan.connect(s).connect(this.dlyIn);
    }
    return input;
  }

  /** Stop the season's endless sources at a given time */
  end(at: number) {
    for (const s of this.persist) {
      try {
        s.stop(at);
      } catch {
        // Already stopped
      }
    }
  }

  disconnect() {
    for (const n of this.nodes) {
      n.disconnect();
    }
    for (const s of this.persist) {
      s.disconnect();
    }
  }

  /* ---------- Building blocks ---------- */

  private osc(type: OscillatorType, freq: number, t: number, stop: number) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.start(t);
    o.stop(stop);
    return o;
  }

  private amp(dest: AudioNode, pan?: number) {
    const g = this.ctx.createGain();
    g.gain.value = 0;
    if (pan) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = pan;
      g.connect(p).connect(dest);
    } else {
      g.connect(dest);
    }
    return g;
  }

  /** White noise from the shared buffer; endless when there is no stop */
  private noiseSrc(t: number, stop: number | null) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.sh.noise;
    s.loop = true;
    s.start(t, this.rnd() * 1.5);
    if (stop !== null) {
      s.stop(stop);
    }
    return s;
  }

  private filter(type: BiquadFilterType, freq: number, q = 0.7) {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  }

  /** Attack to a peak, then fall away: a struck or plucked note */
  private strike(
    p: AudioParam,
    t: number,
    peak: number,
    a: number,
    decay: number
  ) {
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(peak, t + a);
    p.setTargetAtTime(0, t + a, decay / 5);
    return t + a + decay * 1.25;
  }

  /** Attack, settle, hold, release: a held note */
  private hold(
    p: AudioParam,
    t: number,
    peak: number,
    a: number,
    sustain: number,
    settle: number,
    len: number,
    r: number
  ) {
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(peak, t + a);
    p.setTargetAtTime(peak * sustain, t + a, settle / 3);
    p.setTargetAtTime(0, t + Math.max(len, a), r / 6);
    return t + Math.max(len, a) + r * 1.25;
  }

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

  /** Soft held chord: detuned pairs under a gentle low-pass */
  pad(
    ch: AudioNode,
    t: number,
    notes: number[],
    len: number,
    o: EnvOptions & {
      attack?: number;
      release?: number;
      cutoff?: number;
      type?: OscillatorType;
      cents?: number;
    } = {}
  ) {
    const peak = o.gain ?? 0.02;
    const cents = o.cents ?? 7;
    for (const m of notes) {
      const f = mtof(m);
      const g = this.amp(ch, o.pan);
      const stop = this.hold(
        g.gain,
        t,
        peak,
        o.attack ?? 1.2,
        1,
        0.1,
        len,
        o.release ?? 1.8
      );
      const lp = this.filter("lowpass", o.cutoff ?? 1100, 0.5);
      lp.connect(g);
      for (const d of [-cents, cents]) {
        const s = this.osc(o.type ?? "sawtooth", f, t, stop);
        s.detune.value = d;
        s.connect(lp);
      }
    }
  }

  bass(ch: AudioNode, t: number, m: number, len: number, vel = 0.8) {
    const f = mtof(m);
    const g = this.amp(ch);
    const stop = this.hold(g.gain, t, 0.16 * vel, 0.01, 0.55, 0.6, len, 0.09);
    const lp = this.filter("lowpass", 520, 0.6);
    lp.connect(g);
    this.osc("sine", f, t, stop).connect(lp);
    const tri = this.osc("triangle", f, t, stop);
    const tg = this.ctx.createGain();
    tg.gain.value = 0.35;
    tri.connect(tg).connect(lp);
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

  /* ---------- Synths ---------- */

  /** A short bright note for arpeggios */
  arp(
    ch: AudioNode,
    t: number,
    m: number,
    vel = 0.7,
    o: EnvOptions & { cutoff?: number } = {}
  ) {
    const f = mtof(m);
    const g = this.amp(ch, o.pan);
    const stop = this.strike(g.gain, t, (o.gain ?? 0.045) * vel, 0.003, 0.32);
    const cut = o.cutoff ?? 2600;
    const lp = this.filter("lowpass", cut * 1.8, 1.4);
    lp.frequency.setValueAtTime(cut * 1.8, t);
    lp.frequency.setTargetAtTime(cut * 0.45, t, 0.07);
    lp.connect(g);
    this.osc("square", f, t, stop).connect(lp);
  }

  /** A thin sine that glides between two notes, for spooky air */
  whistle(
    ch: AudioNode,
    t: number,
    m1: number,
    m2: number,
    len: number,
    o: EnvOptions = {}
  ) {
    const g = this.amp(ch, o.pan);
    const peak = o.gain ?? 0.018;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + len * 0.35);
    g.gain.setTargetAtTime(0, t + len * 0.7, len * 0.06);
    const stop = t + len * 1.1;
    const s = this.osc("sine", mtof(m1), t, stop);
    s.frequency.setValueAtTime(mtof(m1), t + len * 0.1);
    s.frequency.exponentialRampToValueAtTime(mtof(m2), t + len * 0.75);
    const lfo = this.osc("sine", 5.2, t, stop);
    const vib = this.ctx.createGain();
    vib.gain.value = mtof(m1) * 0.012;
    lfo.connect(vib).connect(s.frequency);
    s.connect(g);
  }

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

  /* ---------- Drums and textures ---------- */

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
