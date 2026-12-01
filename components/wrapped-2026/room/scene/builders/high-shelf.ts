import { easeInOutCubic } from "@/lib/math";
import { box, cyl, INK, type V3 } from "../kit";
import { arc, squash } from "../motion";
import { redPanda } from "../plushies";
import { C, type Kit, TURN } from "./base";
import { buildShelfCorner } from "./shelf-corner";
import { top } from "./toys";
import { group, part, picture, turnedPart } from "./util";

/* The high shelf in the corner over the main desk, and its trophies */
export function buildHighShelfAndItsTrophies(k: Kit) {
  const { screens, logos, add, walls } = k;
  const n = walls.n.node;
  const w = walls.w.node;

  const board: V3 = [1.42, 0.04, 0.28];
  box(
    top(k, "shelf", n, board, [0.71, 2.2, 0.14], "n"),
    C.trim,
    board,
    [0, 0, 0]
  );
  for (const x of [0.34, 0.84, 1.34]) {
    box(n, C.trim, [0.03, 0.12, 0.2], [x, 2.08, 0.1]);
  }
  // It turns the corner and runs on a little way
  const side: V3 = [0.28, 0.04, 1.0];
  box(
    top(k, "shelfSide", w, side, [0.14, 2.2, 0.78], "w"),
    C.trim,
    side,
    [0, 0, 0]
  );
  box(w, C.trim, [0.2, 0.12, 0.03], [0.1, 2.08, 1.2]);
  buildShelfCorner(k);

  const yellow = redPanda(n, [0.17, 2.24, 0.16], 0.085, 0.3);
  add("yellow", yellow, {
    collect: false,
    cue: "pandaSqueak",
    hit: [0.26, 0.3, 0.26],
    hitAt: [0, 0.13, 0],
    top: 0.34,
    zoom: 1.9,
    wall: "n",
    dur: 0.7,
    react: (p) => {
      squash(yellow, arc(p), 0.2, 0.25);
    },
  });

  // BLOCK71: the cup
  const cup = turnedPart(n, [0.52, 2.24, 0.15], -TURN);
  box(cup, C.black, [0.13, 0.035, 0.13], [0, 0, 0]);
  cyl(cup, INK.lime, [0.025, 0.04, 0.08], [0, 0.035, 0]);
  cyl(cup, INK.lime, [0.085, 0.04, 0.13], [0, 0.115, 0]);
  for (const side of [-1, 1]) {
    box(cup, INK.lime, [0.02, 0.07, 0.02], [0, 0.15, side * 0.1]);
    box(cup, INK.lime, [0.02, 0.02, 0.05], [0, 0.2, side * 0.08]);
  }
  picture(cup, screens.n71.tex, 0.075, 0.075, [0.071, 0.18, 0], TURN);
  add("cup", cup, {
    cue: "trophy",
    hit: [0.26, 0.34, 0.3],
    hitAt: [0, 0.14, 0],
    top: 0.36,
    zoom: 1.8,
    wall: "n",
    react: (p) => {
      cup.position.y += arc(p) * 0.26;
      cup.rotation.y = easeInOutCubic(p) * Math.PI * 4;
    },
  });

  // Anthropic partner: the plaque
  const plaque = turnedPart(n, [0.86, 2.24, 0.15], -TURN);
  box(plaque, C.woodDark, [0.1, 0.03, 0.26], [0, 0, 0]);
  const slab = group(plaque, [-0.01, 0.03, 0], true);
  slab.rotation.z = 0.16;
  box(slab, C.woodDark, [0.03, 0.24, 0.24], [0, 0, 0]);
  box(slab, C.cream, [0.006, 0.19, 0.19], [0.017, 0.025, 0]);
  if (logos.claude) {
    picture(slab, logos.claude, 0.13, 0.13, [0.0215, 0.12, 0], TURN, true);
  }
  add("plaque", plaque, {
    cue: "plaque",
    hit: [0.26, 0.34, 0.32],
    hitAt: [0, 0.14, 0],
    top: 0.36,
    zoom: 1.8,
    wall: "n",
    react: (p, t) => {
      plaque.position.y += arc(part(p, 0, 0.5)) * 0.16;
      slab.rotation.z = 0.16 + Math.sin(t * 11) * 0.22 * (1 - p);
    },
  });

  // Comebck mentor: the medal on its hook
  const medal = turnedPart(n, [1.2, 2.24, 0.15], -TURN);
  box(medal, C.black, [0.12, 0.03, 0.12], [0, 0, 0]);
  box(medal, C.black, [0.02, 0.3, 0.02], [-0.03, 0.03, 0]);
  box(medal, C.black, [0.09, 0.02, 0.02], [0.005, 0.31, 0]);
  const swing = group(medal, [0.04, 0.31, 0], true);
  box(swing, INK.indigo, [0.012, 0.14, 0.035], [0, -0.13, -0.022], {
    rot: [0.28, 0, 0],
  });
  box(swing, INK.indigo, [0.012, 0.14, 0.035], [0, -0.13, 0.022], {
    rot: [-0.28, 0, 0],
  });
  cyl(swing, INK.amber, [0.058, 0.058, 0.018], [0, -0.19, 0], {
    rot: [0, 0, TURN],
  }).position.set(0, -0.18, 0);
  add("medal", medal, {
    cue: "medal",
    hit: [0.26, 0.4, 0.28],
    hitAt: [0, 0.17, 0],
    top: 0.42,
    zoom: 1.8,
    wall: "n",
    dur: 1.8,
    react: (p, t) => {
      swing.rotation.x = Math.sin(t * 8.5) * 0.75 * (1 - p) ** 1.5;
    },
  });
}
