/* The instruments. Every sound is made on the spot from oscillators, a bit
   of noise, or a plucked string worked out once in a small buffer, so there
   are no audio files at all. Each call schedules one note ahead of time and
   leaves nothing running once the note has rung out. */

import { hz, type Rng } from "./theory";

export interface Kit {
  ctx: BaseAudioContext;
  /** Into the track's tone filter */
  dry: AudioNode;
  /** Into the shared reverb */
  wet: AudioNode;
  /** A slow wobble, in cents, for the tape feel; may be null */
  wow: AudioNode | null;
  rng: Rng;
}

const SILENT = 0.0001;

/* ---------- Shared buffers, made once per audio context ---------- */

interface Buffers {
  noise: AudioBuffer;
  crackle: AudioBuffer;
  sparkle: AudioBuffer;
  plucks: Map<string, AudioBuffer>;
}

const cache = new WeakMap<BaseAudioContext, Buffers>();

function buffers(ctx: BaseAudioContext): Buffers {
  let b = cache.get(ctx);
  if (!b) {
    b = {
      noise: makeNoise(ctx),
      crackle: makeCrackle(ctx),
      sparkle: makeSparkle(ctx),
      plucks: new Map(),
    };
    cache.set(ctx, b);
  }
  return b;
}

/** A fixed seed for buffers, so renders come out the same */
function bufferRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return s / 4_294_967_296;
  };
}

function makeNoise(ctx: BaseAudioContext) {
  const len = Math.floor(ctx.sampleRate * 2);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  const r = bufferRng(7);
  for (let i = 0; i < len; i++) {
    d[i] = r() * 2 - 1;
  }
  return buf;
}

/** Record dust: soft hiss with sparse little ticks, loops seamlessly */
function makeCrackle(ctx: BaseAudioContext) {
  const len = Math.floor(ctx.sampleRate * 5);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    const r = bufferRng(11 + c);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      lp += 0.08 * (r() * 2 - 1 - lp);
      d[i] = lp * 0.25;
      if (r() < 0.000_18) {
        const amp = 0.25 + r() * 0.6;
        const width = 8 + Math.floor(r() * 30);
        for (let j = 0; j < width && i + j < len; j++) {
          d[i + j] += amp * (1 - j / width) * (r() * 2 - 1);
        }
      }
    }
  }
  return buf;
}

/** A spray of tiny pops, for far-off fireworks */
function makeSparkle(ctx: BaseAudioContext) {
  const len = Math.floor(ctx.sampleRate * 1.6);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    const r = bufferRng(23 + c);
    for (let i = 0; i < len; i++) {
      const fade = 1 - i / len;
      if (r() < 0.0016 * fade * fade) {
        const amp = (0.3 + r() * 0.7) * fade;
        const width = 20 + Math.floor(r() * 60);
        for (let j = 0; j < width && i + j < len; j++) {
          d[i + j] += amp * Math.exp(-j / 9) * (r() * 2 - 1);
        }
      }
    }
  }
  return buf;
}

/** A plucked string (Karplus-Strong), worked out once per pitch */
function pluckBuffer(
  ctx: BaseAudioContext,
  midi: number,
  bright: number,
  seconds: number
) {
  const { plucks } = buffers(ctx);
  const key = `${midi}:${bright}:${seconds}`;
  const hit = plucks.get(key);
  if (hit) {
    return hit;
  }
  const sr = ctx.sampleRate;
  const period = Math.max(2, Math.floor(sr / hz(midi)));
  const len = Math.floor(sr * seconds);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  const r = bufferRng(midi * 31 + 5);
  // A softened burst: less brightness, less fizz
  let lp = 0;
  for (let i = 0; i < period; i++) {
    lp += bright * (r() * 2 - 1 - lp);
    d[i] = lp;
  }
  // Lower strings ring longer, as real ones do
  const keep = 0.996 + Math.min(0.0035, (60 - midi) * 0.000_12);
  for (let i = period; i < len; i++) {
    d[i] = keep * 0.5 * ((d[i - period] ?? 0) + (d[i - period - 1] ?? 0));
  }
  let peak = 0;
  for (let i = 0; i < period * 4 && i < len; i++) {
    peak = Math.max(peak, Math.abs(d[i] ?? 0));
  }
  if (peak > 0) {
    for (let i = 0; i < len; i++) {
      d[i] = (d[i] ?? 0) / peak;
    }
  }
  plucks.set(key, buf);
  return buf;
}

