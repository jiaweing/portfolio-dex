/* The common corridor outside the flat's door, as in any HDB block: a
   tiled walkway running along the face of the block, a low wall along its
   open edge with a railing on it, and the things people leave outside
   their door. Past the railing is the open air, and the estate (see
   doorway.ts).

   Built on the doorway's own z: the doorway faces +z into the room, its
   outer face is at `out`, and the corridor runs off along x either way. */

import { oklch } from "../kit";
import type { Estate } from "./common";

/** How deep the walkway is, from the face of the block to its low wall */
export const CORRIDOR = 1.1;
/** The low wall along the open edge: how thick and how tall */
export const KERB = { deep: 0.14, h: 0.18 };
/** The top of the railing on it */
export const RAIL_TOP = 1.0;
/** How far the corridor runs either way, past anything the doorway shows */
const RUN = 12;

const DOORMAT = oklch(0.52, 0.07, 60);
const SLIPPERS = oklch(0.6, 0.12, 250);
const POT = oklch(0.6, 0.11, 45);
const RACK = oklch(0.86, 0.01, 250);
const SHOES = [
  oklch(0.95, 0.01, 90),
  oklch(0.32, 0.02, 270),
  oklch(0.7, 0.14, 25),
];

export function buildCorridor(e: Estate, out: number) {
  const { ball, box, lite } = e;
  const edge = out - CORRIDOR;

  /* ---------- The walkway ---------- */

  // The floor slab, level with the room's floor, and the tiles on it
  box([0, -0.2, out - CORRIDOR / 2], [RUN, 0.4, CORRIDOR], "tile");
  const tile = 0.4;
  for (let i = 1; i * tile < CORRIDOR; i++) {
    box([0, 0.001, out - i * tile], [RUN, 0.002, 0.012], "grout");
  }
  for (let x = -4; x <= 4; x += tile) {
    box([x, 0.001, out - CORRIDOR / 2], [0.012, 0.002, CORRIDOR], "grout");
  }

  /* ---------- At the door ---------- */

  // A coir doormat and a pair of slippers left on it
  box([0, 0.006, out - 0.26], [0.62, 0.012, 0.38], "block", 0, {
    tint: DOORMAT,
  });
  for (const x of [-0.09, 0.05]) {
    box([x, 0.022, out - 0.3], [0.085, 0.02, 0.23], "block", 0, {
      tint: SLIPPERS,
    });
  }
  // A shoe rack against the wall to one side, with shoes on it, clear of
  // the doorway so its end never shows as a sliver down the frame
  box([1.08, 0.28, out - 0.17], [0.6, 0.56, 0.3], "block", 0, { tint: RACK });
  SHOES.forEach((tint, i) => {
    box([0.88 + i * 0.2, 0.6, out - 0.17], [0.09, 0.07, 0.24], "block", 0, {
      tint,
    });
  });
  // And a potted plant to the other
  box([-0.82, 0.15, out - 0.2], [0.28, 0.3, 0.28], "block", 0, { tint: POT });
  ball([-0.82, 0.42, out - 0.2], [0.2, 0.18, 0.2], "leaf");
  ball([-0.86, 0.56, out - 0.18], [0.13, 0.12, 0.13], "leafLight");

  /* ---------- The open edge ---------- */

  // The low wall, its face running down past the slab
  const kerbZ = edge - KERB.deep / 2;
  box(
    [0, (KERB.h - 0.6) / 2, kerbZ],
    [RUN, KERB.h + 0.6, KERB.deep],
    "parapet"
  );
  // The railing on it: a handrail, a rail low down, posts and bars
  box([0, RAIL_TOP - 0.025, kerbZ], [RUN, 0.05, 0.07], "rail");
  box([0, KERB.h + 0.07, kerbZ], [RUN, 0.03, 0.03], "rail");
  const bars = RAIL_TOP - KERB.h - 0.05;
  const pitch = lite ? 0.2 : 0.13;
  for (let x = -3; x <= 3.001; x += pitch) {
    const post = Math.abs(x / 1.5 - Math.round(x / 1.5)) < 0.01;
    const t = post ? 0.04 : 0.012;
    box([x, KERB.h + bars / 2, kerbZ], [t, bars, t], "rail");
  }
}
