/* Frames the bio with the things around it, the way a hand lays prints on
   a table around a letter: the same weight on both sides, each side in a
   few loose columns that never line up, the room between things spread
   evenly from the top of the hero to its foot, and the same layout every
   time for the same screen. What does not fit beside the bio lies in a
   band under it, centred on the page. Used by the home page's ventures and
   books. */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Piece {
  w: number;
  h: number;
  /** Lower goes beside the bio first; the rest may end up in the band */
  rank: number;
}

export interface FrameOptions {
  /** The room left of the bio and the room right of it, the same size */
  sides: [Box, Box];
  /** The page's own width to centre the band under the bio in */
  page: { x: number; w: number };
  /** Where the band starts, if anything is left over */
  bandTop: number;
  pieces: Piece[];
  /** Places nothing may cover, such as the corner notes */
  keepOut?: Box[];
  /** Least room between two things, across and down */
  gapX?: number;
  gapY?: number;
  /** How far a thing may stray out of its column */
  stray?: number;
  /** Picks the layout; the same seed gives the same layout */
  seed?: number;
  /** How much emptier the column next to the bio is kept than the rest,
      from 0 (as full as the others) to 1. Its pieces also keep to the
      side away from the bio, so the bio has room to breathe. */
  airy?: number;
}

export interface FrameResult {
  /** The top left corner of each piece, in the order given */
  spots: { x: number; y: number }[];
  /** How tall the band under the bio is, 0 when everything fits beside it */
  band: number;
}

/** The same run of numbers from 0 to 1 for the same seed (Park and
    Miller's generator) */
