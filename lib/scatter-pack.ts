/* Lays things out loose across a field, the way a hand drops prints on a
   table: no rows, no columns, nothing touching, and the same layout every
   time for the same field. Used by the home page's ventures and books. */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Size {
  w: number;
  h: number;
}

export interface PackOptions {
  /** Where things may go. It may grow downwards when they do not fit. */
  field: Box;
  /** Places nothing may cover, such as the bio or the page wheel */
  keepOut?: Box[];
  sizes: Size[];
  /** The least room between two things */
  gap?: number;
  /** Picks the scatter; the same seed gives the same layout */
  seed?: number;
  /** Spots tried for each thing */
  tries?: number;
}

export interface PackResult {
  /** The top left corner of each thing, in the order of `sizes` */
  spots: { x: number; y: number }[];
  /** How tall the field had to be */
  height: number;
  /** Things that could only go partly over another */
  overlaps: number;
}

// Each round that fails makes the field this much taller, this many times
const GROW = 0.14;
const ROUNDS = 16;
// Scatters tried at one height before the field grows
const SEEDS = 4;

/** The same run of numbers from 0 to 1 for the same seed */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d_2b_79_f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** How far apart two boxes are, 0 when they touch or cross */
export function gapBetween(a: Box, b: Box) {
  const dx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w), 0);
  const dy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h), 0);
  return Math.hypot(dx, dy);
}

/** How much of two boxes lies over each other, as an area */
export function overlapArea(a: Box, b: Box) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

const grown = (box: Box, by: number): Box => ({
  x: box.x - by,
  y: box.y - by,
  w: box.w + by * 2,
  h: box.h + by * 2,
});

function round(
  options: PackOptions,
  height: number,
  order: number[],
  allowOverlap: boolean
) {
  const { field, sizes, keepOut = [], gap = 20, seed = 7, tries = 90 } =
    options;
  const random = seeded(seed);
  const placed: Box[] = [];
  const spots = new Array<{ x: number; y: number }>(sizes.length);
  let overlaps = 0;

  for (const index of order) {
    const { w, h } = sizes[index];
    const roomX = Math.max(field.w - w, 0);
    const roomY = Math.max(height - h, 0);
    // Far enough from everything already down: past this, any spot will do,
    // so things do not all run off to the corners
    const enough = Math.max(w, h) * 0.9;
    let best: Box | null = null;
    let bestScore = Number.NEGATIVE_INFINITY;

    for (let attempt = 0; attempt < tries; attempt++) {
      const box = {
        x: field.x + random() * roomX,
        y: field.y + random() * roomY,
        w,
        h,
      };
      const ring = grown(box, gap);
      let covered = 0;
      for (const other of keepOut) {
        covered += overlapArea(ring, other) * 4;
      }
      for (const other of placed) {
        covered += overlapArea(ring, other);
      }
      if (covered > 0 && !allowOverlap) {
        continue;
      }
      let nearest = enough;
      for (const other of placed) {
        nearest = Math.min(nearest, gapBetween(box, other));
      }
      const score = covered > 0 ? -covered : nearest;
      if (score > bestScore) {
        best = box;
        bestScore = score;
      }
      if (covered === 0 && nearest >= enough) {
        break;
      }
    }

    if (!best) {
      return null;
    }
    if (bestScore < 0) {
      overlaps++;
    }
    placed.push(best);
    spots[index] = { x: best.x, y: best.y };
  }
  return { spots, overlaps };
}

/**
 * A loose layout for every size given. The biggest things go down first,
 * each at the best of a number of random spots: one clear of the keep-out
 * boxes and of everything already down, by at least `gap`. When the field
 * is too small for that it grows downwards a step at a time. If it still
 * cannot hold them all, the last try lets things go over each other as
 * little as it can.
 */
export function packScatter(options: PackOptions): PackResult {
  const order = options.sizes
    .map((size, index) => ({ index, area: size.w * size.h }))
    .sort((a, b) => b.area - a.area || a.index - b.index)
    .map(({ index }) => index);

  const seed = options.seed ?? 7;
  let height = options.field.h;
  for (let step = 0; step < ROUNDS; step++) {
    // A few different scatters at this height before it grows
    for (let other = 0; other < SEEDS; other++) {
      const done = round(
        { ...options, seed: seed + other * 101 },
        height,
        order,
        false
      );
      if (done) {
        return { spots: done.spots, height, overlaps: 0 };
      }
    }
    height *= 1 + GROW;
  }
  const last = round(options, height, order, true);
  return {
    spots: last?.spots ?? [],
    height,
    overlaps: last?.overlaps ?? options.sizes.length,
  };
}
