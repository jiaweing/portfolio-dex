import { Box3, Euler, type Object3D, Quaternion, Vector3 } from "three";
import { hash } from "@/lib/math";
import type { LiveStage } from "./types";

/* ---------- Everything loose in the room ---------- */

/** One thing the events can throw about, and where it belongs */
export interface Prop {
  node: Object3D;
  p0: Vector3;
  q0: Quaternion;
  s0: Vector3;
  /** Its middle: what it turns about */
  hub: Vector3;
  /** Stands in the room, not on a wall: it can tumble as well as jump */
  free: boolean;
  /** Roughly how big it is, which decides what goes first */
  bulk: number;
  /** A number of its own, so no two move alike */
  dice: number;
}

/** The loose things, remembered when an event starts and put back exactly
    when it ends */
export function createProps(s: LiveStage) {
  let list: Prop[] = [];
  const box = new Box3();
  const size = new Vector3();
  const turn = new Euler();
  const quat = new Quaternion();

  const bulkOf = (node: Object3D) => {
    box.setFromObject(node);
    return box.isEmpty() ? 0.1 : box.getSize(size).length();
  };

  return {
    get list() {
      return list;
    },
    capture() {
      list = s.actors
        .filter((a) => a.id !== "curtains")
        .map((a, i) => ({
          node: a.root,
          p0: a.root.position.clone().setY(a.baseY),
          q0: a.root.quaternion.clone(),
          s0: a.root.scale.clone(),
          hub: a.focus.clone(),
          free: !a.wall && a.root.parent === s.root,
          bulk: bulkOf(a.root),
          dice: hash(i * 7.3 + 1),
        }));
      // The little figures go too, each about its own tummy
      s.loose().forEach((node, i) => {
        list.push({
          node,
          p0: node.position.clone(),
          q0: node.quaternion.clone(),
          s0: node.scale.clone(),
          hub: node.position.clone().setY(node.position.y + 0.07),
          free: node.parent === s.root,
          bulk: 0.1,
          dice: hash(i * 3.1 + 60),
        });
      });
      // Small things first: they are the first to go
      list.sort((a, b) => a.bulk - b.bulk);
    },
    /** Everything exactly where it was */
    restore() {
      for (const p of list) {
        p.node.position.copy(p.p0);
        p.node.quaternion.copy(p.q0);
        p.node.scale.copy(p.s0);
      }
    },
    forget() {
      list = [];
    },
    /** Home, plus a lift and a tumble about its own middle. `turnBy` is how
        far it has tumbled, 0 for none. */
    place(p: Prop, lift: number, turnBy: number, T: number) {
      if (!p.free || turnBy === 0) {
        p.node.position.copy(p.p0).setY(p.p0.y + lift);
        p.node.quaternion.copy(p.q0);
        return;
      }
      const d = p.dice * 40;
      turn.set(
        Math.sin(T * 0.6 + d) * 0.3 * turnBy,
        Math.sin(T * 0.31 + d * 2) * 0.9 * turnBy,
        Math.cos(T * 0.5 + d) * 0.26 * turnBy
      );
      quat.setFromEuler(turn);
      p.node.position.copy(p.p0).sub(p.hub).applyQuaternion(quat).add(p.hub);
      p.node.position.y += lift;
      p.node.quaternion.copy(quat).multiply(p.q0);
    },
    /** Everything jumps. `hop` is how high the lightest thing is off the
        ground right now, and `rattle` is how hard it all chatters. */
    jolt(hop: number, rattle: number, T: number) {
      for (const p of list) {
        const light = 1 / (1 + p.bulk * 1.4);
        const up =
          light *
          (hop * (0.5 + p.dice) +
            rattle * Math.abs(Math.sin(T * 37 + p.dice * 9)));
        p.node.position.copy(p.p0).setY(p.p0.y + up);
        p.node.quaternion.copy(p.q0);
        p.node.scale.copy(p.s0);
      }
    },
    /** Skipped: everything slides home from wherever it had got to */
    settle(by: number) {
      for (const p of list) {
        p.node.position.lerp(p.p0, by);
        p.node.quaternion.slerp(p.q0, by);
        p.node.scale.lerp(p.s0, by);
      }
    },
    /** Where a spot in the open is, in the thing's own surroundings */
    toLocal(p: Prop, world: Vector3, out: Vector3) {
      out.copy(world);
      p.node.parent?.worldToLocal(out);
      return out;
    },
  };
}

export type Props = ReturnType<typeof createProps>;
