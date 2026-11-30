/* The near parts of the estate: the opening in the wall, the rain trees,
   and the ground far below. */

import { hash, lerp } from "@/lib/math";
import { T } from "../builders/base";
import type { V3 } from "../kit";
import { A_MAX, bulb, type Estate, LEDGE_DEEP, OPENING_DEEP } from "./common";

/** The thickness of the wall round the glass, and what lies on the sill */
export function buildOpening(e: Estate) {
  const { ball, box, festive, head, left, right, sill, win } = e;

  /* ---------- The opening ---------- */

  // The wall is 16 cm thick, and the glass sits on its inside face: looking
  // out, the sill and one side of the opening are in view before anything
  // else. A ledge runs along the outside of the sill, wider than the
  // window: wide enough for something small to sit on, out of sight past
  // either end of the glass.
  const deep = OPENING_DEEP;
  const mid = 0.04 - deep / 2;
  box([win.x, sill - 0.2, mid], [win.w + 0.6, 0.4, deep], "reveal");
  box([win.x, head + 0.2, mid], [win.w + 0.6, 0.4, deep], "reveal");
  box([left - 0.2, win.y, mid], [0.4, win.h, deep], "reveal");
  box([right + 0.2, win.y, mid], [0.4, win.h, deep], "reveal");
  box(
    [win.x, sill - 0.03, 0.04 - deep - LEDGE_DEEP / 2],
    [win.w + 0.7, 0.06, LEDGE_DEEP],
    festive ? "snow" : "shade"
  );
  if (festive) {
    // Snow lying along the sill, and a string of lights across it
    for (let i = 0; i < 9; i++) {
      const x = left + 0.06 + (i / 8) * (win.w - 0.12);
      ball(
        [x, sill + 0.005, -0.06 - hash(i + 3) * 0.05],
        [0.09, 0.028 + hash(i + 9) * 0.02, 0.07],
        "snow"
      );
    }
    for (let i = 0; i < 12; i++) {
      const x = left + 0.05 + (i / 11) * (win.w - 0.1);
      bulb(
        ball,
        [x, sill + 0.045 + Math.sin(i * 1.7) * 0.008, -deep + 0.045],
        0.016,
        i
      );
    }
  }
}

export function makeTree(e: Estate) {
  const { ball, box, festive, floorAt } = e;

  /* ---------- Trees ---------- */

  /** A rain tree: a trunk and a wide, soft crown of leaf clusters */
  const tree = (x: number, top: number, z: number, s: number, haze: number) => {
    const d = -z;
    box(
      [x, lerp(floorAt(d), top, 0.5) - 0.1 * s, z],
      [0.05 * s, top - floorAt(d), 0.05 * s],
      "trunk",
      haze
    );
    const clumps: [number, number, number, number][] = [
      [-0.3, -0.16, 0.02, 0.2],
      [-0.12, -0.08, -0.08, 0.24],
      [0.1, -0.06, 0.06, 0.25],
      [0.3, -0.15, -0.02, 0.2],
      [0, -0.2, 0.14, 0.22],
    ];
    clumps.forEach(([dx, dy, dz, r], i) => {
      const at: V3 = [x + dx * s, top + (dy - 0.1) * s, z + dz * s];
      ball(at, [r * s, r * 0.8 * s, r * s], "leaf", haze);
      if (i < 4) {
        ball(
          [at[0] - 0.03 * s, at[1] + r * 0.42 * s, at[2] + 0.02 * s],
          [r * 0.62 * s, r * 0.42 * s, r * 0.62 * s],
          festive ? "snow" : "leafLight",
          haze
        );
      }
    });
  };

  return tree;
}

/** The lawns between the rows of blocks, and the rain trees on them */
export function buildGround(e: Estate, tree: ReturnType<typeof makeTree>) {
  const { box, lite, sill, win, X, Y } = e;

  /* ---------- The ground, far below ---------- */

  // Only in view when the camera climbs and looks down: grass between the
  // rows, a step lower each time, and the haze closing it off at the back
  const wide = A_MAX * 4.4 * 2 + win.w + 2;
  const lawn = (from: number, to: number, haze: number) => {
    const top = sill - 0.93 * from;
    box(
      [win.x, top - 1, -(from + to) / 2],
      [wide, 2, to - from],
      "ground",
      haze
    );
    return top;
  };
  const near = lawn(T + 0.1, 1.45, 0);
  const second = lawn(2.05, 2.5, 0.3);
  const third = lawn(2.94, 3.55, 0.55);
  box([win.x, Y(1.32, 4.3) - 3, -4.4], [wide, 6, 0.2], "ground", 0.82);

  // Rain trees: two in view from the home angle, their crowns just clear of
  // the sill, and the rest scattered along the grass for the other angles
  tree(X(0.2, 1), Y(1.5, 1), -1, 1, 0);
  tree(X(0.52, 0.72), Y(1.3, 0.72), -0.72, 0.8, 0);
  for (let i = 0; i < 9; i++) {
    const d = 0.55 + hash(i + 200) * 0.7;
    const x = win.x + (i - 4 + hash(i + 210) * 0.7) * 0.9;
    if (Math.abs(x - X(0.36, d)) < 0.75) {
      continue;
    }
    tree(
      x,
      near + 0.75 + hash(i + 220) * 0.45,
      -d,
      0.75 + hash(i + 230) * 0.3,
      0
    );
  }
  for (let i = 0; i < (lite ? 7 : 14); i++) {
    const x = win.x + (i - 6.5 + hash(i + 300) * 0.6) * (lite ? 1.5 : 0.75);
    tree(x, second + 0.42 + hash(i + 310) * 0.2, -2.28, 0.55, 0.3);
  }
  for (let i = 0; i < (lite ? 8 : 16); i++) {
    const x = win.x + (i - 7.5 + hash(i + 400) * 0.6) * (lite ? 1.9 : 0.95);
    tree(x, third + 0.36 + hash(i + 410) * 0.16, -3.25, 0.45, 0.55);
  }
}
