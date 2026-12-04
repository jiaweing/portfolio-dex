/* What a season's piece is, and the shared theory behind every one: scales,
   chords, the seeded walks that grow melodies and figures bar by bar, the
   loose beat clock, and the few parts more than one piece plays. */

import { clamp } from "@/lib/math";
import type { Rnd } from "@/lib/random";
import type { Kit } from "../kit";

export interface Piece {
  /** Beats a minute and beats in a bar, for the bar just written. A piece
      may change them as it goes; the engine reads them after each bar. */
  bpm: number;
  beats: number;
  /** Fader level, so the seasons sit at about the same loudness */
  level: number;
  bar: (i: number, t: number) => void;
}

export type Composer = (k: Kit, t0: number) => Piece;

/* ---------- A little theory ---------- */

export const MAJOR = [0, 2, 4, 5, 7, 9, 11];
export const LYDIAN = [0, 2, 4, 6, 7, 9, 11];
export const HARMONIC_MINOR = [0, 2, 3, 5, 7, 8, 11];
export const PENTATONIC = [0, 2, 4, 7, 9];

/** Every note of a scale between two MIDI notes */
export function scale(root: number, steps: number[], lo: number, hi: number) {
  const out: number[] = [];
  for (let m = lo; m <= hi; m++) {
    if (steps.includes((((m - root) % 12) + 12) % 12)) {
      out.push(m);
    }
  }
  return out;
}

export interface Chord {
  bass: number;
  notes: number[];
}
export const chord = (bass: number, ...notes: number[]): Chord => ({
  bass,
  notes,
});
const pcs = (c: Chord) => new Set([c.bass, ...c.notes].map((n) => n % 12));

export const pick = <T>(r: Rnd, list: readonly T[]): T =>
  list[Math.floor(r() * list.length)] as T;
export const chance = (r: Rnd, p: number) => r() < p;

/** Step `i` of a list that goes round and round, such as a bar's chord */
export const cycle = <T>(list: readonly T[], i: number): T =>
  list[i % list.length] as T;

/** The second of each pair of 8-bar sections, where the melody comes in */
export const oddSection = (bar: number) => Math.floor(bar / 8) % 2 === 1;

/** Shift an off-beat later, for a lazy swing. `at` is in beats. */
function swing(at: number, amount: number) {
  const frac = at - Math.floor(at);
  if (Math.abs(frac - 0.5) < 1e-6) {
    return at + amount;
  }
  if (Math.abs(frac - 0.75) < 1e-6 || Math.abs(frac - 0.25) < 1e-6) {
    return at + amount / 2;
  }
  return at;
}

interface Note {
  at: number;
  len: number;
  idx: number;
}

/**
 * A melodic cell: a rhythm on a grid and a random walk of scale steps that
 * mostly moves by step, sometimes leaps, and never strays out of range.
 */
function cell(
  r: Rnd,
  beats: number,
  grid: number,
  density: number,
  start: number,
  size: number
): Note[] {
  const slots = beats * grid;
  const at: number[] = [0];
  for (let p = 1; p < slots; p++) {
    const strong = p % grid === 0;
    if (chance(r, density * (strong ? 1.3 : 0.75))) {
      at.push(p / grid);
    }
  }
  const steps = [-2, -1, -1, -1, 0, 1, 1, 1, 2, -3, 3];
  let idx = start;
  return at.map((a, i) => {
    idx = clamp(idx + (i === 0 ? 0 : pick(r, steps)), 0, size - 1);
    const next = at[i + 1] ?? beats;
    return { at: a, len: Math.min(next - a, 2.5), idx };
  });
}

/** A copy with a few notes nudged, so a repeat is not quite a repeat */
function vary(r: Rnd, notes: Note[], amount: number, size: number): Note[] {
  return notes.map((n) =>
    chance(r, amount)
      ? { ...n, idx: clamp(n.idx + pick(r, [-2, -1, 1, 2]), 0, size - 1) }
      : n
  );
}