export function seeded(seed: number) {
  const M = 2_147_483_647;
  let s = Math.abs(Math.floor(seed)) % M || 1;
  // A few turns first, so near seeds do not start out alike
  for (let i = 0; i < 4; i++) {
    s = (s * 48_271) % M;
  }
  return () => {
    s = (s * 48_271) % M;
    return (s - 1) / (M - 1);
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

function shuffled<T>(list: T[], random: () => number) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface Column {
  x: number;
  w: number;
  top: number;
  bottom: number;
  items: number[];
  used: number;
}

/** The columns a side has room for, cut short where a keep-out lies */
function columnsOf(
  side: Box,
  widest: number,
  gapX: number,
  gapY: number,
  keepOut: Box[]
) {
  const count = Math.floor((side.w + gapX) / (widest + gapX));
  // Too narrow for the widest thing: one column for whatever fits in it
  const n = Math.max(count, side.w > 0 ? 1 : 0);
  const w = n > 0 ? (side.w - (n - 1) * gapX) / n : 0;
  const columns: Column[] = [];
  for (let i = 0; i < n; i++) {
    const x = side.x + i * (w + gapX);
    let top = side.y;
    let bottom = side.y + side.h;
    for (const box of keepOut) {
      if (box.x >= x + w || box.x + box.w <= x) {
        continue;
      }
      if (box.y + box.h / 2 > (top + bottom) / 2) {
        bottom = Math.min(bottom, box.y - gapY);
      } else {
        top = Math.max(top, box.y + box.h + gapY);
      }
    }
    columns.push({ x, w, top, bottom, items: [], used: 0 });
  }
  return columns;
}

/** Room a column needs with one more thing of this height in it */
const neededWith = (column: Column, h: number, gapY: number) =>
  column.used + h + column.items.length * gapY;

/** How full a column is, from 0 to 1 */
const fullness = (column: Column, gapY: number) =>
  neededWith(column, 0, gapY) / Math.max(column.bottom - column.top, 1);

/** The emptiest column the piece still fits in, or null. The column next
    to the bio counts as fuller than it is by `airy`, so it fills last. */
function roomiest(
  columns: Column[],
  piece: Piece,
  gapY: number,
  inner: Column | null,
  airy: number
) {
  const score = (column: Column) =>
    fullness(column, gapY) + (column === inner ? airy : 0);
  let best: Column | null = null;
  for (const column of columns) {
    const fits =
      piece.w <= column.w &&
      neededWith(column, piece.h, gapY) <= column.bottom - column.top;
    if (fits && (!best || score(column) < score(best))) {
      best = column;
    }
  }
  return best;
}

/** Puts each piece of a column at its spot: the room left over is spread
    between them unevenly, so no two columns line up. `away` keeps the
    pieces to the column's left side (-1) or right side (1) instead of
    loose across it (0). */
function settle(
  column: Column,
  pieces: Piece[],
  spots: { x: number; y: number }[],
  random: () => number,
  stray: number,
  gapY: number,
  fill: boolean,
  away = 0
) {
  const order = shuffled(column.items, random);
  const k = order.length;
  const height = column.bottom - column.top;
  const spare = fill ? Math.max(height - column.used - (k - 1) * gapY, 0) : 0;
  // Each gap's share of the spare room; the two ends get half as much
  const shares = Array.from({ length: k + 1 }, (_, i) => {
    const weight = 0.55 + random() * 0.9;
    return i === 0 || i === k ? weight / 2 : weight;
  });
  const total = shares.reduce((sum, share) => sum + share, 0) || 1;
  let y = column.top + (spare * shares[0]) / total;
  for (const [i, index] of order.entries()) {
    const piece = pieces[index];
    const room = (column.w - piece.w) / 2;
    const reach = away === 0 ? Math.max(room, 0) + stray : stray;
    spots[index] = {
      x:
        column.x + room + away * Math.max(room, 0) + (random() * 2 - 1) * reach,
      y,
    };
    y += piece.h + gapY + (spare * shares[i + 1]) / total;
  }
}

/** Splits the pieces between the two sides so both weigh about the same */
function splitSides(pieces: Piece[]) {
  const order = pieces
    .map((piece, index) => ({ index, piece }))
    .sort((a, b) => a.piece.rank - b.piece.rank || a.index - b.index);
  const sides: number[][] = [[], []];
  const weight = [0, 0];
  for (const { index, piece } of order) {
    // The lighter side, or the one with fewer things when they weigh the same
    let side = weight[0] < weight[1] ? 0 : 1;
    if (weight[0] === weight[1]) {
      side = sides[0].length <= sides[1].length ? 0 : 1;
    }
    sides[side].push(index);
    weight[side] += piece.w * piece.h;
  }
  return sides;
}

/** Lays the band's pieces in columns centred under the bio */
function layBand(
  left: number[],
  options: FrameOptions,
  spots: { x: number; y: number }[],
  random: () => number
) {
  const { pieces, page, bandTop, gapX = 40, gapY = 28, stray = 12 } = options;
  if (left.length === 0) {
    return 0;
  }
  const widest = Math.max(...left.map((index) => pieces[index].w));
  const fits = Math.max(Math.floor((page.w + gapX) / (widest + gapX)), 1);
  const n = Math.min(fits, left.length);
  const w = Math.min(widest + gapX, (page.w + gapX) / n) - gapX;
  const across = n * w + (n - 1) * gapX;
  const start = page.x + (page.w - across) / 2;
  const columns: Column[] = Array.from({ length: n }, (_, i) => ({
    x: start + i * (w + gapX),
    w,
    top: bandTop,
    bottom: bandTop,
    items: [],
    used: 0,
  }));
  for (const index of left) {
    const lowest = columns.reduce((best, column) =>
      neededWith(column, 0, gapY) < neededWith(best, 0, gapY) ? column : best
    );
    lowest.items.push(index);
    lowest.used += pieces[index].h;
  }
  let band = 0;
  for (const column of columns) {
    // A little room of its own above each column, so their tops never line up
    column.top = bandTop + random() * gapY * 1.5;
    column.bottom = column.top + column.used;
    settle(column, pieces, spots, random, stray, gapY, false);
    band = Math.max(
      band,
      column.top - bandTop + column.used + (column.items.length - 1) * gapY
    );
  }
  return band;
}

/** The column next to the bio: the left side's last, the right side's
    first. None when the side has only one column. */
function innerOf(columns: Column[], side: number) {
  if (columns.length < 2) {
    return null;
  }
  return columns[side === 0 ? columns.length - 1 : 0];
}

/**
 * Lays every piece out around the bio. The pieces are shared between the
 * two sides by weight, the books first, then the prints, then the icons.
 * Each side has as many columns as fit; each piece goes to the column with
 * the most room still free, as long as it fits from the top of the hero to
 * its foot. The rest go to the band under the bio.
 */
export function frameScatter(options: FrameOptions): FrameResult {
  const {
    sides,
    pieces,
    keepOut = [],
    gapX = 40,
    gapY = 28,
    stray = 12,
    seed = 7,
    airy = 0,
  } = options;
  const random = seeded(seed);
  const spots = new Array<{ x: number; y: number }>(pieces.length);
  const widest = Math.max(0, ...pieces.map((piece) => piece.w));
  const leftOver: number[] = [];

  for (const [s, indexes] of splitSides(pieces).entries()) {
    const columns = columnsOf(sides[s], widest, gapX, gapY, keepOut);
    const inner = innerOf(columns, s);
    for (const index of indexes) {
      const piece = pieces[index];
      const best = roomiest(columns, piece, gapY, inner, airy);
      if (best) {
        best.items.push(index);
        best.used += piece.h;
      } else {
        leftOver.push(index);
      }
    }
    // Away from the bio: to the left on the left side, the right on the right
    const outward = s === 0 ? -1 : 1;
    for (const column of columns) {
      const away = column === inner && airy > 0 ? outward : 0;
      settle(column, pieces, spots, random, stray, gapY, true, away);
    }
  }

  leftOver.sort((a, b) => a - b);
  return { spots, band: layBand(leftOver, options, spots, random) };
}
