import { type Mesh, MeshBasicMaterial, SphereGeometry } from "three";
import { hash } from "@/lib/math";
import { C, type Kit, TURN } from "../builders/base";
import { swinger } from "../builders/toys";
import { group, plain } from "../builders/util";
import { box, cyl, INK, oklch } from "../kit";

/* Further in. The wardrobe's rail of shirts, and what is behind them. Slide
   the door open and press the shirts: they part to both sides, and at the
   back of the wardrobe there is a wood at night, a lamp post alight in it,
   and snow coming down. Like everything else in the wardrobe it is drawn
   flat, in layers a hair apart, inside the thickness of the door.
   `face` is the front of the wardrobe and `z0` where it starts along the
   wall. Hands back what the door calls as it slides, 0 shut to 1 open. */
/** The layer the pointer looks on (as `add` sets it), and one that nothing
    looks on: 0 is drawn, and 2 is where the little figures are looked for */
const PRESSED = 1;
const UNSEEN = 3;

export function buildWoods(k: Kit, face: number, z0: number) {
  const hub = k.secrets;
  const { root } = k;
  const mid = z0 + 0.27;
  /** A flat layer: `deep` behind the front of the wardrobe */
  const x = (deep: number) => face + deep;

  // The dark of the cupboard, as it looks until the shirts are parted
  box(root, C.coal, [0.002, 1.86, 0.47], [x(0.009), 0.12, mid]);

  const woods = group(root, [0, 0, 0], true);
  const night = oklch(0.3, 0.09, 268);
  const snow = oklch(0.94, 0.025, 235);
  const pine = oklch(0.4, 0.09, 165);
  const lit = { glow: true };
  box(woods, night, [0.0006, 1.86, 0.47], [x(0.007), 0.12, mid], lit);
  // A far hill and the near ground
  box(
    woods,
    oklch(0.62, 0.06, 250),
    [0.0006, 0.5, 0.47],
    [x(0.0066), 0.12, mid],
    {
      glow: true,
      r: 0,
    }
  );
  box(woods, snow, [0.0006, 0.34, 0.47], [x(0.0062), 0.12, mid], lit);
  // Two pines, each three tiers with snow along the top of every one
  const tree = (z: number, foot: number, size: number) => {
    box(
      woods,
      C.woodDark,
      [0.0006, 0.12 * size, 0.022 * size],
      [x(0.0054), foot, z],
      lit
    );
    [0.19, 0.14, 0.085].forEach((wide, i) => {
      const y = foot + (0.1 + i * 0.15) * size;
      box(
        woods,
        pine,
        [0.0006, 0.17 * size, wide * size],
        [x(0.0054), y, z],
        lit
      );
      box(
        woods,
        snow,
        [0.0006, 0.028 * size, wide * size * 0.86],
        [x(0.005), y + 0.142 * size, z],
        lit
      );
    });
  };
  tree(z0 + 0.13, 0.4, 1.25);
  tree(z0 + 0.43, 0.5, 0.8);
  // The lamp post, its light and the glow round it
  const post = z0 + 0.3;
  for (const [r, ink] of [
    [0.13, oklch(0.4, 0.09, 300)],
    [0.085, oklch(0.56, 0.11, 60)],
  ] as const) {
    cyl(woods, ink, [r, r, 0.0006], [0, 0, 0], {
      glow: true,
      rot: [0, 0, TURN],
    }).position.set(x(0.0046), 1.3, post);
  }
  box(woods, C.black, [0.0006, 0.9, 0.014], [x(0.0042), 0.36, post], lit);
  box(woods, C.black, [0.0006, 0.016, 0.07], [x(0.0042), 1.25, post], lit);
  box(woods, INK.amber, [0.0006, 0.085, 0.05], [x(0.0041), 1.266, post], lit);
  box(woods, C.black, [0.0006, 0.02, 0.064], [x(0.0041), 1.35, post], lit);
  // The snow, coming down
  const white = new MeshBasicMaterial({ color: snow });
  const flake = new SphereGeometry(0.007, 8, 6);
  const flakes: { mesh: Mesh; z: number; from: number; pace: number }[] =
    Array.from({ length: 16 }, (_, i) => {
      const mesh = plain(woods, flake, white, [x(0.0034), 1, mid]);
      mesh.scale.x = 0.05;
      return {
        mesh,
        z: z0 + 0.06 + hash(i * 3.1) * 0.42,
        from: hash(i * 7.7),
        pace: 0.1 + 0.08 * hash(i * 1.3),
      };
    });
  woods.visible = false;

  // The shirts: each its own piece, so they can be pushed apart
  const rail = group(root, [0, 0, 0], true);
  box(rail, C.grey, [0.002, 0.014, 0.44], [x(0.003), 1.84, mid]);
  const inks = [C.black, INK.indigo, C.cream, C.teal, C.black, INK.pink];
  const shirts = inks.map((ink, i) => {
    const home = z0 + 0.09 + i * 0.072;
    const aside = i < 3 ? z0 + 0.052 + i * 0.017 : z0 + 0.488 - (5 - i) * 0.017;
    const shirt = group(rail, [x(0.0014 - i * 0.0002), 1.2, home], true);
    box(shirt, ink, [0.002, 0.62, 0.058], [0, 0, 0], { r: 0.001 });
    return { shirt, home, aside };
  });
  k.add("shirts", rail, {
    collect: false,
    fixed: true,
    hit: [0.04, 1.8, 0.46],
    hitAt: [face - 0.08, 1.05, mid],
    top: 2.2,
    zoom: 2,
    dur: 0.9,
    ...swinger(
      (open) => {
        woods.visible = open > 0.01;
        for (const { shirt, home, aside } of shirts) {
          shirt.position.z = home + (aside - home) * open;
        }
      },
      "rustle",
      "rustle"
    ),
  });
  hub.presses.push((id) => {
    if (id === "shirts") {
      hub.found("woods");
    }
  });
  k.idles.push((time) => {
    if (!woods.visible) {
      return;
    }
    for (const f of flakes) {
      const fall = (f.from + time * f.pace) % 1;
      f.mesh.position.y = 1.95 - fall * 1.75;
      f.mesh.position.z = f.z + Math.sin(time * 1.1 + f.from * 9) * 0.018;
    }
  });

  // The shirts can only be pressed while the door is out of their way: with
  // it shut, the part that takes the press is off the pointer's layer
  const press = k.actors.find((a) => a.id === "shirts")?.hit;
  const reach = (open: number) => {
    press?.layers.set(open > 0.85 ? PRESSED : UNSEEN);
  };
  reach(0);
  return reach;
}
