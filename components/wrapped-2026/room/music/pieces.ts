/* One piece of music per season, all original and all generative: chords
   are voiced by hand, and every melody, arpeggio and fill is grown bar by
   bar from a seeded random walk over the season's scale, so nothing here is
   (or quotes) an existing tune. Each piece is a function that, given a bar
   number and its start time, schedules that bar. */

import type { MusicSeason } from "./bus";
import type { Kit, Rnd } from "./kit";

export type Piece = {
  bpm: number;
  beats: number;
  /** Fader level, so the seasons sit at about the same loudness */
  level: number;
  bar: (i: number, t: number) => void;
};

export type Composer = (k: Kit, t0: number) => Piece;

/* ---------- A little theory ---------- */

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const LYDIAN = [0, 2, 4, 6, 7, 9, 11];
const HARMONIC_MINOR = [0, 2, 3, 5, 7, 8, 11];
const PENTATONIC = [0, 2, 4, 7, 9];

/** Every note of a scale between two MIDI notes */
function scale(root: number, steps: number[], lo: number, hi: number) {
  const out: number[] = [];
  for (let m = lo; m <= hi; m++) {
    if (steps.includes((((m - root) % 12) + 12) % 12)) {
      out.push(m);
    }
  }
  return out;
}

type Chord = { bass: number; notes: number[] };
const chord = (bass: number, ...notes: number[]): Chord => ({ bass, notes });
const pcs = (c: Chord) => new Set([c.bass, ...c.notes].map((n) => n % 12));

const pick = <T>(r: Rnd, list: readonly T[]): T =>
  list[Math.floor(r() * list.length)] as T;
const chance = (r: Rnd, p: number) => r() < p;
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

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

