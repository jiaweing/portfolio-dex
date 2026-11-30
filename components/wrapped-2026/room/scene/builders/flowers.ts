import type { Color, Object3D } from "three";
import { ball, cyl, INK, oklch, type V3 } from "../kit";
import { C } from "./base";
import { group } from "./util";

/* CJ Hendry's plush flowers, from her Flower Market: fat felt stems with a
   leaf, and soft stuffed heads. A spiky chrysanthemum, a tulip cup, a rose
   and a fluffy pompom, the mix in the vase in the real room. */
type Bloom = "mum" | "tulip" | "rose" | "pom";

export const STEM = oklch(0.56, 0.13, 148);

/** A spiky chrysanthemum: two rings of long petals round a small heart */
function mum(g: Object3D, petal: Color, heart: Color) {
  ball(g, heart, 0.022, [0, 0.012, 0], { squash: [1, 0.7, 1] });
  for (const [n, reach, lift, tip, turn] of [
    [11, 0.046, 0.008, 0.32, 0],
    [9, 0.034, 0.022, 0.75, 0.3],
  ]) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + turn;
      const p = ball(
        g,
        petal,
        0.03,
        [Math.cos(a) * reach, lift, Math.sin(a) * reach],
        { squash: [1, 0.26, 0.34] }
      );
      p.rotation.set(0, -a, tip);
    }
  }
}

/** A tulip: three fat petals closed into a cup */
function tulip(g: Object3D, petal: Color, heart: Color) {
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const p = ball(
      g,
      petal,
      0.032,
      [Math.cos(a) * 0.018, 0.04, Math.sin(a) * 0.018],
      { squash: [0.62, 1.35, 0.9] }
    );
    p.rotation.set(0, -a, -0.2);
  }
  ball(g, heart, 0.02, [0, 0.03, 0]);
}

/** A rose: a round bud wrapped in five soft outer petals */
function rose(g: Object3D, petal: Color, heart: Color) {
  ball(g, petal, 0.042, [0, 0.03, 0], { squash: [1, 0.82, 1] });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const p = ball(
      g,
      petal,
      0.026,
      [Math.cos(a) * 0.034, 0.024, Math.sin(a) * 0.034],
      { squash: [0.5, 0.9, 1] }
    );
    p.rotation.y = -a;
  }
  ball(g, heart, 0.022, [0, 0.058, 0], { squash: [1, 0.7, 1] });
}

/** A fluffy pompom: a ball covered in little tufts */
function pom(g: Object3D, petal: Color, heart: Color) {
  ball(g, petal, 0.044, [0, 0.04, 0]);
  for (let i = 0; i < 16; i++) {
    // Spread evenly over the ball, a golden-angle spiral
    const yy = 1 - (i + 0.5) / 8;
    const r = Math.sqrt(Math.max(0, 1 - yy * yy));
    const a = i * 2.4;
    ball(g, i % 3 ? petal : heart, 0.016, [
      Math.cos(a) * r * 0.044,
      0.04 + yy * 0.044,
      Math.sin(a) * r * 0.044,
    ]);
  }
}

/** Each plush flower head, built facing up from its own origin */
const BLOOMS: Record<Bloom, (g: Object3D, petal: Color, heart: Color) => void> =
  { mum, tulip, rose, pom };

/** A white vase of CJ Hendry plush flowers, standing on `at` */
export function flowers(parent: Object3D, at: V3) {
  // The whole bunch is one piece, on its own foot, so it can be pressed
  const vase = group(parent, at, true);
  cyl(vase, C.trim, [0.048, 0.04, 0.17], [0, 0, 0]);
  cyl(vase, C.cream, [0.05, 0.05, 0.02], [0, 0.16, 0]);
  const heads: [Bloom, Color, Color, number, number, number][] = [
    // kind, petal, heart, angle round the vase, lean, height
    ["mum", C.red, INK.amber, 0.3, 0.32, 0.36],
    ["tulip", INK.pink, C.yellow, 2.2, 0.26, 0.31],
    ["pom", C.cream, INK.pink, 4.1, 0.2, 0.28],
    ["rose", oklch(0.58, 0.2, 18), oklch(0.5, 0.19, 18), 5.3, 0.12, 0.4],
  ];
  for (const [kind, petal, heart, a, lean, tall] of heads) {
    const g = group(vase, [0, 0.08, 0], false);
    g.rotation.set(Math.sin(a) * lean, 0, -Math.cos(a) * lean);
    cyl(g, STEM, [0.009, 0.011, tall], [0, 0, 0]);
    const leaf = ball(g, STEM, 0.03, [0.024, tall * 0.5, 0], {
      squash: [0.9, 0.3, 0.5],
    });
    leaf.rotation.z = 0.7;
    const head = group(g, [0, tall, 0], false);
    BLOOMS[kind](head, petal, heart);
  }
  return vase;
}
