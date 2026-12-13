/* Frames the bio with the things around it, the way a hand lays prints on
   a table around a letter: the same weight on both sides, each side in a
   few loose columns that never line up. In a column the pieces lie in
   small runs: two or three that lie over each other's edge and step left
   and right, then a stretch of bare table before the next run, so the eye
   meets a few groups and not a wall. The same layout every time for the
   same screen. What does not fit beside the bio lies in a band under it,
   centred on the page. Used by the home page's ventures, books and
   photos. */

import { type Column, columnOf, columnsOf, roomOf } from "./scatter-columns";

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
  /** How much of its top the piece above it in a run may lie over, as a
      share of its height. Without it the piece is never covered. */
  under?: number;
  /** Lies on its own: never over another piece, and none over it */
  apart?: boolean;
}

export interface FrameOptions {
  /** The room left of the bio and the room right of it */
  sides: [Box, Box];
  /** The page's own width to centre the band under the bio in */
  page: { x: number; w: number };
  /** Where the band starts, if anything is left over */
  bandTop: number;
  pieces: Piece[];
  /** Places nothing may cover, such as the wheel nav and the corner notes.
      A column is cut where one lies (lib/scatter-columns.ts). */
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
  /** Most pieces that lie over each other in one run. 1 keeps every piece
      clear of the rest. */
  run?: number;
  /** How much wider than the widest piece a column is at least, as a share
      of that piece: the room a run's pieces step left and right in */
  loose?: number;
  /** How much of each column beside the bio stays bare, from 0 to 1 */
  air?: number;
  /** The column at the edge of the page keeps its pieces to its outer
      side, so the frame reaches the edges of the screen */
  hug?: boolean;
}

export interface FrameResult {
  /** The top left corner of each piece, in the order given */
  spots: { x: number; y: number }[];
  /** Which lies over which where two cross: the higher is on top */
  layers: number[];
  /** How many pieces lie beside the bio; the rest are in the band */
  beside: number;
  /** How tall the band under the bio is, 0 when everything fits beside it */
  band: number;
}

// How far a run's piece steps to one side, as a share of its width
const STEP = 0.32;
// Most of the piece above that a piece may lie under
const MOST_LAP = 0.5;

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

/** What a layout is made with, the same for every column */
interface Table {
  pieces: Piece[];
  /** Each piece's place among the others of its column */
  keys: number[];
  gapY: number;
  stray: number;
  random: () => number;
  spots: { x: number; y: number }[];
  layers: number[];
}

/** How far a piece lies under the one above it in its run */
const lapOf = (above: Piece, piece: Piece) =>
  Math.min((piece.under ?? 0) * piece.h, above.h * MOST_LAP);

/** The runs a column's pieces fall into from the top down, and the room
    they take. A piece joins the run above it while that run may still
    grow and the piece may be lain over. */
function stack(items: number[], want: number[], table: Table) {
  const { pieces, gapY } = table;
  const runs: number[][] = [];
  let height = 0;
  for (const index of items) {
    const piece = pieces[index];
    const current = runs.at(-1);
    const above = current ? pieces[current.at(-1) as number] : null;
    const joins =
      current &&
      above &&
      current.length < (want[runs.length - 1] ?? 1) &&
      (piece.under ?? 0) > 0 &&
      !(piece.apart || above.apart);
    if (joins) {
      height += piece.h - lapOf(above, piece);
      current.push(index);
    } else {
      height += (runs.length > 0 ? gapY : 0) + piece.h;
      runs.push([index]);
    }
  }
  return { runs, height };
}

/** A column's pieces with one more, each in its own place from the top */
const withOne = (column: Column, index: number, table: Table) =>
  [...column.items, index].sort((a, b) => table.keys[a] - table.keys[b]);

/** How full a column is, from 0 to 1 */
const fullness = (column: Column, table: Table) =>
  stack(column.items, column.want, table).height /
  Math.max(column.bottom - column.top, 1);

/** The emptiest column the piece still fits in, or null. The column next
    to the bio counts as fuller than it is by `airy`, so it fills last;
    `air` of every column stays bare. */
