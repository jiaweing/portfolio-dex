/* What is outside the doorway: the flat's front door opens onto the common
   corridor of the block (corridor.ts), and past its railing is the same
   estate the window looks out on, by the same hour and in the same weather.

   It stands behind the door wall for real, so the doorway is a hole right
   through to the outdoors. Like everything outside, it shows only through
   the opening (through.ts), with a stencil number of its own. */

import type { Mesh } from "three";
import { T } from "../builders/base";
import { buildEstate, type OutsideOptions } from "../outside";
import type { Opening } from "./common";
import { buildCorridor, CORRIDOR, KERB, RAIL_TOP } from "./corridor";
import { createEstate, createPieces } from "./pieces";
import { showThrough } from "./through";

/** The stencil number the doorway marks its pixels with (the window has 1,
    the woods 4) */
export const DOORWAY_STENCIL = 2;

/** How steeply the doorway is looked through, as a rule: from inside the
    room, lower than the home view the window's estate is composed for. Its
    estate is lowered by this much a metre back, not by the window's own, so
    the near blocks come into view over the low wall. */
const DOOR_K = 0.42;

/** The sky picture across the doorway: all of its height, and as wide as
    the doorway's shape asks for (sky.ts is 540 by 392) */
const DOOR_SKY = { x: 186, y: 0, w: 169, h: 392 };

/** `pane` is the doorway's picture of the sky, on the outer face of the
    wall, in a holder turned so the doorway faces +z into the room;
    `doorway` is where the opening is in that holder */
export function buildDoorway(
  pane: Mesh,
  o: OutsideOptions & { doorway: Opening }
) {
  if (!pane.parent) {
    return;
  }
  const { doorway } = o;
  const out = -T;
  const pieces = createPieces();
  buildCorridor(createEstate(pieces, doorway, o), out);

  // Past the railing, the estate is the window's, seen over the railing as
  // the window sees it over its sill: the same rows of blocks, the trees
  // and the lawns, moved back past the corridor and down to match (DOOR_K)
  const back = out - CORRIDOR - KERB.deep + 0.2;
  const over: Opening = {
    x: doorway.x,
    y: (RAIL_TOP + doorway.y + doorway.h / 2) / 2,
    w: doorway.w,
    h: doorway.y + doorway.h / 2 - RAIL_TOP,
  };
  const estate = createEstate(pieces, over, {
    ...o,
    shift: [0, DOOR_K * back, back],
  });
  // The snow falls on past the railing, down to the low wall
  const snow = buildEstate(estate, pieces, RAIL_TOP - KERB.h + 0.3, false);

  showThrough(pane, pieces, {
    stencil: DOORWAY_STENCIL,
    lean: true,
    sky: DOOR_SKY,
    phase: o.phase,
    time: o.time,
    move: (time, meshes) => snow(time, meshes.balls),
  });
}
