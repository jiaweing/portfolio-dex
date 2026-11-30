import { C, type Kit, W } from "../builders/base";
import { toy } from "../builders/toys";
import { group } from "../builders/util";
import { ball, cyl, oklch } from "../kit";

/* The rubber duck. Every programmer keeps one to explain the bug to. This
   one sits on top of the wardrobe, tucked in behind the elephant, where the
   room has to be turned round before it shows. A press squeaks it. */

export function buildDuck(k: Kit) {
  const hub = k.secrets;
  const beak = oklch(0.72, 0.18, 52);
  // Facing the wall behind it, which is the way it is seen from
  const duck = group(k.root, [W - 0.165, 2.1, 0.925], true);
  duck.rotation.y = -0.5;
  ball(duck, C.yellow, 0.036, [0, 0.03, 0], { squash: [1.2, 0.85, 1] });
  ball(duck, C.yellow, 0.016, [-0.04, 0.044, 0], { squash: [1, 0.8, 0.9] });
  ball(duck, C.yellow, 0.025, [0.022, 0.07, 0]);
  cyl(duck, beak, [0.006, 0.011, 0.02], [0, 0, 0], {
    rot: [0, 0, -Math.PI / 2],
  }).position.set(0.05, 0.066, 0);
  for (const side of [-1, 1]) {
    ball(duck, C.black, 0.0042, [0.038, 0.078, side * 0.013]);
    ball(duck, C.yellow, 0.014, [-0.004, 0.036, side * 0.03], {
      squash: [1.5, 0.9, 0.5],
    });
  }
  toy(k, "duck", duck, {
    hit: [0.13, 0.13, 0.13],
    hitAt: [0, 0.05, 0],
    move: "spin",
    cue: "squeak",
    dur: 0.7,
  });
  hub.presses.push((id) => {
    if (id === "duck") {
      hub.found("duck");
    }
  });
}
