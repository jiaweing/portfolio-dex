import type { Object3D } from "three";
import { easeInOutCubic } from "@/lib/math";
import type { V3 } from "../kit";
import { arc } from "../motion";
import type { Cue } from "../sound/types";
import type { Actor, Kit, WallId } from "./base";
import { group, part } from "./util";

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
  /** Degrees round the room, if the home view shows its back */
  az?: number;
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
    az: o.az,
    dur: o.dur ?? 0.6,
    cue: o.cue,
    react: moves[o.move],
  });
}

/** What stands on a top of `size` at `at`, by where the middle of each
    thing is. Ask once the room is built, when those middles are known. */
export function onTop(k: Kit, id: string, size: V3, at: V3) {
  const [wide, , deep] = size;
  return k.actors.filter(
    ({ id: other, focus }) =>
      other !== id &&
      Math.abs(focus.x - at[0]) < wide / 2 &&
      Math.abs(focus.z - at[2]) < deep / 2 + 0.06 &&
      focus.y > at[1] &&
      focus.y < at[1] + 0.9
  );
}

/** A top that does more than knock, like a standing desk going up. `tap`
    decides what each press is, and `knocks` says whether it was a knock. */
export interface TopPress {
  tap: () => void;
  knocks: () => boolean;
  cue: () => Cue;
}

/** A top that things stand on: a desk, a shelf. A press knocks it, and
    whatever stands on it jumps, the nearest to its middle first. `size` and
    `at` are the top's own, in the room; it comes back to be built into. */
export function top(
  k: Kit,
  id: string,
  parent: Object3D,
  size: V3,
  at: V3,
  wall?: WallId,
  more?: TopPress
) {
  const node = group(parent, at, true);
  const [wide, thick] = size;
  let riders: { actor: Actor; wait: number }[] | undefined;
  /** What stands on it: found on the first knock, when the room is built */
  const standing = () =>
    onTop(k, id, size, at).map((actor) => ({
      actor,
      wait: (0.6 * Math.abs(actor.focus.x - at[0])) / wide,
    }));
  /** Nothing on it is thrown up just now */
  let calm = true;
  k.add(id, node, {
    collect: false,
    fixed: true,
    hit: size,
    hitAt: [0, thick / 2, 0],
    top: thick + 0.3,
    zoom: 1.4,
    wall,
    dur: 0.9,
    tap: more?.tap,
    cue: more?.cue ?? "shelfKnock",
    react: (p) => {
      riders ??= standing();
      const knock = more?.knocks() ?? true;
      if (!(knock || calm)) {
        // A press that is not a knock lands whatever a knock threw up
        for (const { actor } of riders) {
          actor.bump = 0;
        }
      }
      calm = !knock;
      if (!knock) {
        return;
      }
      for (const { actor, wait } of riders) {
        actor.bump = 0.045 * arc(part(p, wait, wait + 0.5));
      }
    },
  });
  return node;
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
