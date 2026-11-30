import type { Object3D } from "three";
import { easeInOutCubic } from "@/lib/math";
import type { V3 } from "../kit";
import { arc } from "../motion";
import type { Cue } from "../sound/types";
import type { Kit, WallId } from "./base";
import { part } from "./util";

/* Everything in the room answers a press. The finds have their own little
   shows; the rest are toys, and most of them move in one of a few plain
   ways. A toy is its own piece of the room, so it can move on its own. */

/** How a plain thing answers a press.
    - hop: up, down, and a squash as it lands
    - jump: up and down, for things not built round their own foot
    - rock: tips side to side and settles
    - sway: leans about, like something on a stem
    - swing: swings on the wall it hangs on
    - press: pushed down flat and let go
    - spin: up, once round, and down
    - scoot: darts the way its nose points, and back */
export type Move =
  | "hop"
  | "jump"
  | "rock"
  | "sway"
  | "swing"
  | "press"
  | "spin"
  | "scoot";

export interface Toy {
  /** Size and centre of the part you can press, in its own space */
  hit: V3;
  hitAt: V3;
  move: Move;
  /** More or less of the move than usual: 1 is usual */
  much?: number;
  cue?: Cue;
  /** Seconds the move lasts */
  dur?: number;
  zoom?: number;
  wall?: WallId;
}

/** Makes `node` a toy: something that can be pressed and moves when it is.
    `node` must sit on its own foot for the moves that turn or squash it. */
export function toy(k: Kit, id: string, node: Object3D, o: Toy) {
  node.userData.own = true;
  const turn = node.rotation.clone();
  const at = node.position.clone();
  const much = o.much ?? 1;
  const moves: Record<Move, (p: number) => void> = {
    hop: (p) => {
      node.position.y += 0.07 * much * arc(part(p, 0, 0.75));
      const land = arc(part(p, 0.75, 1));
      node.scale.set(1 + 0.08 * land, 1 - 0.14 * land, 1 + 0.08 * land);
    },
    jump: (p) => {
      node.position.y += 0.05 * much * arc(part(p, 0, 0.6));
      node.position.y += 0.015 * much * arc(part(p, 0.6, 1));
    },
    rock: (p) => {
      node.rotation.z =
        turn.z + Math.sin(p * Math.PI * 5) * 0.16 * much * (1 - p);
    },
    sway: (p) => {
      const lean = Math.sin(p * Math.PI * 4) * 0.14 * much * (1 - p);
      node.rotation.x = turn.x + lean;
      node.rotation.z = turn.z + lean * 0.6;
    },
    swing: (p) => {
      node.rotation.x =
        turn.x + Math.sin(p * Math.PI * 5) * 0.2 * much * (1 - p);
    },
    press: (p) => {
      node.scale.y = 1 - 0.3 * much * arc(part(p, 0, 0.6));
    },
    spin: (p) => {
      node.position.y += 0.09 * much * arc(p);
      node.rotation.y =
        p < 1 ? turn.y + easeInOutCubic(p) * Math.PI * 2 : turn.y;
    },
    scoot: (p) => {
      // Its nose points along its own -z
      const far = 0.05 * much * arc(part(p, 0, 0.7));
      const wag = Math.sin(p * Math.PI * 6) * 0.12 * (1 - p);
      node.position.x = at.x - Math.sin(turn.y) * far;
      node.position.z = at.z - Math.cos(turn.y) * far;
      node.rotation.y = turn.y + wag;
    },
  };
  k.add(id, node, {
    collect: false,
    hit: o.hit,
    hitAt: o.hitAt,
    top: o.hitAt[1] + o.hit[1] / 2 + 0.08,
    zoom: o.zoom ?? 1.5,
    wall: o.wall,
    dur: o.dur ?? 0.6,
    cue: o.cue,
    react: moves[o.move],
  });
}

/** Something that a press opens and the next press shuts: a door, a lid.
    `set` puts it `open` of the way, 0 to 1. Returns what `add` needs. */
export function swinger(set: (open: number) => void, shut: Cue, opened: Cue) {
  let open = false;
  let from = 0;
  return {
    tap: () => {
      from = open ? 1 : 0;
      open = !open;
    },
    cue: () => (open ? opened : shut),
    react: (p: number) => {
      const to = open ? 1 : 0;
      set(from + (to - from) * easeInOutCubic(p));
    },
  };
}
