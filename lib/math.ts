/* Small number helpers used across the site. One copy of each lives here, so
   a component never writes its own clamp, lerp or easing again. */

/** Multiply degrees by this to get radians */
export const DEG = Math.PI / 180;

/** Keeps n between lo and hi, 0 to 1 unless told otherwise */
export const clamp = (n: number, lo = 0, hi = 1) =>
  Math.min(hi, Math.max(lo, n));

/** From a to b as t goes from 0 to 1 */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 0 to 1 with a soft start and a soft end */
export const smoothstep = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};

/** The same scatter every time: a number from 0 to 1 for each n */
export const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43_758.5453;
  return v - Math.floor(v);
};

/** The same angle as `to`, on the turn nearest to `from` */
export const nearestAngle = (to: number, from: number) =>
  from + Math.atan2(Math.sin(to - from), Math.cos(to - from));

export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

/** Fast at first, then it settles */
export const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;

/** A seeded generator (Lehmer's, as Park and Miller tuned it): the same run
    of numbers from 0 to 1 for the same seed, on the server and in the
    browser */
export function lehmer(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16_807) % 2_147_483_647;
    return s / 2_147_483_647;
  };
}