function roomiest(
  columns: Column[],
  index: number,
  table: Table,
  options: FrameOptions
) {
  const { airy = 0, air = 0 } = options;
  const piece = table.pieces[index];
  const score = (column: Column) =>
    fullness(column, table) + (column.inner ? airy : 0);
  let best: Column | null = null;
  for (const column of columns) {
    const fits =
      piece.w <= column.w &&
      stack(withOne(column, index, table), column.want, table).height <=
        (column.bottom - column.top) * (1 - air);
    if (fits && (!best || score(column) < score(best))) {
      best = column;
    }
  }
  return best;
}

/** How a run lies across its column: the side it floats to, from -1 to 1,
    the side its next piece steps to (0 for a piece on its own), and the
    side the column keeps to, if any */
interface Way {
  drift: number;
  step: number;
  away: number;
}

/** Where a piece lies across its column. It strays a little out of the
    column either way. In a column that keeps to one side it only strays
    the safe way: away from the bio next to the bio, and in from the edge
    of the page at the edge. */
function acrossOf(column: Column, piece: Piece, table: Table, way: Way) {
  const { random } = table;
  const room = Math.max(column.w - piece.w, 0) / 2;
  const reach = way.step === 0 ? 0 : Math.min(room, piece.w * STEP);
  const stepped = way.step * reach * (0.7 + random() * 0.3);
  const stray = column.kept ? 0 : table.stray;
  let strayed = (random() * 2 - 1) * stray;
  if (way.away !== 0) {
    strayed = Math.abs(strayed) * (column.outer ? -way.away : way.away);
  }
  return (
    column.x +
    (column.w - piece.w) / 2 +
    way.drift * (room - reach) +
    stepped +
    strayed
  );
}

/** Puts each piece of a column at its spot. The room left over is spread
    between the runs unevenly, so no two columns line up. A run floats to
    one side of its column and its pieces step left and right from there,
    the upper one lying over the lower one's top. `away` keeps the runs to
    the column's left side (-1) or right side (1) instead of loose across
    it (0). */
function settle(column: Column, table: Table, fill: boolean, away = 0) {
  const { pieces, gapY, random, spots, layers } = table;
  const { runs, height } = stack(column.items, column.want, table);
  const k = runs.length;
  const spare = fill ? Math.max(column.bottom - column.top - height, 0) : 0;
  // Each gap's share of the spare room; the two ends get half as much
  const shares = Array.from({ length: k + 1 }, (_, i) => {
    const weight = 0.55 + random() * 0.9;
    return i === 0 || i === k ? weight / 2 : weight;
  });
  const total = shares.reduce((sum, share) => sum + share, 0) || 1;
  let y = column.top + (spare * shares[0]) / total;
  for (const [r, run] of runs.entries()) {
    const drift =
      away === 0 ? random() * 2 - 1 : away * (0.35 + random() * 0.65);
    let step = random() < 0.5 ? -1 : 1;
    let above: Piece | null = null;
    for (const [j, index] of run.entries()) {
      const piece = pieces[index];
      y -= above ? lapOf(above, piece) : 0;
      const way = { drift, step: run.length > 1 ? step : 0, away };
      spots[index] = { x: acrossOf(column, piece, table, way), y };
      layers[index] = run.length - j;
      y += piece.h;
      step = -step;
      above = piece;
    }
    y += gapY + (spare * shares[r + 1]) / total;
  }
}

/** Splits the pieces between the two sides so both are about as full:
    the same weight on both when they have the same room */
function splitSides(pieces: Piece[], room: number[]) {
  const order = pieces
    .map((piece, index) => ({ index, piece }))
    .sort((a, b) => a.piece.rank - b.piece.rank || a.index - b.index);
  const sides: number[][] = [[], []];
  const weight = [0, 0];
  for (const { index, piece } of order) {
    // The emptier side, or the one with fewer things when they are as full
    const full = [weight[0] * room[1], weight[1] * room[0]];
    let side = full[0] < full[1] ? 0 : 1;
    if (full[0] === full[1]) {
      side = sides[0].length <= sides[1].length ? 0 : 1;
    }
    sides[side].push(index);
    weight[side] += piece.w * piece.h;
  }
  return sides;
}