type Note = { at: number; len: number; idx: number };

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
function figure(r: Rnd, len: number, tones: number, rest: number) {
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

/** Chord tones stacked over a few octaves, low to high */
const spread = (c: Chord, ...shifts: number[]) =>
  shifts.flatMap((s) => c.notes.map((n) => n + s));

/**
 * The melody plan for an 8-bar section: a two-bar idea, its echo, a
 * contrasting answer, then the idea once more. Returns the notes for one bar.
 */
function sectionMelody(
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

const jitter = (r: Rnd, s = 0.008) => (r() - 0.5) * s;

/* ---------- Default: a cosy lo-fi loop ---------- */

const lofi: Composer = (k, t0) => {
  const r = k.rnd;
  const bpm = 74;
  const b = 60 / bpm;
  k.setDelay(b * 0.75);
  const keys = k.channel({ rev: 0.22, dly: 0.06, lowpass: 3800, pan: -0.12 });
  const lead = k.channel({ rev: 0.32, dly: 0.2, lowpass: 4600, pan: 0.22 });
  const bass = k.channel({ lowpass: 800 });
  const drums = k.channel({ lowpass: 6500, rev: 0.06, gain: 0.85 });
  const hiss = k.channel({ lowpass: 6000 });
  k.air(hiss, t0, { gain: 0.006, freq: 3200, q: 0.35 });

  const prog = [
    chord(41, 57, 60, 64, 67), // Fmaj9
    chord(45, 55, 60, 64, 71), // Am9
    chord(38, 53, 57, 60, 64), // Dm9
    chord(46, 57, 60, 62, 65), // Bbmaj9
    chord(43, 53, 58, 62, 69), // Gm9
    chord(45, 55, 60, 64, 67), // Am7
    chord(46, 57, 60, 62, 65), // Bbmaj9
    chord(36, 53, 58, 62, 67), // C9sus4
  ];
  const sc = scale(5, PENTATONIC, 67, 86);
  const comps: [number, number, number][][] = [
    [[0, 2.8, 1]],
    [
      [0, 1.4, 1],
      [1.5, 1.2, 0.75],
      [3, 0.8, 0.6],
    ],
    [
      [0, 0.9, 0.9],
      [2.5, 1.4, 0.8],
    ],
  ];
  const sw = 0.14;
  let melody = sectionMelody(r, 4, 2, 0.32, sc.length);

  return {
    bpm,
    level: 0.85,
    beats: 4,
    bar(i, t) {
      const c = prog[i % prog.length] as Chord;
      const next = prog[(i + 1) % prog.length] as Chord;
      const at = (beat: number) => t + swing(beat, sw) * b + jitter(r);
      if (i % 8 === 0) {
        melody = sectionMelody(r, 4, 2, 0.32, sc.length);
      }

      for (const [beat, len, v] of pick(r, comps)) {
        c.notes.forEach((m, j) => {
          k.ep(keys, at(beat) + j * 0.014, m, len * b, (0.42 + r() * 0.16) * v);
        });
      }

      k.bass(bass, at(0), c.bass, 1.6 * b, 0.75);
      k.bass(bass, at(2.5), chance(r, 0.5) ? c.bass + 7 : c.bass, 0.8 * b, 0.6);
      if (chance(r, 0.5)) {
        k.bass(bass, at(3.5), next.bass + pick(r, [-1, 1, 2]), 0.4 * b, 0.5);
      }

      if (i >= 2) {
        k.kick(drums, at(0), 0.7);
        k.kick(drums, at(2.5), 0.5);
        if (chance(r, 0.3)) {
          k.kick(drums, at(1.75), 0.32);
        }
        k.brush(drums, at(1), 0.55, chance(r, 0.3));
        k.brush(drums, at(3), 0.55, chance(r, 0.3));
        for (let e = 0; e < 8; e++) {
          if (chance(r, 0.9)) {
            k.hat(
              drums,
              at(e / 2),
              e % 2 ? 0.22 + r() * 0.08 : 0.32 + r() * 0.1
            );
          }
        }
      }

      if (Math.floor(i / 8) % 2 === 1) {
        const tones = pcs(c);
        for (const n of melody(i % 8)) {
          const idx = n.at % 1 === 0 ? snap(sc, n.idx, tones) : n.idx;
          const m = sc[idx];
          if (m !== undefined) {
            k.ep(lead, at(n.at), m, n.len * b * 0.9, 0.5 + r() * 0.15, {
              gain: 0.07,
            });
          }
        }
      }
    },
  };
};

/* ---------- Christmas: celesta, sleigh-bell shimmer, a soft waltz ---------- */

const christmas: Composer = (k) => {
  const r = k.rnd;
  const bpm = 84;
  const b = 60 / bpm;
  k.setDelay(b * 1.5);
  const cel = k.channel({ rev: 0.38, dly: 0.14, pan: 0.18 });
  const lead = k.channel({ rev: 0.45, dly: 0.24, pan: -0.15 });
  const pad = k.channel({ rev: 0.5, lowpass: 2200 });
  const bass = k.channel({ lowpass: 700, rev: 0.1 });
  const bells = k.channel({ highpass: 3500, rev: 0.4, gain: 0.8 });
  const chime = k.channel({ rev: 0.6, dly: 0.2 });

  const prog = [
    chord(38, 54, 57, 61, 64), // Dmaj9
    chord(35, 54, 57, 62, 64), // Bm7(11)
    chord(31, 59, 61, 62, 66), // Gmaj7(#11)
    chord(33, 52, 54, 59, 62), // A6sus
    chord(40, 54, 55, 59, 62), // Em9
    chord(42, 52, 57, 61, 64), // F#m7
    chord(43, 54, 57, 59, 62), // Gmaj9
    chord(45, 50, 52, 55, 57), // A7sus4
  ];
  const major = scale(2, MAJOR, 74, 93);
  const lydian = scale(2, LYDIAN, 74, 93);
  let melody = sectionMelody(r, 3, 2, 0.3, major.length);
  let fig = figure(r, 6, 8, 0.15);

  return {
    bpm,
    level: 1.15,
    beats: 3,
    bar(i, t) {
      const c = prog[i % prog.length] as Chord;
      const at = (beat: number) => t + beat * b + jitter(r);
      if (i % 8 === 0) {
        melody = sectionMelody(r, 3, 2, 0.3, major.length);
        fig = figure(r, 6, 8, 0.15);
        k.bell(chime, at(0), pick(r, [74, 81, 78]), {
          ratio: 1.41,
          index: 1.6,
          decay: 4.5,
          gain: 0.028,
          bright: 0.3,
        });
      }

      k.pad(pad, t, c.notes, 3 * b, {
        gain: 0.011,
        attack: 0.9,
        release: 1.6,
        cutoff: 1500,
      });
      k.bass(bass, at(0), c.bass, 0.8 * b, 0.6);
      if (chance(r, 0.5)) {
        k.bass(bass, at(2), c.bass + 7, 0.6 * b, 0.4);
      }

      const tones = spread(c, 12, 24);
      fig.forEach((ix, p) => {
        if (ix === null) {
          return;
        }
        const m = tones[ix];
        if (m !== undefined) {
          k.bell(cel, at(p / 2), m, {
            ratio: 4,
            index: 1.1,
            decay: 1.3,
            gain: p === 0 ? 0.036 : 0.026,
          });
        }
      });

      for (let beat = 0; beat < 3; beat++) {
        k.jingle(bells, at(beat), beat === 0 ? 0.32 : 0.16 + r() * 0.08);
      }
      if (i % 4 === 3) {
        // A slow shake that swells and fades over the bar's end
        for (let s = 0; s < 10; s++) {
          const v = Math.sin((s / 9) * Math.PI) * 0.35 + 0.06;
          k.jingle(bells, at(1 + s * 0.2), v, 0.04);
        }
      }

      if (Math.floor(i / 8) % 2 === 1) {
        const sc = i % 8 === 0 || i % 8 === 2 ? lydian : major;
        const set = pcs(c);
        for (const n of melody(i % 8)) {
          const idx = n.at % 1 === 0 ? snap(sc, n.idx, set) : n.idx;
          const m = sc[idx];
          if (m !== undefined) {
            k.bell(lead, at(n.at), m, {
              ratio: 4,
              index: 0.9,
              decay: 1.9,
              gain: 0.05,
            });
          }
        }
      }
    },
  };
};

/* ---------- Halloween: a minor-key music box over low drones ---------- */

const halloween: Composer = (k, t0) => {
  const r = k.rnd;
  const bpm = 62;
  const b = 60 / bpm;
  k.setDelay(b * 1.5);
  const box = k.channel({ rev: 0.5, dly: 0.2, pan: 0.12 });
  const drone = k.channel({
    lowpass: 320,
    rev: 0.25,
    trem: { rate: 0.17, depth: 0.3 },
  });
  const dark = k.channel({ lowpass: 650, rev: 0.4 });
  const wind = k.channel({ gain: 1 });
  const low = k.channel({ rev: 0.65 });
  const ghost = k.channel({ rev: 0.7, dly: 0.3 });
  k.air(wind, t0, {
    gain: 0.014,
    freq: 650,
    q: 2.5,
    sweep: { rate: 0.05, depth: 420 },
  });

  const prog = [
    chord(38, 53, 57, 62), // Dm
    chord(36, 53, 57, 62), // Dm/C
    chord(34, 53, 57, 62), // Bbmaj7
    chord(33, 49, 55, 58), // A7(b9)
    chord(31, 50, 55, 58), // Gm
    chord(29, 53, 57, 62), // Dm/F
    chord(39, 50, 55, 58), // Ebmaj7
    chord(33, 49, 55, 57), // A7
  ];
  const sc = scale(2, HARMONIC_MINOR, 74, 96);
  let melody = sectionMelody(r, 3, 2, 0.42, sc.length);
  let fig = figure(r, 6, 6, 0.12);

  return {
    bpm,
    level: 1.1,
    beats: 3,
    bar(i, t) {
      const c = prog[i % prog.length] as Chord;
      // A music box that is not quite in time, or quite in tune
      const at = (beat: number) => t + beat * b + jitter(r, 0.04);
      if (i % 8 === 0) {
        melody = sectionMelody(r, 3, 2, 0.42, sc.length);
        fig = figure(r, 6, 6, 0.12);
        k.kick(low, at(0), 0.5);
        k.gong(low, at(0), 55, { gain: 0.03, decay: 7 });
      }
      if (i % 2 === 0) {
        k.pad(drone, t, [26, 33], 6 * b, {
          type: "triangle",
          cutoff: 300,
          attack: 2.2,
          release: 2.6,
          gain: 0.06,
          cents: 5,
        });
      }
      k.pad(
        dark,
        t,
        c.notes.map((n) => n - 12),
        3 * b,
        { cutoff: 520, gain: 0.009, attack: 1, release: 1.8 }
      );

      const box2 = (m: number, when: number, gain: number) =>
        k.bell(box, when, m, {
          ratio: 5.43,
          index: 0.55,
          bright: 0.03,
          decay: 1.7,
          gain,
          cents: (r() - 0.5) * 22,
        });

      const melodic = Math.floor(i / 8) % 2 === 1;
      const tones = spread(c, 24, 36).filter((m) => m < 98);
      fig.forEach((ix, p) => {
        if (ix === null || (melodic && p % 2 === 1)) {
          return;
        }
        const m = tones[ix];
        if (m !== undefined) {
          box2(m, at(p / 2), melodic ? 0.018 : 0.03);
        }
      });
      if (melodic) {
        const set = pcs(c);
        for (const n of melody(i % 8)) {
          const idx = n.at % 1 === 0 ? snap(sc, n.idx, set) : n.idx;
          const m = sc[idx];
          if (m !== undefined) {
            box2(m, at(n.at), 0.04);
          }
        }
      }

      if (i % 4 === 2 && chance(r, 0.45)) {
        const from = pick(r, [79, 81, 84]);
        k.whistle(ghost, at(0.5), from, from - pick(r, [3, 5, 7]), 4.2, {
          gain: 0.011,
          pan: r() * 1.2 - 0.6,
        });
      }
      if (i % 8 === 4) {
        k.bell(low, at(0), 50, {
          ratio: 1.41,
          index: 2,
          decay: 5,
          gain: 0.03,
          bright: 0.4,
        });
      }
    },
  };
};

/* ---------- New Year: sparkly arpeggios, a soft pulse ---------- */

const newyear: Composer = (k) => {
  const r = k.rnd;
  const bpm = 104;
  const b = 60 / bpm;
  k.setDelay(b * 0.75);
  const arp = k.channel({ rev: 0.22, dly: 0.32 });
  const pad = k.channel({ rev: 0.4, lowpass: 3200 });
  const spark = k.channel({ rev: 0.5, dly: 0.4, highpass: 1800 });
  const bass = k.channel({ lowpass: 480 });
  const beat = k.channel({ lowpass: 9000, rev: 0.05, gain: 0.75 });

  const prog = [
    chord(33, 56, 59, 61, 64), // Amaj9
    chord(37, 56, 59, 64, 68), // C#m7
    chord(30, 52, 57, 61, 68), // F#m9
    chord(38, 54, 57, 61, 64), // Dmaj9
    chord(35, 57, 61, 62, 66), // Bm9
    chord(40, 57, 59, 62, 64), // E7sus4
    chord(38, 56, 57, 61, 66), // Dmaj7(#11)
    chord(40, 56, 59, 61, 64), // E6
  ];
  const shapes = ["up", "updown", "walk"] as const;
  let shape: (typeof shapes)[number] = "up";
  let walk = figure(r, 16, 8, 0);

  return {
    bpm,
    level: 0.85,
    beats: 4,
    bar(i, t) {
      const c = prog[i % prog.length] as Chord;
      const at = (bt: number) => t + bt * b + jitter(r, 0.006);
      if (i % 8 === 0) {
        shape = pick(r, shapes);
        walk = figure(r, 16, 8, 0);
      }

      k.pad(pad, t, c.notes, 4 * b, {
        gain: 0.01,
        attack: 0.6,
        release: 1.2,
        cutoff: 900 + (i % 8) * 220,
      });

      const tones = spread(c, 12, 24);
      for (let s = 0; s < 16; s++) {
        let ix: number;
        if (shape === "up") {
          ix = s % 8;
        } else if (shape === "updown") {
          const p = s % 14;
          ix = p < 8 ? p : 14 - p;
        } else {
          ix = walk[s] ?? 0;
        }
        const m = tones[ix];
        if (m !== undefined) {
          k.arp(arp, at(s / 4), m, s % 4 === 0 ? 0.85 : 0.5 + r() * 0.2, {
            gain: 0.022,
            cutoff: 2200 + (i % 8) * 150,
          });
        }
      }

      const sparks = 2 + Math.floor(r() * 3);
      for (let s = 0; s < sparks; s++) {
        const m = pick(
          r,
          spread(c, 24, 36).filter((n) => n < 100)
        );
        k.bell(spark, at(Math.floor(r() * 16) / 4), m, {
          ratio: 4,
          index: 1.4,
          decay: 0.9,
          gain: 0.016,
          pan: r() * 1.4 - 0.7,
        });
      }

      for (let e = 0; e < 8; e++) {
        k.bass(
          bass,
          at(e / 2),
          c.bass + (e % 2 && chance(r, 0.25) ? 12 : 0),
          0.38 * b,
          e % 2 ? 0.4 : 0.55
        );
      }

      if (i >= 4) {
        for (let q = 0; q < 4; q++) {
          k.kick(beat, at(q), 0.42);
          k.hat(beat, at(q + 0.5), 0.3, true);
        }
        k.brush(beat, at(1), 0.4);
        k.brush(beat, at(3), 0.4);
        for (let s = 0; s < 8; s++) {
          k.shaker(beat, at(s / 2 + 0.25), 0.22);
        }
      }
    },
  };
};

/* ---------- Lunar New Year: zither, fiddle, gongs, pentatonic ---------- */

const lunar: Composer = (k) => {
  const r = k.rnd;
  const bpm = 70;
  const b = 60 / bpm;
  k.setDelay(b);
  const zheng = k.channel({ rev: 0.34, dly: 0.1, pan: -0.2 });
  const erhu = k.channel({ rev: 0.4, dly: 0.08, pan: 0.22 });
  const drone = k.channel({ lowpass: 560, rev: 0.3 });
  const gong = k.channel({ rev: 0.5 });
  const perc = k.channel({ rev: 0.22, gain: 0.8 });
  const cym = k.channel({ rev: 0.5, highpass: 2500 });

  const sc = scale(2, PENTATONIC, 38, 88);
  const roots = [50, 45, 47, 50]; // D, A, B, D: one per four bars
  const mel = scale(2, PENTATONIC, 62, 86);
  let melody = sectionMelody(r, 4, 2, 0.38, mel.length);
  let slow = sectionMelody(r, 4, 1, 0.5, mel.length);
  const roll = figure(r, 8, 5, 0.2);
  let lastErhu: number | undefined;

  return {
    bpm,
    level: 1.1,
    beats: 4,
    bar(i, t) {
      const at = (bt: number) => t + bt * b + jitter(r, 0.012);
      const root = roots[Math.floor(i / 4) % roots.length] as number;
      const ri = sc.indexOf(root);
      if (i % 8 === 0) {
        melody = sectionMelody(r, 4, 2, 0.38, mel.length);
        slow = sectionMelody(r, 4, 1, 0.5, mel.length);
        k.gong(gong, at(0), 98, { gain: 0.04, decay: 7 });
      }
      if (i % 4 === 0) {
        k.pad(drone, t, [root - 12, root - 5], 16 * b, {
          type: "triangle",
          cutoff: 560,
          attack: 2.5,
          release: 3,
          gain: 0.028,
        });
        // A sweep up the strings into the phrase
        for (let s = 0; s < 8; s++) {
          const m = sc[ri + s];
          if (m !== undefined) {
            k.pluck(zheng, at(0) + s * 0.05, m, {
              gain: 0.02 + s * 0.004,
              decay: 1.2,
            });
          }
        }
      }

      k.pluck(zheng, at(0), root - 12, { gain: 0.07, decay: 2.6 });
      if (chance(r, 0.6)) {
        k.pluck(zheng, at(2), root - 5, { gain: 0.05, decay: 2 });
      }
      roll.forEach((off, p) => {
        if (off === null || p === 0) {
          return;
        }
        const m = sc[ri + off];
        if (m !== undefined) {
          k.pluck(zheng, at(p / 2), m, { gain: 0.03, decay: 1.4 });
        }
      });

      const fiddle = Math.floor(i / 8) % 2 === 1;
      if (fiddle) {
        for (const n of slow(i % 8)) {
          const m = mel[n.idx];
          if (m === undefined) {
            continue;
          }
          const from =
            lastErhu !== undefined && Math.abs(lastErhu - m) <= 5
              ? lastErhu
              : m - 2;
          k.bowed(erhu, at(n.at), m, n.len * b * 0.95, { from, gain: 0.04 });
          lastErhu = m;
        }
      } else {
        lastErhu = undefined;
        for (const n of melody(i % 8)) {
          const m = mel[n.idx];
          if (m === undefined) {
            continue;
          }
          const held = n.len >= 1;
          const below = mel.includes(m - 2);
          k.pluck(zheng, at(n.at), m, {
            gain: 0.055,
            decay: held ? 2.2 : 1.5,
            from: held && below && chance(r, 0.4) ? -2 : undefined,
            bend: held && !below && chance(r, 0.25) ? -1 : undefined,
            bendAt: 0.35,
          });
        }
      }

      k.block(perc, at(0), 88, 0.4);
      if (chance(r, 0.6)) {
        k.block(perc, at(2.5), 93, 0.25);
      }
      if (i % 2 === 1) {
        k.bell(cym, at(0), 98, {
          ratio: 2.76,
          index: 0.6,
          decay: 1.4,
          gain: 0.012,
        });
      }
    },
  };
};

/* ---------- Valentine's: warm tremolo electric piano ---------- */

const valentines: Composer = (k) => {
  const r = k.rnd;
  const bpm = 66;
  const b = 60 / bpm;
  k.setDelay(b * 0.75);
  const keys = k.channel({
    trem: { rate: 4.2, depth: 0.22 },
    rev: 0.3,
    dly: 0.08,
    lowpass: 4800,
  });
  const lead = k.channel({
    trem: { rate: 4.2, depth: 0.15 },
    rev: 0.4,
    dly: 0.24,
    pan: 0.25,
  });
  const pad = k.channel({ rev: 0.5, lowpass: 1500 });
  const bass = k.channel({ lowpass: 700 });
  const drums = k.channel({ lowpass: 6000, rev: 0.08, gain: 0.7 });
  const spark = k.channel({ rev: 0.6, highpass: 2500, dly: 0.2 });

  const prog = [
    chord(37, 53, 56, 60, 63), // Dbmaj9
    chord(34, 53, 56, 60, 61), // Bbm9
    chord(39, 54, 58, 61, 65), // Ebm9
    chord(32, 54, 58, 61, 65), // Ab13sus
    chord(42, 53, 58, 61, 68), // Gbmaj9
    chord(41, 51, 56, 60, 63), // Fm7
    chord(39, 54, 58, 61, 65), // Ebm9
    chord(44, 54, 56, 60, 63), // Ab7
  ];
  const sc = scale(1, [0, 2, 4, 7, 9, 11], 68, 87);
  const sw = 0.1;
  let melody = sectionMelody(r, 4, 2, 0.24, sc.length);

  return {
    bpm,
    level: 0.85,
    beats: 4,
    bar(i, t) {
      const c = prog[i % prog.length] as Chord;
      const next = prog[(i + 1) % prog.length] as Chord;
      const at = (bt: number) => t + swing(bt, sw) * b + jitter(r, 0.01);
      if (i % 8 === 0) {
        melody = sectionMelody(r, 4, 2, 0.24, sc.length);
      }

      c.notes.forEach((m, j) => {
        k.ep(keys, at(0) + j * 0.022, m, 3.2 * b, 0.42 + r() * 0.12);
      });
      if (chance(r, 0.5)) {
        c.notes.slice(1).forEach((m, j) => {
          k.ep(keys, at(2.5) + j * 0.02, m, 1.3 * b, 0.32 + r() * 0.1);
        });
      }
      k.pad(pad, t, c.notes, 4 * b, {
        type: "triangle",
        gain: 0.012,
        attack: 1,
        release: 1.6,
        cutoff: 1400,
      });

      k.bass(bass, at(0), c.bass, 2.4 * b, 0.7);
      k.bass(bass, at(3), next.bass + pick(r, [-1, 2, -2]), 0.8 * b, 0.45);

      if (i >= 4) {
        k.kick(drums, at(0), 0.55);
        k.kick(drums, at(2.5), 0.4);
        k.brush(drums, at(1), 0.38, true);
        k.brush(drums, at(3), 0.38, true);
        for (let e = 0; e < 8; e++) {
          if (chance(r, 0.6)) {
            k.hat(drums, at(e / 2), 0.15 + r() * 0.1);
          }
        }
      }

      if (Math.floor(i / 8) % 2 === 1) {
        const set = pcs(c);
        for (const n of melody(i % 8)) {
          const idx = n.at % 1 === 0 ? snap(sc, n.idx, set) : n.idx;
          const m = sc[idx];
          if (m !== undefined) {
            k.ep(lead, at(n.at), m, n.len * b * 0.95, 0.5 + r() * 0.12, {
              gain: 0.075,
            });
          }
        }
      } else if (i % 2 === 1) {
        k.bell(spark, at(pick(r, [1.5, 2, 3])), pick(r, spread(c, 24)), {
          ratio: 4,
          index: 0.8,
          decay: 1.6,
          gain: 0.016,
        });
      }
    },
  };
};

/* ---------- Easter: marimba, a breathy flute, birds outside ---------- */

const easter: Composer = (k) => {
  const r = k.rnd;
  const bpm = 96;
  const b = 60 / bpm;
  k.setDelay(b * 0.75);
  const mar = k.channel({ rev: 0.24, dly: 0.05, pan: -0.15 });
  const low = k.channel({ rev: 0.2, pan: 0.08 });
  const flute = k.channel({ rev: 0.42, dly: 0.14, pan: 0.2 });
  const birds = k.channel({ rev: 0.45, highpass: 1500, dly: 0.1 });
  const pad = k.channel({ rev: 0.5, lowpass: 1700 });
  const shake = k.channel({ gain: 0.7, rev: 0.1 });

  const prog = [
    chord(43, 55, 57, 59, 62), // Gadd9
    chord(36, 52, 55, 60, 62), // Cadd9
    chord(40, 55, 59, 62, 64), // Em7
    chord(38, 55, 57, 62, 64), // D9sus4
    chord(45, 55, 60, 64, 67), // Am7
    chord(41, 53, 57, 60, 67), // Fadd9
    chord(36, 52, 55, 59, 64), // Cmaj7
    chord(38, 54, 57, 62, 66), // D
  ];
  const major = scale(7, MAJOR, 72, 91);
  const mixo = scale(7, [0, 2, 4, 5, 7, 9, 10], 72, 91);
  let melody = sectionMelody(r, 4, 2, 0.34, major.length);
  let fig = figure(r, 8, 8, 0.12);
  let lastFlute: number | undefined;

  return {
    bpm,
    level: 1.4,
    beats: 4,
    bar(i, t) {
      const c = prog[i % prog.length] as Chord;
      const at = (bt: number) => t + bt * b + jitter(r, 0.01);
      if (i % 8 === 0) {
        melody = sectionMelody(r, 4, 2, 0.34, major.length);
        fig = figure(r, 8, 8, 0.12);
      }

      k.pad(pad, t, c.notes, 4 * b, {
        gain: 0.008,
        attack: 0.8,
        release: 1.4,
        cutoff: 1400,
      });

      const tones = spread(c, 12, 24);
      fig.forEach((ix, p) => {
        if (ix === null) {
          return;
        }
        const m = tones[ix];
        if (m !== undefined) {
          k.marimba(mar, at(p / 2), m, p % 2 ? 0.5 + r() * 0.15 : 0.7);
        }
      });
      if (i % 4 === 3) {
        // A little roll into the next bar
        for (let s = 0; s < 4; s++) {
          const m = tones[clamp(4 + s, 0, tones.length - 1)];
          if (m !== undefined) {
            k.marimba(mar, at(3 + s / 4), m, 0.35 + s * 0.08);
          }
        }
      }
      k.marimba(low, at(0), c.bass + 12, 0.75, { gain: 0.1 });
      k.marimba(low, at(2), c.bass + (chance(r, 0.5) ? 19 : 12), 0.55, {
        gain: 0.1,
      });

      if (Math.floor(i / 8) % 2 === 1) {
        const sc = i % 8 === 5 ? mixo : major;
        const set = pcs(c);
        for (const n of melody(i % 8)) {
          const idx = n.at % 1 === 0 ? snap(sc, n.idx, set) : n.idx;
          const m = sc[idx];
          if (m === undefined) {
            continue;
          }
          const from =
            lastFlute !== undefined && Math.abs(lastFlute - m) <= 4
              ? lastFlute
              : undefined;
          k.flute(flute, at(n.at), m, n.len * b * 0.92, { from, gain: 0.045 });
          lastFlute = m;
        }
      } else {
        lastFlute = undefined;
      }

      if (chance(r, i < 4 ? 0.7 : 0.4)) {
        k.bird(birds, at(r() * 3.5));
      }

      if (i >= 2) {
        for (let e = 0; e < 8; e++) {
          k.shaker(shake, at(e / 2), e % 2 ? 0.3 : 0.15);
        }
      }
    },
  };
};

export const PIECES: Record<MusicSeason, Composer> = {
  default: lofi,
  christmas,
  halloween,
  newyear,
  lunarnewyear: lunar,
  valentines,
  easter,
};
