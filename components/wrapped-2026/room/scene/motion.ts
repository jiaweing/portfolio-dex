import type { Object3D } from "three";
import { clamp, lerp } from "@/lib/math";

/* How the room's things move, on top of the shared easings in lib/math: a
   curve that overshoots, one that goes out and comes back, the ease toward
   a setting frame by frame, and the squash of something soft when it is
   pressed. */

/** Overshoots a little before it settles */
export const easeBack = (t: number) => {
  const c = 1.9;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};

/** 0 to 1 and back to 0 */
export const arc = (t: number) => Math.sin(Math.PI * clamp(t));

/** Moves `from` toward `want` at `rate` a second over a frame `dt` seconds
    long. With motion turned off the room passes no time (`dt` of 0), and
    it is there at once. */
export const approach = (
  from: number,
  want: number,
  dt: number,
  rate: number
) => (dt === 0 ? want : lerp(from, want, Math.min(1, dt * rate)));

/** Squashes something soft by `q`, 0 to 1: it spreads `wide` and drops
    `flat` */
export function squash(node: Object3D, q: number, wide: number, flat: number) {
  node.scale.set(1 + wide * q, 1 - flat * q, 1 + wide * q);
}
