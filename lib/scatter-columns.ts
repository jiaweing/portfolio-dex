/* The columns one side of the hero's frame has room for
   (lib/scatter-frame.ts), and how a place nothing may cover cuts them. A
   keep-out that lies across a column leaves a column above it and one
   below it. One that only lies over a column's edge, such as the wheel
   nav at the edge of the page, may leave more room the other way: a full
   column beside it and a short one above and below it. Whichever holds
   more of the pieces wins. */

import type { Box, FrameOptions, Piece } from "./scatter-frame";

export interface Column {
  x: number;
  w: number;
  top: number;
  bottom: number;
  /** Its pieces from the top down */
  items: number[];
  /** How long each of its runs may get, from the top down */
  want: number[];
  /** The column next to the bio, on a side with more than one */
  inner?: boolean;
  /** The column at the edge of the page, on a side with more than one */
  outer?: boolean;
  /** Cut to lie beside a keep-out: its pieces never stray out of it */
  kept?: boolean;
}

/** One stretch of free table: a column to be */
interface Stretch {
  x: number;
  w: number;
  top: number;
  bottom: number;
  kept?: boolean;
}

export const columnOf = (
  x: number,
  w: number,
  top: number,
  bottom: number,
  run: number,
  random: () => number
): Column => ({
  x,
  w,
  top,
  bottom,
  items: [],
  want: Array.from({ length: 24 }, () =>
    run > 1 ? 2 + Math.floor(random() * (run - 1)) : 1
  ),
});

/** How much a stretch can hold: its height, times the share of the pieces
    (by area) that are narrow enough to lie in it */
function worthOf(stretch: Stretch, pieces: Piece[]) {
  let fits = 0;
  let all = 0;
  for (const piece of pieces) {
    const area = piece.w * piece.h;
    all += area;
    fits += piece.w <= stretch.w ? area : 0;
  }
  const height = Math.max(stretch.bottom - stretch.top, 0);
  return all > 0 ? (height * fits) / all : 0;
}

/** How much a column can hold, to share the pieces between the sides by */
export const roomOf = (column: Column, pieces: Piece[]) =>
  worthOf(column, pieces);

/** What a keep-out leaves of a stretch */
function carve(stretch: Stretch, box: Box, options: FrameOptions) {
  const { gapY = 28, stray = 12, pieces } = options;
  const right = stretch.x + stretch.w;
  const boxRight = box.x + box.w;
  const clear =
    box.x >= right ||
    boxRight <= stretch.x ||
    box.y >= stretch.bottom ||
    box.y + box.h <= stretch.top;
  if (clear) {
    return [stretch];
  }
  // Cut across: what is left above the keep-out and below it
  const across = (part: Stretch): Stretch[] => [
    { ...part, bottom: Math.min(part.bottom, box.y - gapY) },
    { ...part, top: Math.max(part.top, box.y + box.h + gapY) },
  ];
  const whole = across(stretch);
  // Cut beside: the keep-out covers one edge of the stretch only, so the
  // rest stays a full column and the covered edge is cut across
  let beside: Stretch[] = [];
  if (box.x <= stretch.x && boxRight < right) {
    const x = boxRight + stray;
    beside = [
      { ...stretch, x, w: right - x, kept: true },
      ...across({ ...stretch, w: boxRight - stretch.x, kept: true }),
    ];
  } else if (boxRight >= right && box.x > stretch.x) {
    const w = box.x - stray - stretch.x;
    beside = [
      { ...stretch, w, kept: true },
      ...across({ ...stretch, x: box.x, w: right - box.x, kept: true }),
    ];
  }
  const worth = (parts: Stretch[]) =>
    parts.reduce((sum, part) => sum + worthOf(part, pieces), 0);
  const best = worth(beside) > worth(whole) ? beside : whole;
  return best.filter((part) => part.w > 0 && part.bottom > part.top);
}

/** How many columns fit across a side for pieces this wide, and how wide
    each one is */
export function columnsAcross(across: number, widest: number, gapX: number) {
  const count = Math.floor((across + gapX) / (widest + gapX));
  // Too narrow for the widest thing: one column for whatever fits in it
  const n = Math.max(count, across > 0 ? 1 : 0);
  return { n, w: n > 0 ? (across - (n - 1) * gapX) / n : 0 };
}

/** The columns a side has room for, cut where a keep-out lies. `side` is
    0 for the room left of the bio and 1 for the room right of it. */
export function columnsOf(
  box: Box,
  side: number,
  widest: number,
  options: FrameOptions,
  random: () => number
) {
  const { keepOut = [], gapX = 40, run = 1 } = options;
  const { n, w } = columnsAcross(box.w, widest, gapX);
  const columns: Column[] = [];
  for (let i = 0; i < n; i++) {
    let stretches: Stretch[] = [
      { x: box.x + i * (w + gapX), w, top: box.y, bottom: box.y + box.h },
    ];
    for (const keep of keepOut) {
      stretches = stretches.flatMap((part) => carve(part, keep, options));
    }
    for (const part of stretches) {
      columns.push({
        ...columnOf(part.x, part.w, part.top, part.bottom, run, random),
        inner: n > 1 && i === (side === 0 ? n - 1 : 0),
        outer: n > 1 && i === (side === 0 ? 0 : n - 1),
        kept: part.kept,
      });
    }
  }
  return columns;
}
