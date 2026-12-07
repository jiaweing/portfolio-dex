import { clamp } from "@/lib/math";
import type { LiveName } from "../../live";

/* The events' clock: how long the countdown, each event and the wind-up
   last, and the curves the events are timed with. */

/** The countdown before anything happens: three, two, one */
export const WARN = 3.4;
export const OUTRO = 1.2;
export const DUR: Record<LiveName, number> = {
  strike: 20,
  launch: 21,
  rift: 17,
  whale: 19,
  float: 16,
  drift: 17,
  newyear: 16,
};

/** 0 before `from`, 1 after `to`, and a straight line between */
export const ramp = (t: number, from: number, to: number) =>
  clamp((t - from) / (to - from));

/** A knock that starts at `at` and dies away over `len` seconds */
export const knock = (t: number, at: number, len: number) => {
  const p = (t - at) / len;
  return p < 0 || p > 1 ? 0 : (1 - p) ** 2;
};

/** Up and back down again between `from` and `to` */
export const bump = (t: number, from: number, to: number) =>
  Math.sin(ramp(t, from, to) * Math.PI);

/** A smooth path through timed points, with no overshoot to speak of */
export function track(keys: [number, number][], t: number) {
  const n = keys.length - 1;
  if (t <= keys[0][0]) {
    return keys[0][1];
  }
  if (t >= keys[n][0]) {
    return keys[n][1];
  }
  let i = 0;
  while (t > keys[i + 1][0]) {
    i++;
  }
  const slope = (j: number) => {
    const a = keys[Math.max(0, j - 1)];
    const b = keys[Math.min(n, j + 1)];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  const [t0, p0] = keys[i];
  const [t1, p1] = keys[i + 1];
  const h = t1 - t0;
  const u = (t - t0) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    (2 * u3 - 3 * u2 + 1) * p0 +
    (u3 - 2 * u2 + u) * slope(i) * h +
    (-2 * u3 + 3 * u2) * p1 +
    (u3 - u2) * slope(i + 1) * h
  );
}
