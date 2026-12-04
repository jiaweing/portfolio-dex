import type { Object3D } from "three";
import { GOLD, GOLD_DEEP } from "./look";
import { lathe } from "./parts";

/** How tall the plinth is: the gold figure stands this far up */
export const PLINTH_TOP = 0.028;

/** The gold figure's little round plinth, a deep gold base under a bright
    gold top */
export function goldPlinth(parent: Object3D) {
  lathe(
    parent,
    GOLD_DEEP,
    [
      [0, 0],
      [0.054, 0],
      [0.056, 0.003],
      [0.052, 0.02],
      [0.049, 0.022],
      [0, 0.022],
    ],
    [0, 0, 0]
  );
  lathe(
    parent,
    GOLD,
    [
      [0, 0.021],
      [0.049, 0.021],
      [0.05, 0.025],
      [0.047, 0.028],
      [0, PLINTH_TOP],
    ],
    [0, 0, 0]
  );
}
