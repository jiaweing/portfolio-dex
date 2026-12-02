import {
  CatmullRomCurve3,
  type Color,
  CylinderGeometry,
  PlaneGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import {
  ball,
  box,
  cyl,
  FOIL_SPEED,
  foilAt,
  INK,
  oklch,
  shape,
  type V3,
} from "../kit";
import { approach, arc } from "../motion";
import { C, type Kit, TURN } from "./base";
import { STEM } from "./flowers";
import { toy } from "./toys";
import { group, part, turnedPart } from "./util";
import { breathe, wash } from "./wash";

/* The stretch of the high shelf that runs along the left wall. From the
   corner: a little arcade machine of our own that lights up and can be
   played with a press, a row of books with the last one leaning, a lava lamp
   that takes its colour from the light strips and switches off and on, and
   a trailing plant that hangs over the edge and off the end of the shelf. */
export function buildShelfCorner(k: Kit) {
  const { walls, add, foil, idles } = k;
  const w = walls.w.node;
  const top = 2.24;

  // The arcade machine, facing into the room
  const arcade = turnedPart(w, [0.145, top, 0.45], TURN);
  const navy = oklch(0.4, 0.09, 272);
  box(arcade, navy, [0.12, 0.11, 0.1], [0, 0, 0], { r: 0.008 });
  box(arcade, C.black, [0.124, 0.022, 0.058], [0, 0.098, 0.034], {
    r: 0.006,
    rot: [0.2, 0, 0],
  });
  box(arcade, navy, [0.12, 0.118, 0.075], [0, 0.11, -0.0125], { r: 0.008 });
  box(arcade, C.black, [0.104, 0.084, 0.004], [0, 0.128, 0.0242], {
    r: 0.0015,
  });
  foil(arcade, new PlaneGeometry(0.092, 0.072), [0, 0.17, 0.0288], 0.3, 0.62);
  // A pixel heart on the screen
  const px = 0.008;
  [" x x ", "xxxxx", " xxx ", "  x  "].forEach((row, r) => {
    [...row].forEach((dot, c) => {
      if (dot === "x") {
        box(
          arcade,
          C.white,
          [px, px, 0.001],
          [(c - 2) * px, 0.178 - r * px, 0.0292],
          { glow: "screen" }
        );
      }
    });
  });
  box(arcade, C.black, [0.124, 0.032, 0.092], [0, 0.226, -0.004], {
    r: 0.006,
  });
  box(arcade, INK.amber, [0.1, 0.016, 0.001], [0, 0.234, 0.0422], {
    glow: true,
  });
  for (const side of [-1, 1]) {
    box(arcade, INK.pink, [0.002, 0.2, 0.05], [side * 0.061, 0.02, -0.005], {
      glow: true,
    });
  }
  const stick = group(arcade, [-0.03, 0.118, 0.036], true);
  cyl(stick, C.grey, [0.003, 0.003, 0.022], [0, 0, 0]);
  ball(stick, C.red, 0.0085, [0, 0.026, 0]);
  cyl(arcade, INK.lime, [0.007, 0.007, 0.006], [0.012, 0.116, 0.04]);
  cyl(arcade, INK.cyan, [0.007, 0.007, 0.006], [0.036, 0.119, 0.034]);
  add("arcade", arcade, {
    collect: false,
    hit: [0.16, 0.28, 0.16],
    hitAt: [0, 0.13, 0],
    top: 0.32,
    zoom: 1.8,
    wall: "w",
    dur: 0.9,
    cue: "arcade",
    react: (p, t) => {
      arcade.position.y += arc(part(p, 0, 0.4)) * 0.05;
      stick.rotation.z = Math.sin(t * 22) * 0.5 * (1 - p);
      stick.rotation.x = Math.cos(t * 17) * 0.4 * (1 - p);
    },
  });

  // The books: spines to the room, a paper label on each, the last one
  // leaning on the rest
  const books: [Color, number, number, number][] = [
    // cover, thick, tall, deep
    [INK.indigo, 0.03, 0.2, 0.15],
    [C.cream, 0.022, 0.17, 0.13],
    [INK.pink, 0.034, 0.21, 0.15],
    [C.teal, 0.024, 0.18, 0.14],
    [INK.amber, 0.028, 0.19, 0.15],
    [C.black, 0.02, 0.16, 0.13],
  ];
  const front = 0.21;
  let z = 0.6;
  const row = group(w, [0, 0, 0]);
  for (const [cover, thick, tall, deep] of books) {
    box(
      row,
      cover,
      [deep, tall, thick],
      [front - deep / 2, top, z + thick / 2],
      {
        r: 0.003,
      }
    );
    box(
      row,
      cover === C.cream ? C.woodDark : C.cream,
      [0.002, 0.034, thick * 0.66],
      [front + 0.0006, top + tall * 0.6, z + thick / 2]
    );
    z += thick + 0.002;
  }
  box(
    row,
    INK.green,
    [0.14, 0.19, 0.026],
    [front - 0.07, top + 0.002, z + 0.04],
    {
      r: 0.003,
      rot: [-0.28, 0, 0],
    }
  );
  toy(k, "books", row, {
    hit: [0.17, 0.24, 0.27],
    hitAt: [front - 0.075, top + 0.1, 0.71],
    move: "jump",
    cue: "books",
    wall: "w",
    zoom: 1.7,
  });

  // The lava lamp: a black foot and cap, and the glass between them in one
  // colour of the gradient, which washes up the wall behind. A press
  // switches it off and on.
  const lava = group(w, [0.15, top, 0.99], true);
  cyl(lava, C.black, [0.028, 0.044, 0.07], [0, 0, 0], { r: 0.006 });
  cyl(lava, C.black, [0.012, 0.02, 0.036], [0, 0.216, 0], { r: 0.004 });
  const glass = foil(
    lava,
    new CylinderGeometry(0.019, 0.034, 0.15, 18),
    [0, 0.145, 0],
    0,
    0.1
  );
  const cold = group(lava, [0, 0, 0], true);
  cyl(cold, C.coal, [0.019, 0.034, 0.15], [0, 0.07, 0]);
  cold.visible = false;
  const halo = wash(
    w,
    0.7,
    0.7,
    [0.004, top + 0.17, 0.99],
    [0, TURN, 0],
    "lamp"
  );
  let lavaOn = true;
  let lit = 1;
  idles.push((time, dt) => {
    const want = lavaOn ? 1 : 0;
    lit = approach(lit, want, dt, 6);
    halo.color.copy(foilAt(time * FOIL_SPEED + 0.05));
    halo.opacity = 0.4 * lit * (0.82 + 0.18 * breathe(time, 0.7, 0.9));
  });
  add("lava", lava, {
    collect: false,
    hit: [0.13, 0.28, 0.13],
    hitAt: [0, 0.13, 0],
    top: 0.32,
    zoom: 1.8,
    wall: "w",
    dur: 0.3,
    tap: () => {
      lavaOn = !lavaOn;
      glass.visible = lavaOn;
      cold.visible = !lavaOn;
    },
    cue: () => (lavaOn ? "lavaOn" : "lavaOff"),
  });

  // The trailing plant: a cream pot, a mound of leaves, one vine over the
  // front edge of the shelf and one off its end
  const green = group(w, [0, 0, 0]);
  k.refs.plant = green;
  const pot: V3 = [0.15, top, 1.17];
  cyl(green, C.cream, [0.058, 0.044, 0.08], pot, { r: 0.008 });
  cyl(green, C.woodDark, [0.05, 0.05, 0.008], [pot[0], top + 0.074, pot[2]]);
  const greens = [C.leaf, oklch(0.6, 0.14, 152), oklch(0.78, 0.15, 132)];
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4;
    const out = 0.012 + 0.045 * (i / 10);
    const leaf = ball(
      green,
      greens[i % 3],
      0.027,
      [
        pot[0] + Math.cos(a) * out,
        top + 0.125 - (i / 10) * 0.035,
        pot[2] + Math.sin(a) * out,
      ],
      { squash: [1, 0.5, 0.8] }
    );
    leaf.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5);
  }
  const vines: V3[][] = [
    [
      [0.19, top + 0.1, 1.19],
      [0.265, top + 0.07, 1.205],
      [0.305, top - 0.03, 1.215],
      [0.3, top - 0.15, 1.2],
      [0.308, top - 0.27, 1.22],
      [0.3, top - 0.4, 1.205],
    ],
    [
      [0.16, top + 0.1, 1.21],
      [0.17, top + 0.07, 1.275],
      [0.165, top - 0.03, 1.312],
      [0.175, top - 0.14, 1.305],
      [0.165, top - 0.25, 1.318],
    ],
  ];
  /** A leaf on a vine, out to one `side` of the stem: across it along z on
      the vine over the front edge, along x on the one off the end */
  const vineLeaf = (
    at: Vector3,
    side: number,
    overFront: boolean,
    color: Color
  ) => {
    const leaf = ball(
      green,
      color,
      0.026,
      overFront
        ? [at.x + 0.008, at.y - 0.012, at.z + side * 0.022]
        : [at.x + side * 0.022, at.y - 0.012, at.z + 0.008],
      { squash: overFront ? [0.3, 1, 0.8] : [0.8, 1, 0.3] }
    );
    leaf.rotation.set(
      overFront ? side * 0.5 : 0,
      0,
      overFront ? 0 : -side * 0.5
    );
  };
  vines.forEach((points, v) => {
    const path = new CatmullRomCurve3(points.map((q) => new Vector3(...q)));
    shape(green, new TubeGeometry(path, 28, 0.0045, 6, false), STEM, [0, 0, 0]);
    const n = points.length * 2 - 1;
    for (let i = 1; i < n; i++) {
      // Out to one side of the stem and the other, in turn
      vineLeaf(
        path.getPoint(i / (n - 1)),
        i % 2 ? 1 : -1,
        v === 0,
        greens[(i + v) % 3]
      );
    }
  });
  toy(k, "plant", green, {
    hit: [0.22, 0.62, 0.24],
    hitAt: [0.2, top - 0.1, 1.22],
    move: "jump",
    cue: "leaves",
    wall: "w",
    zoom: 1.8,
  });
}
