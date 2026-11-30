/* The kit's mix bus and its building blocks: the shared noise and room,
   the season's channels, and the small envelope and source helpers every
   instrument is made from. */

import type { Rnd } from "@/lib/random";

/** A MIDI note number's frequency in Hz */
export const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);

interface Shared {
  noise: AudioBuffer;
  impulse: AudioBuffer;
}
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

export interface ChannelOptions {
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
}

export interface EnvOptions {
  gain?: number;
  pan?: number;
}

/** The base of a season's Kit: its mix bus, room and echo */
export class KitCore {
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
  protected readonly persist: AudioScheduledSourceNode[] = [];
  protected readonly nodes: AudioNode[] = [];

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

  protected osc(type: OscillatorType, freq: number, t: number, stop: number) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.start(t);
    o.stop(stop);
    return o;
  }

  protected amp(dest: AudioNode, pan?: number) {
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
  protected noiseSrc(t: number, stop: number | null) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.sh.noise;
    s.loop = true;
    s.start(t, this.rnd() * 1.5);
    if (stop !== null) {
      s.stop(stop);
    }
    return s;
  }

  protected filter(type: BiquadFilterType, freq: number, q = 0.7) {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  }

  /** Attack to a peak, then fall away: a struck or plucked note */
  protected strike(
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
  protected hold(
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

  /** A vibrato that fades in: a sine at `rate` Hz whose depth ramps from 0
      to `depth` Hz by `full`. Connect the returned gain to the pitches. */
  protected lateVibrato(
    rate: number,
    depth: number,
    t: number,
    full: number,
    stop: number
  ) {
    const lfo = this.osc("sine", rate, t, stop);
    const vib = this.ctx.createGain();
    vib.gain.setValueAtTime(0, t);
    vib.gain.linearRampToValueAtTime(depth, full);
    lfo.connect(vib);
    return vib;
  }
}