/** A small room of a reverb: decaying stereo noise, darker as it fades */
export function makeImpulse(ctx: BaseAudioContext, seconds = 2.6) {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * seconds);
  const buf = ctx.createBuffer(2, len, sr);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    const r = bufferRng(101 + c * 17);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const p = i / len;
      const k = 0.6 - 0.5 * p;
      lp += k * (r() * 2 - 1 - lp);
      const pre = Math.min(1, i / (sr * 0.012));
      d[i] = lp * (1 - p) ** 2.4 * pre;
    }
  }
  return buf;
}

/* ---------- Routing ---------- */

/** Send a voice to the dry bus (and some of it to the reverb) */
function out(k: Kit, node: AudioNode, send: number, pan = 0) {
  let last: AudioNode = node;
  if (pan !== 0 && "createStereoPanner" in k.ctx) {
    const p = k.ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    node.connect(p);
    last = p;
  }
  last.connect(k.dry);
  if (send > 0) {
    const s = k.ctx.createGain();
    s.gain.value = send;
    last.connect(s);
    s.connect(k.wet);
  }
}

function wobble(k: Kit, param: AudioParam) {
  k.wow?.connect(param);
}

function noiseSource(k: Kit, t: number, len: number) {
  const src = k.ctx.createBufferSource();
  const buf = buffers(k.ctx).noise;
  src.buffer = buf;
  const offset = k.rng() * (buf.duration - len - 0.05);
  src.start(t, Math.max(0, offset), len + 0.05);
  return src;
}

/* ---------- Pitched instruments ---------- */

/** An electric piano: a sine bent by another sine, mellowing as it rings */
export function keys(
  k: Kit,
  midi: number,
  t: number,
  dur: number,
  vel = 0.5,
  { send = 0.3, pan = 0, bell = 1 } = {}
) {
  const f = hz(midi);
  const car = k.ctx.createOscillator();
  const mod = k.ctx.createOscillator();
  const depth = k.ctx.createGain();
  const amp = k.ctx.createGain();
  car.frequency.value = f;
  mod.frequency.value = f;
  depth.gain.setValueAtTime(f * 1.4 * bell * (0.5 + vel), t);
  depth.gain.exponentialRampToValueAtTime(f * 0.12, t + 0.9);
  const peak = 0.16 * vel;
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(peak, t + 0.006);
  amp.gain.exponentialRampToValueAtTime(peak * 0.45, t + 0.5);
  amp.gain.exponentialRampToValueAtTime(SILENT, t + dur + 0.6);
  mod.connect(depth).connect(car.frequency);
  car.connect(amp);
  wobble(k, car.detune);
  out(k, amp, send, pan);
  const end = t + dur + 0.7;
  car.start(t);
  mod.start(t);
  car.stop(end);
  mod.stop(end);
}

/** A soft held chord: a few gently detuned oscillators, slow to arrive */
export function pad(
  k: Kit,
  notes: readonly number[],
  t: number,
  dur: number,
  vel = 0.5,
  {
    wave = "triangle" as OscillatorType,
    cutoff = 1400,
    attack = 0.9,
    release = 1.4,
    send = 0.5,
  } = {}
) {
  const filt = k.ctx.createBiquadFilter();
  filt.type = "lowpass";
  filt.frequency.value = cutoff;
  filt.Q.value = 0.4;
  const amp = k.ctx.createGain();
  const peak = (0.11 * vel) / Math.sqrt(Math.max(1, notes.length));
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(peak, t + attack);
  amp.gain.setValueAtTime(peak, t + Math.max(attack, dur));
  amp.gain.exponentialRampToValueAtTime(SILENT, t + dur + release);
  filt.connect(amp);
  const end = t + dur + release + 0.05;
  notes.forEach((n, i) => {
    const o = k.ctx.createOscillator();
    o.type = wave;
    o.frequency.value = hz(n);
    o.detune.value = i % 2 ? 6 : -6;
    wobble(k, o.detune);
    o.connect(filt);
    o.start(t);
    o.stop(end);
  });
  out(k, amp, send);
}

