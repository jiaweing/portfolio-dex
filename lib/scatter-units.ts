/* What the hero's frame is laid with (lib/scatter-frame.ts): a print, a
   book or a photo on its own, and the app icons in huddles of up to four,
   so seven small icons read as two things and not seven. A huddle goes
   down as one piece and its icons keep their places inside it. */

import type { Piece } from "./scatter-frame";

export interface Size {
  w: number;
  h: number;
}

export interface Unit {
  piece: Piece;
  /** What it is made of: each one's place in the list, and its spot
      inside the unit */
  parts: { index: number; x: number; y: number }[];
}

// How much of its top a piece lets the one above it in a run lie over
const UNDER: Record<string, number> = { card: 0.3, photo: 0.26 };
// Most icons in one huddle
const HUDDLE = 4;
// Room between two icons of a huddle, across and down
const BETWEEN = 12;
// A huddle's rows step this far left and right, so it is no grid
const NUDGE = 7;

/** Shares the icons between as few huddles as hold them, two at least
    once there are four, so both sides of the bio get one. The wide names
    are dealt round first, so no huddle gets them all. */
function huddlesOf(icons: number[], sizes: Size[]) {
  const count =
    icons.length < HUDDLE ? 1 : Math.max(2, Math.ceil(icons.length / HUDDLE));
  const groups: number[][] = Array.from({ length: count }, () => []);
  const byWidth = [...icons].sort((a, b) => sizes[b].w - sizes[a].w);
  for (const [place, index] of byWidth.entries()) {
    groups[place % count].push(index);
  }
  return groups;
}

/** Lays one huddle's icons two to a row, a wide name beside a narrow one */
function huddle(members: number[], sizes: Size[]) {
  const byWidth = [...members].sort((a, b) => sizes[b].w - sizes[a].w);
  const rows: number[][] = [];
  while (byWidth.length > 0) {
    const row = [byWidth.shift(), byWidth.pop()].filter(
      (index): index is number => index !== undefined
    );
    rows.push(rows.length % 2 === 0 ? row : row.reverse());
  }
  const across = (row: number[]) =>
    row.reduce((sum, index) => sum + sizes[index].w, 0) +
    (row.length - 1) * BETWEEN;
  const w = Math.max(...rows.map(across)) + NUDGE * 2;
  const parts: Unit["parts"] = [];
  let y = 0;
  for (const [r, row] of rows.entries()) {
    let x = (w - across(row)) / 2 + (r % 2 === 0 ? -NUDGE : NUDGE);
    for (const index of row) {
      parts.push({ index, x, y });
      x += sizes[index].w + BETWEEN;
    }
    y += Math.max(...row.map((index) => sizes[index].h)) + BETWEEN;
  }
  return { w, h: y - BETWEEN, parts };
}

/**
 * The units to lay around the bio, from each piece's kind and size. The
 * books go down first; the rest take turns by kind, so what lies beside
 * the bio is a mix when some of it has to go to the band under it. Where
 * a side is too narrow for a huddle, every icon lies on its own.
 */
export function unitsOf(kinds: string[], sizes: Size[], sideW: number) {
  const total: Record<string, number> = {};
  for (const kind of kinds) {
    total[kind] = (total[kind] ?? 0) + 1;
  }
  const seen: Record<string, number> = {};
  const units: Unit[] = [];
  const icons: number[] = [];
  for (const [index, kind] of kinds.entries()) {
    if (kind === "icon") {
      icons.push(index);
      continue;
    }
    seen[kind] = (seen[kind] ?? 0) + 1;
    units.push({
      piece: {
        ...sizes[index],
        rank: kind === "book" ? -1 : (seen[kind] - 0.5) / total[kind],
        under: UNDER[kind],
      },
      parts: [{ index, x: 0, y: 0 }],
    });
  }
  if (icons.length === 0) {
    return units;
  }

  const huddles = huddlesOf(icons, sizes).map((group) => huddle(group, sizes));
  if (huddles.every((one) => one.w <= sideW)) {
    for (const [place, one] of huddles.entries()) {
      units.push({
        piece: {
          w: one.w,
          h: one.h,
          rank: (place + 0.5) / huddles.length,
          apart: true,
        },
        parts: one.parts,
      });
    }
    return units;
  }
  for (const [place, index] of icons.entries()) {
    units.push({
      piece: {
        ...sizes[index],
        rank: (place + 0.5) / icons.length,
        apart: true,
      },
      parts: [{ index, x: 0, y: 0 }],
    });
  }
  return units;
}
