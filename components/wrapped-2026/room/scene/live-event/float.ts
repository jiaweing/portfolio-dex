import {
  InstancedMesh,
  type Object3D,
  OctahedronGeometry,
  type Quaternion,
  type Vector3,
} from "three";
import { easeInOut } from "../kit";
import type { LiveKit } from "./kit";
import { clamp, DEG, DUR, hash, smooth } from "./util";

/** Gravity lets go: everything loose lifts off and settles back */
export function createFloat(k: LiveKit) {
  const { s, fx, saved, m4, quat, turn, pos, scl } = k;

  /* ----- Gravity lets go ----- */

  interface Floater {
    node: Object3D;
    p0: Vector3;
    q0: Quaternion;
    /** Its middle: what it turns about */
    hub: Vector3;
    /** Can turn as well as rise: it stands in the room, not on a wall */
    free: boolean;
    rise: number;
    wait: number;
  }
  let floaters: Floater[] = [];
  let motes: InstancedMesh | undefined;
  const MOTES = 42;
  let floatT = 0;
  let floatOut = 0;

  const floatStart = () => {
    floaters = s.actors
      .filter((a) => !a.wall && a.id !== "curtains")
      .map((a, i) => ({
        node: a.root,
        p0: a.root.position.clone().setY(a.baseY),
        q0: a.root.quaternion.clone(),
        hub: a.focus.clone(),
        free: a.root.parent === s.root,
        rise: 0.32 + hash(i + 3) * 0.7,
        wait: hash(i + 11) * 2.2,
      }));
    // The little figures go up too, each turning about its own tummy
    s.loose().forEach((node, i) => {
      floaters.push({
        node,
        p0: node.position.clone(),
        q0: node.quaternion.clone(),
        hub: node.position.clone().setY(node.position.y + 0.07),
        free: node.parent === s.root,
        rise: 0.45 + hash(i + 71) * 0.6,
        wait: 0.4 + hash(i + 83) * 2,
      });
    });
    if (!motes) {
      motes = new InstancedMesh(
        new OctahedronGeometry(1, 0),
        s.mats.foil,
        MOTES
      );
      motes.frustumCulled = false;
      s.scene.add(motes);
    }
    floatT = 0;
    floatOut = 0;
  };

  const floatStep = (T: number, out: number) => {
    floatT = T;
    floatOut = out;
    const on = smooth(T / 2.5) * (1 - smooth((T - (DUR.float - 3.4)) / 3));
    const amount = on * (1 - easeInOut(out));
    fx.light = 1 - 0.16 * amount;
    fx.glow = 1.5 * amount;
    fx.pace = 1.2;
    if (motes) {
      motes.visible = T >= 0 && amount > 0.01;
      const { x, y, z } = s.centre;
      for (let i = 0; i < MOTES; i++) {
        const up = (hash(i) * 3 + T * (0.12 + hash(i + 7) * 0.2)) % 3;
        pos.set(
          x + (hash(i + 30) - 0.5) * 4,
          y - 1.1 + up,
          z + (hash(i + 60) - 0.5) * 3.1
        );
        turn.set(T + i, T * 0.7 + i, 0);
        quat.setFromEuler(turn);
        scl.setScalar(0.022 * amount * (0.5 + hash(i + 90)));
        motes.setMatrixAt(i, m4.compose(pos, quat, scl));
      }
      motes.instanceMatrix.needsUpdate = true;
    }
    if (out > 0 || T < 0) {
      return;
    }
    const sweep = easeInOut(clamp(T / DUR.float));
    s.goal.az = saved.az + 0.85 * sweep;
    s.goal.el = 25 * DEG;
    s.goal.size = s.fit() * 1.1;
    s.goal.target.copy(s.centre).setY(s.centre.y + 0.42);
  };

  /** Runs after the room has placed its things, so this has the last word */
  const floatLate = () => {
    const T = floatT;
    const skip = 1 - easeInOut(floatOut);
    floaters.forEach((f, i) => {
      const up = smooth((T - f.wait) / 3);
      const down =
        1 - easeInOut(clamp((T - (DUR.float - 4.4) - f.wait * 0.35) / 2.6));
      const e = up * down * skip;
      const lift = f.rise * e + Math.sin(T * 0.9 + i) * 0.05 * e;
      if (!f.free) {
        f.node.position.copy(f.p0).setY(f.p0.y + lift);
        return;
      }
      turn.set(
        Math.sin(T * 0.5 + i) * 0.15 * e,
        Math.sin(T * 0.23 + i * 2) * 0.5 * e,
        Math.cos(T * 0.4 + i) * 0.12 * e
      );
      quat.setFromEuler(turn);
      f.node.position.copy(f.p0).sub(f.hub).applyQuaternion(quat).add(f.hub);
      f.node.position.y += lift;
      f.node.quaternion.copy(quat).multiply(f.q0);
    });
  };

  const floatEnd = () => {
    for (const f of floaters) {
      f.node.position.copy(f.p0);
      f.node.quaternion.copy(f.q0);
    }
    floaters = [];
    if (motes) {
      motes.visible = false;
    }
  };

  return { floatStart, floatStep, floatLate, floatEnd };
}