/** A music box or celesta: bright strike, pure fading tone */
export function bell(
  k: Kit,
  midi: number,
  t: number,
  vel = 0.5,
  { decay = 1.6, ratio = 3.5, send = 0.45, pan = 0 } = {}
) {
  const f = hz(midi);
  const car = k.ctx.createOscillator();
  const mod = k.ctx.createOscillator();
  const depth = k.ctx.createGain();
  const amp = k.ctx.createGain();
  car.frequency.value = f;
  mod.frequency.value = f * ratio;
  depth.gain.setValueAtTime(f * 1.2, t);
  depth.gain.exponentialRampToValueAtTime(f * 0.02, t + 0.25);
  const peak = 0.1 * vel;
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(peak, t + 0.003);
  amp.gain.exponentialRampToValueAtTime(SILENT, t + decay);
  mod.connect(depth).connect(car.frequency);
  car.connect(amp);
  out(k, amp, send, pan);
  car.start(t);
  mod.start(t);
  car.stop(t + decay + 0.05);
  mod.stop(t + decay + 0.05);
}

/** A plucked string: guzheng, harp or a soft pizzicato bass */
export function pluck(
  k: Kit,
  midi: number,
  t: number,
  vel = 0.5,
  {
    bright = 0.5,
    ring = 1.8,
    cutoff = 0,
    bend = 0,
    vibrato = 0,
    send = 0.35,
    pan = 0,
  } = {}
) {
  const src = k.ctx.createBufferSource();
  const buf = pluckBuffer(k.ctx, midi, bright, 2.4);
  src.buffer = buf;
  // The buffer is cut to whole samples; nudge the speed back in tune
  const period = Math.max(2, Math.floor(k.ctx.sampleRate / hz(midi)));
  src.playbackRate.value = (hz(midi) * (period + 0.5)) / k.ctx.sampleRate;
  if (bend !== 0) {
    // A guzheng player pressing the string after the pluck
    src.detune.setValueAtTime(0, t);
    src.detune.setValueAtTime(0, t + 0.12);
    src.detune.linearRampToValueAtTime(bend, t + 0.32);
    src.detune.linearRampToValueAtTime(0, t + 0.7);
  }
  if (vibrato > 0) {
    const lfo = k.ctx.createOscillator();
    const lg = k.ctx.createGain();
    lfo.frequency.value = 5.2;
    lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(vibrato, t + 0.5);
    lfo.connect(lg).connect(src.detune);
    lfo.start(t);
    lfo.stop(t + ring + 0.1);
  }
  wobble(k, src.detune);
  const amp = k.ctx.createGain();
  amp.gain.setValueAtTime(0.22 * vel, t);
  amp.gain.setValueAtTime(0.22 * vel, t + ring * 0.6);
  amp.gain.exponentialRampToValueAtTime(SILENT, t + ring);
  let head: AudioNode = src;
  if (cutoff > 0) {
    const f = k.ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = cutoff;
    src.connect(f);
    head = f;
  }
  head.connect(amp);
  out(k, amp, send, pan);
  src.start(t);
  src.stop(t + Math.min(ring, buf.duration) + 0.05);
}

/** A round, quiet bass: sine with a little triangle on top */
export function bass(k: Kit, midi: number, t: number, dur: number, vel = 0.5) {
  const f = hz(midi);
  const o = k.ctx.createOscillator();
  const o2 = k.ctx.createOscillator();
  const g2 = k.ctx.createGain();
  const amp = k.ctx.createGain();
  o.frequency.value = f;
  o2.type = "triangle";
  o2.frequency.value = f;
  g2.gain.value = 0.25;
  const peak = 0.26 * vel;
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(peak, t + 0.02);
  amp.gain.exponentialRampToValueAtTime(peak * 0.6, t + 0.3);
  amp.gain.setValueAtTime(peak * 0.6, t + Math.max(0.3, dur - 0.08));
  amp.gain.exponentialRampToValueAtTime(SILENT, t + dur + 0.12);
  o.connect(amp);
  o2.connect(g2).connect(amp);
  out(k, amp, 0.05);
  o.start(t);
  o2.start(t);
  o.stop(t + dur + 0.15);
  o2.stop(t + dur + 0.15);
}

