import { Euler, type Matrix4, Quaternion, Vector3 } from "three";

/* Confetti: scraps that start high up, then fall, spin and sway. The room
   throws it for the last find and the end of a live event; the confetti
   component throws the same scraps over any box. */

/** One scrap of confetti */
export interface Bit {
  x: number;
  z: number;
  y: number;
  fall: number;
  spin: number;
  sway: number;
}

/** Where scraps may start: across `w` from `x`, back `d` from `z`, and
    between `y` and `y + high` up */
export interface BitArea {
  x: number;
  w: number;
  z: number;
  d: number;
  y: number;
  high: number;
}

/** A scrap somewhere in the area, with its own speed, spin and sway */
export function makeBit(a: BitArea): Bit {
  return {
    x: a.x + Math.random() * a.w,
    z: a.z + Math.random() * a.d,
    y: a.y + Math.random() * a.high,
    fall: 0.9 + Math.random() * 0.9,
    spin: 2 + Math.random() * 5,
    sway: Math.random() * 6,
  };
}

const turn = new Euler();
const quat = new Quaternion();
const pos = new Vector3();
const scl = new Vector3();

/** Scrap `i`, `t` seconds after it was thrown, as a matrix: gone once it
    is down past `floor` */
export function placeBit(
  b: Bit,
  i: number,
  t: number,
  out: Matrix4,
  floor = 0.02
) {
  const y = b.y - t * b.fall;
  turn.set(t * b.spin, t * b.spin * 0.7 + i, b.sway);
  quat.setFromEuler(turn);
  pos.set(b.x + Math.sin(t * 1.3 + b.sway) * 0.18, y, b.z);
  scl.setScalar(y < floor ? 0.001 : 1);
  return out.compose(pos, quat, scl);
}