/** Move a scale index to the nearest chord tone, when there is one close */
function snap(sc: number[], idx: number, tones: Set<number>) {
  for (const d of [0, 1, -1, 2, -2]) {
    const m = sc[idx + d];
    if (m !== undefined && tones.has(m % 12)) {
      return idx + d;
    }
  }
  return idx;
}

/** A broken-chord figure: a walk over chord tone indices with rests */
export function figure(r: Rnd, len: number, tones: number, rest: number) {
  const out: (number | null)[] = [];
  let i = Math.floor(r() * 3);
  for (let p = 0; p < len; p++) {
    if (p > 0 && chance(r, rest)) {
      out.push(null);
      continue;
    }
    out.push(i);
    i = clamp(i + pick(r, [1, 1, 2, -1, -2, 1]), 0, tones - 1);
  }
  return out;
}

/** The notes a figure plays: each step that is not a rest, with its MIDI
    note from `tones` (counted from `offset`), skipping any past the end */
export function figureNotes(
  fig: (number | null)[],
  tones: readonly number[],
  offset = 0
) {
  const out: { p: number; m: number }[] = [];
  fig.forEach((ix, p) => {
    if (ix === null) {
      return;
    }
    const m = tones[offset + ix];
    if (m !== undefined) {
      out.push({ p, m });
    }
  });
  return out;
}

/** Chord tones stacked over a few octaves, low to high */
export const spread = (c: Chord, ...shifts: number[]) =>
  shifts.flatMap((s) => c.notes.map((n) => n + s));

/**
 * The melody plan for an 8-bar section: a two-bar idea, its echo, a
 * contrasting answer, then the idea once more. Returns the notes for one bar.
 */
export function sectionMelody(
  r: Rnd,
  beats: number,
  grid: number,
  density: number,
  size: number
) {
  const start = Math.floor(size * (0.35 + r() * 0.3));
  const a = cell(r, beats * 2, grid, density, start, size);
  const b = cell(
    r,
    beats * 2,
    grid,
    density * 0.9,
    clamp(start + 2, 0, size - 1),
    size
  );
  const plan = [a, vary(r, a, 0.3, size), b, vary(r, a, 0.2, size)];
  return (barInSection: number) => {
    const two = plan[Math.floor(barInSection / 2) % 4] ?? a;
    const half = barInSection % 2;
    return two
      .filter((n) => n.at >= half * beats && n.at < (half + 1) * beats)
      .map((n) => ({ ...n, at: n.at - half * beats }));
  };
}

interface MelodyNote {
  at: number;
  len: number;
  /** MIDI note */
  m: number;
}

/**
 * A bar of melody as MIDI notes on the scale `sc`. Given a chord, each note
 * on a beat moves to the nearest chord tone. Notes off the scale are dropped.
 */
export function melodyNotes(notes: Note[], sc: number[], c?: Chord) {
  const tones = c ? pcs(c) : null;
  const out: MelodyNote[] = [];
  for (const n of notes) {
    const idx = tones && n.at % 1 === 0 ? snap(sc, n.idx, tones) : n.idx;
    const m = sc[idx];
    if (m !== undefined) {
      out.push({ at: n.at, len: n.len, m });
    }
  }
  return out;
}

const jitter = (r: Rnd, s = 0.008) => (r() - 0.5) * s;

/**
 * When each beat of a bar that starts at `t` falls, in seconds, with beats
 * `b` seconds long: a hair off the grid like a player (`loose` seconds of
 * spread), and swung by `sw` beats when given.
 */
export const barClock =
  (r: Rnd, t: number, b: number, loose = 0.008, sw = 0) =>
  (beat: number) =>
    t + swing(beat, sw) * b + jitter(r, loose);

/** A lead line on the electric piano: each note held for `hold` of its
    length, at a velocity of 0.5 plus up to `spread` */
export function epLead(
  k: Kit,
  ch: AudioNode,
  notes: MelodyNote[],
  at: (beat: number) => number,
  b: number,
  o: { hold: number; spread: number; gain: number }
) {
  for (const n of notes) {
    k.ep(ch, at(n.at), n.m, n.len * b * o.hold, 0.5 + k.rnd() * o.spread, {
      gain: o.gain,
    });
  }
}