/** A breathy whistle or recorder, with vibrato that comes in late */
export function flute(
  k: Kit,
  midi: number,
  t: number,
  dur: number,
  vel = 0.5,
  { send = 0.5, pan = 0 } = {}
) {
  const o = k.ctx.createOscillator();
  o.frequency.value = hz(midi);
  const lfo = k.ctx.createOscillator();
  const lg = k.ctx.createGain();
  lfo.frequency.value = 5;
  lg.gain.setValueAtTime(0, t);
  lg.gain.linearRampToValueAtTime(0, t + Math.min(0.25, dur * 0.4));
  lg.gain.linearRampToValueAtTime(14, t + dur);
  lfo.connect(lg).connect(o.detune);
  wobble(k, o.detune);
  const amp = k.ctx.createGain();
  const peak = 0.085 * vel;
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(peak, t + 0.07);
  amp.gain.setValueAtTime(peak, t + Math.max(0.07, dur - 0.05));
  amp.gain.exponentialRampToValueAtTime(SILENT, t + dur + 0.25);
  o.connect(amp);
  // A breath of noise at the start of each note
  const n = noiseSource(k, t, 0.12);
  const nf = k.ctx.createBiquadFilter();
  nf.type = "bandpass";
  nf.frequency.value = hz(midi) * 2;
  nf.Q.value = 2;
  const ng = k.ctx.createGain();
  ng.gain.setValueAtTime(0.05 * vel, t);
  ng.gain.exponentialRampToValueAtTime(SILENT, t + 0.12);
  n.connect(nf).connect(ng).connect(amp);
  out(k, amp, send, pan);
  const end = t + dur + 0.3;
  o.start(t);
  lfo.start(t);
  o.stop(end);
  lfo.stop(end);
}

/** A theremin line: one sine sliding between notes, with a wide vibrato */
export function theremin(
  k: Kit,
  notes: { midi: number; at: number }[],
  t: number,
  dur: number,
  vel = 0.5
) {
  const first = notes[0];
  if (!first) {
    return;
  }
  const o = k.ctx.createOscillator();
  o.frequency.setValueAtTime(hz(first.midi - 1), t);
  o.frequency.setTargetAtTime(hz(first.midi), t, 0.08);
  for (const n of notes.slice(1)) {
    o.frequency.setTargetAtTime(hz(n.midi), t + n.at, 0.09);
  }
  const lfo = k.ctx.createOscillator();
  const lg = k.ctx.createGain();
  lfo.frequency.value = 5.6;
  lg.gain.setValueAtTime(0, t);
  lg.gain.linearRampToValueAtTime(28, t + 0.6);
  lfo.connect(lg).connect(o.detune);
  const filt = k.ctx.createBiquadFilter();
  filt.type = "lowpass";
  filt.frequency.value = 1800;
  const amp = k.ctx.createGain();
  const peak = 0.07 * vel;
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(peak, t + 0.35);
  amp.gain.setValueAtTime(peak, t + dur - 0.4);
  amp.gain.exponentialRampToValueAtTime(SILENT, t + dur + 0.3);
  o.connect(filt).connect(amp);
  out(k, amp, 0.6, 0.15);
  const end = t + dur + 0.35;
  o.start(t);
  lfo.start(t);
  o.stop(end);
  lfo.stop(end);
}

/* ---------- Percussion and colour ---------- */

/** A soft, rounded kick */
export function kick(k: Kit, t: number, vel = 0.5) {
  const o = k.ctx.createOscillator();
  const amp = k.ctx.createGain();
  o.frequency.setValueAtTime(105, t);
  o.frequency.exponentialRampToValueAtTime(44, t + 0.14);
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(0.42 * vel, t + 0.005);
  amp.gain.exponentialRampToValueAtTime(SILENT, t + 0.42);
  o.connect(amp);
  out(k, amp, 0);
  o.start(t);
  o.stop(t + 0.45);
}

/** A brushed, muffled snare */
export function snare(k: Kit, t: number, vel = 0.5, { tone = 1700 } = {}) {
  const n = noiseSource(k, t, 0.25);
  const f = k.ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = tone;
  f.Q.value = 0.7;
  const amp = k.ctx.createGain();
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(0.2 * vel, t + 0.004);
  amp.gain.exponentialRampToValueAtTime(SILENT, t + 0.22);
  n.connect(f).connect(amp);
  out(k, amp, 0.2);
}

/** A closed hat, or a shaker if long */
export function hat(k: Kit, t: number, vel = 0.5, len = 0.05, pan = 0) {
  const n = noiseSource(k, t, len + 0.02);
  const f = k.ctx.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = 6500;
  const amp = k.ctx.createGain();
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(0.09 * vel, t + 0.003);
  amp.gain.exponentialRampToValueAtTime(SILENT, t + len);
  n.connect(f).connect(amp);
  out(k, amp, 0.1, pan);
}

