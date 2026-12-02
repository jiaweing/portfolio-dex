import { ball, box, cyl, INK, oklch } from "../kit";
import { arc, squash } from "../motion";
import { C, D, type Kit, TURN } from "./base";
import { ALEX, alexDrawers } from "./cabinets";
import { toy } from "./toys";
import { group, part, spun, turned } from "./util";

/* The third ALEX drawer unit, at the foot of the bed against the door wall,
   clear of the wardrobe and the door. On it: the ANBERNIC RG40XX V and the
   Nest Mini. */
export function buildFootOfTheBed(k: Kit) {
  const { root } = k;
  const x = 2.06;
  alexDrawers(k, "alexBed", turned(root, [x, 0, D], TURN), 0);
  const top = ALEX.h;
  const chalk = oklch(0.95, 0.006, 90);

  // The ANBERNIC RG40XX V lying flat: an upright Game Boy shape with the
  // screen in the top half, a d-pad, four buttons and the lit stick ring
  const rg = spun(root, [x - 0.06, top, D - 0.32], -0.3);
  const indigo = oklch(0.5, 0.14, 275);
  box(rg, indigo, [0.092, 0.022, 0.139], [0, 0, 0], { r: 0.01, corner: 0.012 });
  box(rg, C.black, [0.078, 0.001, 0.064], [0, 0.022, -0.03], { corner: 0.004 });
  box(rg, oklch(0.4, 0.06, 240), [0.066, 0.001, 0.05], [0, 0.0228, -0.03], {
    glow: "screen",
  });
  box(rg, C.coal, [0.02, 0.004, 0.006], [-0.026, 0.022, 0.025]);
  box(rg, C.coal, [0.006, 0.004, 0.02], [-0.026, 0.022, 0.025]);
  for (const [bx, bz] of [
    [0.026, 0.017],
    [0.026, 0.033],
    [0.018, 0.025],
    [0.034, 0.025],
  ]) {
    ball(rg, C.coal, 0.004, [bx, 0.024, bz]);
  }
  cyl(rg, INK.cyan, [0.01, 0.01, 0.003], [-0.024, 0.022, 0.053], {
    glow: true,
  });
  toy(k, "gameboy", rg, {
    hit: [0.12, 0.07, 0.16],
    hitAt: [0, 0.015, 0],
    move: "spin",
    cue: "blip",
    dur: 0.7,
  });

  // The Nest Mini in Chalk, at the back. A press makes it thump.
  const nest = group(root, [x + 0.13, top, D - 0.12], true);
  cyl(nest, chalk, [0.049, 0.049, 0.042], [0, 0, 0], { r: 0.018 });
  k.add("speaker", nest, {
    collect: false,
    hit: [0.14, 0.1, 0.14],
    hitAt: [0, 0.03, 0],
    top: 0.14,
    zoom: 1.6,
    dur: 0.45,
    cue: "speaker",
    react: (p) => {
      const q = arc(part(p, 0, 0.6));
      squash(nest, q, 0.14, 0.2);
    },
  });
}
