/* The small amount of music theory the room's songs need: a seeded random
   source, notes as MIDI numbers, scales, and a helper that turns a short
   rhythmic idea (a motif) into notes that sit on the chord underneath. */

export type Rng = () => number;

const SPAN = 4_294_967_296;

/** A plain linear congruential generator: tiny, and plenty for picking notes.
    Products stay under 2^53, so the arithmetic is exact. */
export function makeRng(seed: number): Rng {
  let a = Math.abs(Math.floor(seed)) % SPAN;
  return () => {
    a = (a * 1_664_525 + 1_013_904_223) % SPAN;
    return a / SPAN;
  };
}

export function hashString(text: string) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) {
    h = (h * 33 + text.charCodeAt(i)) % SPAN;
  }
  return h;
}

export const pick = <T>(rng: Rng, list: readonly T[]): T =>
  list[Math.floor(rng() * list.length) % list.length] as T;

export const chance = (rng: Rng, p: number) => rng() < p;

export const range = (rng: Rng, lo: number, hi: number) =>
  lo + (hi - lo) * rng();

export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  majorPenta: [0, 2, 4, 7, 9],
  lydian: [0, 2, 4, 6, 7, 9, 11],
} as const;

/** The note `degree` steps up (or down) the scale from the key's root */
export function degree(root: number, scale: readonly number[], deg: number) {
  const n = scale.length;
  const oct = Math.floor(deg / n);
  const idx = ((deg % n) + n) % n;
  return root + oct * 12 + (scale[idx] ?? 0);
}

/** Nearest note to `midi` whose pitch class is in `pcs` */
export function snap(midi: number, pcs: readonly number[]) {
  let best = midi;
  let dist = 99;
  for (let d = -6; d <= 6; d++) {
    const pc = (((midi + d) % 12) + 12) % 12;
    if (pcs.includes(pc) && Math.abs(d) < dist) {
      dist = Math.abs(d);
      best = midi + d;
    }
  }
  return best;
}

export const pcsOf = (notes: readonly number[]) =>
  notes.map((n) => ((n % 12) + 12) % 12);

/** A chord written as semitones above the key root, plus a bass offset */
export interface Chord {
  /** Upper voicing, semitones above the key root */
  tones: readonly number[];
  /** Bass note, semitones above the key root (0 to 11) */
  bass: number;
}

export const ch = (bass: number, ...tones: number[]): Chord => ({
  bass,
  tones,
});

/** One note of a motif: when (in 16th steps), how long, and scale degree */
export interface MotifNote {
  step: number;
  len: number;
  deg: number;
}

export type Motif = MotifNote[];

/** The next degree: mostly a step, sometimes a skip, now and then a leap */
function move(rng: Rng, deg: number, span: number) {
  const r = rng();
  const up = chance(rng, 0.5);
  let next = deg;
  if (r < 0.55) {
    next += up ? 1 : -1;
  } else if (r < 0.75) {
    next += up ? 2 : -2;
  } else if (r < 0.85) {
    next += up ? 4 : -3;
  }
  return Math.max(-2, Math.min(span, next));
}

/** Each note rings until the next one, within reason */
function ringOn(notes: Motif, total: number, grid: number) {
  notes.forEach((note, i) => {
    const gap = (notes[i + 1]?.step ?? total) - note.step;
    note.len = Math.min(gap, grid * 3);
  });
  return notes;
}

/** A short tune idea over `bars` bars: mostly steps, the odd leap, rests */
export function makeMotif(
  rng: Rng,
  {
    bars = 2,
    stepsPerBar = 16,
    density = 0.5,
    span = 5,
    grid = 2,
  }: {
    bars?: number;
    stepsPerBar?: number;
    /** 0 to 1: how many of the grid slots get a note */
    density?: number;
    /** Highest degree above the start */
    span?: number;
    /** Smallest gap between notes, in 16ths */
    grid?: number;
  } = {}
): Motif {
  const out: Motif = [];
  const total = bars * stepsPerBar;
  let deg = Math.floor(range(rng, 0, 3));
  for (let step = 0; step < total; step += grid) {
    const strong = step % (stepsPerBar / 2) === 0;
    if (chance(rng, strong ? density + 0.25 : density * 0.8)) {
      deg = move(rng, deg, span);
      out.push({ step, len: grid, deg });
    }
  }
  return ringOn(out, total, grid);
}

/** The same idea, a little changed: some notes moved, one dropped */
export function vary(rng: Rng, motif: Motif, amount = 0.3): Motif {
  return motif
    .filter(() => !chance(rng, amount * 0.25))
    .map((n) =>
      chance(rng, amount)
        ? { ...n, deg: n.deg + (chance(rng, 0.5) ? 1 : -1) }
        : { ...n }
    );
}