/** Sleigh bells: a jingle of noise and a metallic ring */
export function jingle(k: Kit, t: number, vel = 0.5, pan = 0.25) {
  const n = noiseSource(k, t, 0.16);
  const f = k.ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 7800;
  f.Q.value = 1.6;
  const amp = k.ctx.createGain();
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(0.16 * vel, t + 0.01);
  amp.gain.exponentialRampToValueAtTime(SILENT, t + 0.15);
  n.connect(f).connect(amp);
  const ring = k.ctx.createOscillator();
  const rm = k.ctx.createOscillator();
  const rd = k.ctx.createGain();
  const rg = k.ctx.createGain();
  ring.frequency.value = 5200 + k.rng() * 300;
  rm.frequency.value = ring.frequency.value * 1.41;
  rd.gain.value = 1800;
  rg.gain.setValueAtTime(0.018 * vel, t);
  rg.gain.exponentialRampToValueAtTime(SILENT, t + 0.09);
  rm.connect(rd).connect(ring.frequency);
  ring.connect(rg).connect(amp);
  out(k, amp, 0.25, pan);
  ring.start(t);
  rm.start(t);
  ring.stop(t + 0.1);
  rm.stop(t + 0.1);
}

/** A woodblock tick */
export function block(k: Kit, t: number, midi = 84, vel = 0.5, pan = 0) {
  const o = k.ctx.createOscillator();
  o.type = "triangle";
  o.frequency.setValueAtTime(hz(midi) * 1.04, t);
  o.frequency.exponentialRampToValueAtTime(hz(midi), t + 0.02);
  const amp = k.ctx.createGain();
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(0.14 * vel, t + 0.002);
  amp.gain.exponentialRampToValueAtTime(SILENT, t + 0.07);
  o.connect(amp);
  out(k, amp, 0.2, pan);
  o.start(t);
  o.stop(t + 0.08);
}

/** A hand drum: a low thud that drops in pitch */
export function drum(k: Kit, t: number, vel = 0.5, midi = 45) {
  const o = k.ctx.createOscillator();
  o.frequency.setValueAtTime(hz(midi) * 1.5, t);
  o.frequency.exponentialRampToValueAtTime(hz(midi), t + 0.08);
  const amp = k.ctx.createGain();
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(0.3 * vel, t + 0.004);
  amp.gain.exponentialRampToValueAtTime(SILENT, t + 0.35);
  o.connect(amp);
  out(k, amp, 0.25);
  o.start(t);
  o.stop(t + 0.4);
}

/** A small gong, far back in the room */
export function gong(k: Kit, t: number, vel = 0.5) {
  const car = k.ctx.createOscillator();
  const mod = k.ctx.createOscillator();
  const depth = k.ctx.createGain();
  const amp = k.ctx.createGain();
  car.frequency.setValueAtTime(130, t);
  car.frequency.linearRampToValueAtTime(124, t + 3);
  mod.frequency.value = 130 * 1.43;
  depth.gain.setValueAtTime(40, t);
  depth.gain.linearRampToValueAtTime(160, t + 0.6);
  depth.gain.exponentialRampToValueAtTime(10, t + 4);
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(0.09 * vel, t + 0.03);
  amp.gain.exponentialRampToValueAtTime(SILENT, t + 4.5);
  mod.connect(depth).connect(car.frequency);
  car.connect(amp);
  out(k, amp, 0.8);
  car.start(t);
  mod.start(t);
  car.stop(t + 4.6);
  mod.stop(t + 4.6);
}

/** Tiny finger cymbals */
export function chime(k: Kit, t: number, vel = 0.5, pan = 0) {
  for (const f of [2960, 4410]) {
    const o = k.ctx.createOscillator();
    o.frequency.value = f;
    const amp = k.ctx.createGain();
    amp.gain.setValueAtTime(SILENT, t);
    amp.gain.exponentialRampToValueAtTime(0.025 * vel, t + 0.003);
    amp.gain.exponentialRampToValueAtTime(SILENT, t + 1.1);
    o.connect(amp);
    out(k, amp, 0.5, pan);
    o.start(t);
    o.stop(t + 1.15);
  }
}

