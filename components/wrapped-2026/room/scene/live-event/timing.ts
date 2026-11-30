import { smoothstep } from "@/lib/math";
import type { LiveName } from "../../live";

/* The events' clock: how long the warning, each event and the wind-up
   last, and the smooth curves the events are timed with. */

export const WARN = 3.2;
export const OUTRO = 1.5;
export const DUR: Record<LiveName, number> = {
  whale: 26,
  float: 23,
  drift: 25,
};
/** The lights dip a few times, well apart, never a flicker */
export const DIPS = [0.5, 1.3, 2.2, 2.75];

/** Up from 0 to 1 over the first `rise` seconds, and back down to 0 over
    `fall` seconds from `until` */
export const fade = (T: number, rise: number, until: number, fall: number) =>
  smoothstep(T / rise) * (1 - smoothstep((T - until) / fall));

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
