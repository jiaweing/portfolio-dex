import { clamp, hash } from "@/lib/math";

export type ScatterSide = "left" | "right";

/** Where a venture lies beside the bio on a wide screen */
export interface ScatterSlot {
  side: ScatterSide;
  /** Across its strip, 0 at the left edge and 1 at the right */
  x: number;
  /** Down its strip, 0 at the top and 1 at the bottom */
  y: number;
  /** An icon only: how far down its print's row it sits, 0 to 1 */
  o?: number;
}

// Two prints in every five go down the left of the bio, the narrower side
const isLeftPrint = (index: number) => index % 5 === 1 || index % 5 === 3;
// How far down the right strip its prints reach. The rest is kept for the
// last icons and the link to every venture.
const RIGHT_REACH = 0.88;
// How far a print strays sideways from its column, as a share of the strip
const COLUMN_JITTER = 0.08;
// The icons in the bottom band of the right strip step leftwards by this
// much, and all of them together take no more than BAND_SPAN of the strip
const BAND_STEP = 0.26;
const BAND_SPAN = 0.6;

/**
 * A place beside the bio for every print and every icon. The left strip is
 * one zigzag column of prints, with an icon in the gap beside each. The
 * right strip is two columns of prints, the second hung half a row lower,
 * and the icons that are left over lie in a band along its bottom.
 */
export function scatterSlots(printCount: number, iconCount: number) {
  const left: number[] = [];
  const right: number[] = [];
  for (let index = 0; index < printCount; index++) {
    (isLeftPrint(index) ? left : right).push(index);
  }

  const prints = new Array<ScatterSlot>(printCount);
  for (const [row, index] of left.entries()) {
    prints[index] = {
      side: "left",
      x: row % 2 === 0 ? 1 : 0,
      y: left.length > 1 ? row / (left.length - 1) : 0.5,
    };
  }
  const lastRow = Math.max(Math.ceil(right.length / 2) - 1, 1);
  for (const [place, index] of right.entries()) {
    const column = place % 2;
    const row = Math.floor(place / 2);
    prints[index] = {
      side: "right",
      x: clamp(column + (hash(index * 5 + 3) - 0.5) * COLUMN_JITTER),
      y: Math.min((row + column * 0.5) / lastRow, 1) * RIGHT_REACH,
    };
  }

  const besidePrints = Math.min(iconCount, left.length);
  const inBand = iconCount - besidePrints;
  const bandStep =
    inBand > 1 ? Math.min(BAND_STEP, BAND_SPAN / (inBand - 1)) : 0;
  const icons = new Array<ScatterSlot>(iconCount);
  for (let index = 0; index < iconCount; index++) {
    if (index < besidePrints) {
      const print = prints[left[index]];
      icons[index] = {
        side: "left",
        x: 1 - print.x,
        y: print.y,
        o: 0.15 + hash(index * 13 + 7) * 0.6,
      };
    } else {
      icons[index] = {
        side: "right",
        x: 1 - (index - besidePrints) * bandStep,
        y: 1,
        o: 1,
      };
    }
  }
  return { prints, icons };
}

/** A small lean for an icon, the same one every time, never dead straight */
export const iconLean = (index: number) =>
  (index % 2 === 0 ? -1 : 1) * (3 + ((index * 37) % 5));
