/* At a glance on a very wide screen: the tiles leave their block under the
   lists and lie down both sides of them, from the writing to the last
   job, the same weight left and right. Each side is one loose column:
   two or three tiles lie over each other's edge and step left and right,
   then a stretch of bare table (lib/scatter-frame.ts, the same hand that
   frames the bio). The tiles shrink a little before the room next to the
   lists does. However wide the screen, a side reaches only so far from
   the lists, so the tiles stay with them; it reaches to the page's edge
   only when they would not all fit otherwise. What still does not fit
   lies in a band under the lists.
   Narrower screens keep the block of huddles (lib/glance-scatter.ts). */

import { TILE_SIZE, type TileSize } from "./glance-scatter";
import { type Box, frameScatter, type Piece } from "./scatter-frame";

/** A tile's size beside the lists, in rem. The two widest give up some of
    their width, so a side still takes them on a 1680 screen. */
export const SIDE_SIZE: Record<TileSize, { w: number; h: number }> = {
  ...TILE_SIZE,
  big: { w: 19, h: 12 },
  lead: { w: 19, h: 16 },
};

export interface SidesOptions {
  /** The lists the tiles lie beside, on the page */
  lists: Box;
  /** The page's width */
  width: number;
  /** One rem, in px */
  rem: number;
  /** Each tile's size, in the order of the stats */
  sizes: TileSize[];
}

export interface SidesResult {
  /** How large the tiles are; 1 is full size */
  fit: number;
  /** The room between the lists and the nearest tile */
  around: number;
  /** Each tile's top left corner on the page, in the order given */
  spots: { x: number; y: number }[];
  /** Where two tiles cross, the higher lies on top */
  layers: number[];
  /** How many tiles lie beside the lists; the rest are in the band */
  beside: number;
  /** How tall the band under the lists is, 0 when no tile is in it */
  band: number;
}

// The page's left edge fades under the wheel nav as wide as this. The
// right keeps the same margin, so both sides are the same, as in the hero.
export const EDGE = 188;
// Room between the lists and the nearest tile: the widest that fits wins
const AROUND = [112, 80, 48];
// A side is one loose column, at most this wide, in rem
const REACH = 33;
// The tiles try these sizes, the largest first
const FITS = [1, 0.92, 0.85];
// Least room between two tiles, across and down
const GAP_X = 40;
const GAP_Y = 36;
// How far a tile may stray out of its column
const STRAY = 12;
// How far a tile lies over the one under it, in rem: less than a tile's
// padding, so it never covers a word
const LAP = 0.6;
// Most tiles that lie over each other's edge in one run
const RUN = 3;
// These lie on their own, never under or over another tile
const APART: TileSize[] = ["lead", "tall"];
// Picks the layout. With this one the year's tile is the first on its
// side, next to the top of the lists (glance-sides.test.ts holds it there).
const SEED = 87;

function layAt(
  { lists, width, rem, sizes }: SidesOptions,
  fit: number,
  around: number,
  reach: number
): SidesResult {
  const inLeft = lists.x - around;
  const inRight = lists.x + lists.w + around;
  const sideW = Math.max(
    0,
    Math.min(inLeft - EDGE, width - EDGE - inRight, reach)
  );
  const pieces = sizes.map((size, rank): Piece => {
    const h = SIDE_SIZE[size].h * rem * fit;
    return {
      w: SIDE_SIZE[size].w * rem * fit,
      h,
      rank,
      under: (LAP * rem * fit) / h,
      apart: APART.includes(size),
    };
  });
  const { spots, layers, beside, band } = frameScatter({
    sides: [
      { x: inLeft - sideW, y: lists.y, w: sideW, h: lists.h },
      { x: inRight, y: lists.y, w: sideW, h: lists.h },
    ],
    page: { x: EDGE, w: width - EDGE * 2 },
    bandTop: lists.y + lists.h + GAP_Y * 2,
    pieces,
    gapX: GAP_X,
    gapY: GAP_Y,
    stray: STRAY,
    run: RUN,
    seed: SEED,
  });
  return { fit, around, spots, layers, beside, band };
}

/** Lays the tiles down both sides of the lists: the largest tiles that all
    fit there, close to the lists if they can be, with the widest room next
    to the lists those tiles allow. When no size fits them all, the one
    that fits the most wins and the rest lie in the band under the lists. */
export function sideScatter(options: SidesOptions): SidesResult {
  const tries = FITS.flatMap((fit) =>
    [REACH * options.rem, Number.POSITIVE_INFINITY].flatMap((reach) =>
      AROUND.map((around) => ({ fit, around, reach }))
    )
  );
  let most: SidesResult | null = null;
  for (const { fit, around, reach } of tries) {
    const laid = layAt(options, fit, around, reach);
    if (laid.band === 0) {
      return laid;
    }
    if (!most || laid.beside > most.beside) {
      most = laid;
    }
  }
  return most ?? layAt(options, 1, 48, REACH * options.rem);
}
