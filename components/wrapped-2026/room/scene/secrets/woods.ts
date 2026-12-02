import { C, type Kit } from "../builders/base";
import { swinger } from "../builders/toys";
import { group } from "../builders/util";
import { box, INK } from "../kit";
import { outdoors } from "../lights-out";
import { buildDeepWoods } from "./woods-deep";

/* Further in. The wardrobe's rail of shirts, and what is behind them. Slide
   the door open and press the shirts: they part to both sides, and at the
   back of the wardrobe there is a wood at night, a lamp post alight in it,
   and snow coming down. The shirts are drawn flat, in layers a hair apart,
   inside the thickness of the door; the wood behind them is real, and goes
   back a long way (woods-deep.ts).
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

  // What is behind them: a real wood, drawn only through the opening
  // (woods-deep.ts). It sits just in front of the dark of the cupboard.
  const beyond = buildDeepWoods(root, x(0.0075), mid);
  const { woods } = beyond;
  // Its own night and its own lamp post, whatever the room's lights do
  outdoors(woods);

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
      "hangers"
    ),
  });
  hub.presses.push((id) => {
    if (id === "shirts") {
      hub.found("woods");
    }
  });
  k.idles.push((time) => {
    if (woods.visible) {
      beyond.tick(time);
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
