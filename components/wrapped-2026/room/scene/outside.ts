import type { Mesh } from "three";
import type { SkyPhase } from "../season";
import { buildRows } from "./outside/blocks";
import type { Estate, Opening } from "./outside/common";
import { buildGround, buildOpening, makeTree } from "./outside/estate";
import { createEstate, createPieces, type Pieces } from "./outside/pieces";
import { makeSnow } from "./outside/snow";
import { showThrough } from "./outside/through";
import { SKY_FRAME } from "./sky";

/* What is outside the window: a small Singapore estate built of real shapes
   standing behind the glass, so the window is a hole in the wall and not a
   picture on it. Through it, front to back: the thickness of the wall
   itself, a big HDB block with its roof in view, the tops of rain trees, a
   second and a third row of blocks fading into the haze, and behind them
   all the painted sky (sky.ts). Turn the room and the near things slide
   past the far ones.

   The camera has no perspective, so distance does not shrink anything: the
   far rows are simply built smaller, the way a diorama is, and they stand
   only a few metres back.

   Nothing here can show anywhere but through the glass (outside/through.ts).
   The doorway shows the same estate, past the corridor outside the flat
   (outside/doorway.ts). */

/** The stencil number the window marks its pixels with */
export const WINDOW_STENCIL = 1;

export interface OutsideOptions {
  /** December: snow on the roofs and falling, and fairy lights */
  festive: boolean;
  /** A phone or the miniature: fewer windows in the far blocks */
  lite: boolean;
  /** Which sky is showing: the room decides, from the visitor's clock */
  phase: () => SkyPhase;
  /** The room's own clock, which stands still when motion is turned off */
  time: () => number;
}

/** The estate past an opening: the rain trees, the lawns and three rows of
    blocks, and in December snow falling through it all, `below` metres past
    the opening's bottom edge. Returns what moves the snow. */
export function buildEstate(
  e: Estate,
  pieces: Pieces,
  below: number,
  ground = true
) {
  buildRows(e);
  if (ground) {
    buildGround(e, makeTree(e));
  }
  return makeSnow(e, pieces, {
    count: e.lite ? 60 : 110,
    deep: 2.72,
    below,
  });
}

/** The window: `glass` is its picture of the sky, `window` where it is on
    the wall */
export function buildOutside(
  glass: Mesh,
  o: OutsideOptions & { window: Opening }
) {
  if (!glass.parent) {
    return;
  }
  const pieces = createPieces();
  const e = createEstate(pieces, o.window, o);
  buildOpening(e);
  const snow = buildEstate(e, pieces, 0.3);
  showThrough(glass, pieces, {
    stencil: WINDOW_STENCIL,
    lean: true,
    sky: SKY_FRAME,
    phase: o.phase,
    time: o.time,
    move: (time, meshes) => snow(time, meshes.balls),
  });
}
