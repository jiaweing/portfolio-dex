import { Group } from "three";
import { clamp, easeInOutCubic, TAU } from "../lib/math";
import { figure } from "../scene/figures/body";
import { GOLD_LOOK, LOOK, type Prop, type Stance } from "../scene/figures/look";
import { repaint, vinyl } from "../scene/figures/paint";
import { goldPlinth, PLINTH_TOP } from "../scene/figures/plinth";
import { type Mats, weld } from "../scene/kit";
import { arc, squash } from "../scene/motion";
import type { Model } from "../stage/model-stage";

/* One of the room's little vinyl figures, out on its own: the classic one
   in his black tee and cargo trousers, or the gold prize on its plinth.
   Pressed, it squashes down and spins round once. */

export type FigureVariant = "classic" | "gold";

export interface FigureOptions {
  variant: FigureVariant;
  pose: Stance;
  holding: Prop;
}

/** Seconds the spin takes */
const SPIN = 0.8;

export function buildFigure(mats: Mats, o: FigureOptions): Model {
  const root = new Group();
  const turn = new Group();
  root.add(turn);
  const holder = new Group();
  holder.userData.own = true;
  turn.add(holder);

  const gold = o.variant === "gold";
  if (gold) {
    // The prize stands a size up on its plinth, as it does in the room
    goldPlinth(holder);
    const statue = figure(holder, GOLD_LOOK, o.pose, o.holding);
    statue.position.y = PLINTH_TOP;
    statue.scale.setScalar(1.35);
  } else {
    figure(holder, LOOK, o.pose, o.holding);
  }
  weld(holder, mats);
  repaint(holder, mats, vinyl(gold));

  let pressedAt = Number.NEGATIVE_INFINITY;
  return {
    object: root,
    idle(time) {
      const p = clamp((time - pressedAt) / SPIN);
      turn.rotation.y = p < 1 ? easeInOutCubic(p) * TAU : 0;
      squash(turn, p < 1 ? arc(p * 2) * 0.18 : 0, 0.5, 1);
    },
    press(time, still) {
      if (still) {
        return 0;
      }
      pressedAt = time;
      return SPIN;
    },
  };
}
