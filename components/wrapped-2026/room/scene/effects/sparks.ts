import { Euler, type Matrix4, Quaternion, Vector3 } from "three";
import { easeOutCubic } from "@/lib/math";

/* The burst of foil sparks when a figure is picked up: a ring of little
   gems thrown out and up, shrinking as they drop. */

/** Which way each spark goes: round in a ring, some of them higher */
export function sparkWays(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return new Vector3(
      Math.cos(a),
      0.5 + (i % 3) * 0.35,
      Math.sin(a)
    ).normalize();
  });
}

const turn = new Euler();
const quat = new Quaternion();
const pos = new Vector3();
const scl = new Vector3();

/** Spark `i`, `p` of the way through the burst (0 to 1), as a matrix.
    `time` turns it; `scale` makes the whole burst bigger. */
export function placeSpark(
  from: Vector3,
  way: Vector3,
  i: number,
  p: number,
  time: number,
  out: Matrix4,
  scale = 1
) {
  const reach = 0.2 * easeOutCubic(p) * scale;
  pos.copy(from).addScaledVector(way, reach);
  pos.y -= 0.12 * p * p * scale;
  turn.set(time * 6 + i, time * 4, 0);
  quat.setFromEuler(turn);
  scl.setScalar(Math.max(0.0005, 0.014 * (1 - p)) * scale);
  return out.compose(pos, quat, scl);
}