/** A firework a long way off: a low thump, then a spray of pops */
export function firework(k: Kit, t: number, vel = 0.5, pan = 0) {
  const o = k.ctx.createOscillator();
  o.frequency.setValueAtTime(80, t);
  o.frequency.exponentialRampToValueAtTime(32, t + 0.5);
  const lp = k.ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 220;
  const amp = k.ctx.createGain();
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(0.32 * vel, t + 0.02);
  amp.gain.exponentialRampToValueAtTime(SILENT, t + 1.1);
  o.connect(lp).connect(amp);
  out(k, amp, 0.6, pan);
  o.start(t);
  o.stop(t + 1.15);

  const pops = k.ctx.createBufferSource();
  pops.buffer = buffers(k.ctx).sparkle;
  pops.playbackRate.value = 0.8 + k.rng() * 0.5;
  const hp = k.ctx.createBiquadFilter();
  hp.type = "bandpass";
  hp.frequency.value = 3000;
  hp.Q.value = 0.6;
  const pg = k.ctx.createGain();
  pg.gain.value = 0.08 * vel;
  pops.connect(hp).connect(pg);
  out(k, pg, 0.9, -pan);
  pops.start(t + 0.35 + k.rng() * 0.2);
}

/** A bird: a few quick whistled sweeps */
export function chirp(k: Kit, t: number, vel = 0.5, pan = 0) {
  const o = k.ctx.createOscillator();
  const amp = k.ctx.createGain();
  const count = 2 + Math.floor(k.rng() * 4);
  const base = 2600 + k.rng() * 1600;
  const gap = 0.07 + k.rng() * 0.06;
  amp.gain.setValueAtTime(0, t);
  for (let i = 0; i < count; i++) {
    const at = t + i * gap;
    const up = k.rng() < 0.6;
    o.frequency.setValueAtTime(base * (up ? 0.8 : 1.3), at);
    o.frequency.exponentialRampToValueAtTime(
      base * (up ? 1.35 : 0.85),
      at + gap * 0.7
    );
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(0.03 * vel, at + 0.01);
    amp.gain.linearRampToValueAtTime(0, at + gap * 0.75);
  }
  o.connect(amp);
  out(k, amp, 0.55, pan);
  o.start(t);
  o.stop(t + count * gap + 0.05);
}

/** A cricket, for spring nights */
export function cricket(k: Kit, t: number, vel = 0.5, pan = 0) {
  const o = k.ctx.createOscillator();
  o.frequency.value = 4300 + k.rng() * 400;
  const amp = k.ctx.createGain();
  amp.gain.setValueAtTime(0, t);
  for (let i = 0; i < 3; i++) {
    const at = t + i * 0.05;
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(0.012 * vel, at + 0.012);
    amp.gain.linearRampToValueAtTime(0, at + 0.035);
  }
  o.connect(amp);
  out(k, amp, 0.4, pan);
  o.start(t);
  o.stop(t + 0.2);
}

/** An old floorboard: a slow, rough tick train through a narrow filter */
export function creak(k: Kit, t: number, dur = 1.1, vel = 0.5, pan = 0) {
  const o = k.ctx.createOscillator();
  o.type = "sawtooth";
  const start = 28 + k.rng() * 20;
  o.frequency.setValueAtTime(start, t);
  o.frequency.linearRampToValueAtTime(start * 1.5, t + dur * 0.4);
  o.frequency.linearRampToValueAtTime(start * 0.8, t + dur);
  const f = k.ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.setValueAtTime(700 + k.rng() * 400, t);
  f.frequency.linearRampToValueAtTime(1100 + k.rng() * 500, t + dur);
  f.Q.value = 5;
  const amp = k.ctx.createGain();
  amp.gain.setValueAtTime(SILENT, t);
  amp.gain.exponentialRampToValueAtTime(0.05 * vel, t + 0.15);
  amp.gain.setValueAtTime(0.05 * vel, t + dur * 0.7);
  amp.gain.exponentialRampToValueAtTime(SILENT, t + dur);
  o.connect(f).connect(amp);
  out(k, amp, 0.5, pan);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** The record's dust, looping under the whole track */
export function dust(k: Kit, t: number, level: number) {
  const src = k.ctx.createBufferSource();
  src.buffer = buffers(k.ctx).crackle;
  src.loop = true;
  const f = k.ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 2400;
  f.Q.value = 0.5;
  const amp = k.ctx.createGain();
  amp.gain.value = level;
  src.connect(f).connect(amp).connect(k.dry);
  src.start(t);
  return src;
}