/** Lays the band's pieces in columns centred under the bio, a run or two
    to a column */
function layBand(left: number[], options: FrameOptions, table: Table) {
  const { page, bandTop, gapX = 40, run = 1, loose = 0 } = options;
  const { pieces, gapY, random } = table;
  if (left.length === 0) {
    return 0;
  }
  const widest =
    Math.max(...left.map((index) => pieces[index].w)) * (1 + loose);
  const fits = Math.max(Math.floor((page.w + gapX) / (widest + gapX)), 1);
  const wanted = run > 1 ? Math.round(left.length / (run - 0.5)) : left.length;
  const n = Math.min(fits, Math.max(wanted, 1));
  const w = Math.min(widest + gapX, (page.w + gapX) / n) - gapX;
  const across = n * w + (n - 1) * gapX;
  const start = page.x + (page.w - across) / 2;
  const columns = Array.from({ length: n }, (_, i) =>
    columnOf(start + i * (w + gapX), w, bandTop, bandTop, run, random)
  );
  const heightOf = (column: Column) =>
    stack(column.items, column.want, table).height;
  for (const index of left) {
    const lowest = columns.reduce((best, column) =>
      heightOf(column) < heightOf(best) ? column : best
    );
    lowest.items = withOne(lowest, index, table);
  }
  let band = 0;
  for (const column of columns) {
    // A little room of its own above each column, so their tops never line up
    column.top = bandTop + random() * gapY * 1.5;
    const height = heightOf(column);
    column.bottom = column.top + height;
    settle(column, table, false);
    band = Math.max(band, column.top - bandTop + height);
  }
  return band;
}

/** Which way a column's runs keep: away from the bio in the column next
    to it, and out to the edge of the page in the column at the edge */
function awayOf(column: Column, side: number, options: FrameOptions) {
  const { airy = 0, hug = false } = options;
  const keeps = (column.inner && airy > 0) || (column.outer && hug);
  // To the left on the left side, to the right on the right
  const outward = side === 0 ? -1 : 1;
  return keeps ? outward : 0;
}

/**
 * Lays every piece out around the bio. The pieces are shared between the
 * two sides by how much room each has, in the order of their rank. Each
 * side has as many columns as fit; each piece goes to the column with the
 * most room still free, as long as it fits from the top of the hero to its
 * foot. One that fits nowhere on its side tries the other side. The rest
 * go to the band under the bio.
 */
export function frameScatter(options: FrameOptions): FrameResult {
  const { sides, pieces, gapY = 28, stray = 12, seed = 7, loose = 0 } = options;
  const random = seeded(seed);
  const table: Table = {
    pieces,
    keys: pieces.map(() => random()),
    gapY,
    stray,
    random,
    spots: new Array<{ x: number; y: number }>(pieces.length),
    layers: new Array<number>(pieces.length).fill(1),
  };
  const widest = Math.max(0, ...pieces.map((piece) => piece.w)) * (1 + loose);
  const columns = sides.map((side, s) =>
    columnsOf(side, s, widest, options, random)
  );
  const room = columns.map((list) =>
    list.reduce((sum, column) => sum + roomOf(column, pieces), 0)
  );
  const put = (index: number, s: number) => {
    const best = roomiest(columns[s], index, table, options);
    if (best) {
      best.items = withOne(best, index, table);
    }
    return Boolean(best);
  };

  const elsewhere: [number, number][] = [];
  for (const [s, indexes] of splitSides(pieces, room).entries()) {
    for (const index of indexes) {
      if (!put(index, s)) {
        elsewhere.push([index, 1 - s]);
      }
    }
  }
  const leftOver = elsewhere
    .filter(([index, s]) => !put(index, s))
    .map(([index]) => index);
  for (const [s, list] of columns.entries()) {
    for (const column of list) {
      settle(column, table, true, awayOf(column, s, options));
    }
  }

  leftOver.sort((a, b) => a - b);
  return {
    spots: table.spots,
    layers: table.layers,
    beside: pieces.length - leftOver.length,
    band: layBand(leftOver, options, table),
  };
}
