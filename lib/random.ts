// biome-ignore-all lint/suspicious/noBitwiseOperators: Mulberry32 is built from 32 bit integer mixing
/* Seeded random numbers, so something random can be replayed exactly. */

/** A source of numbers from 0 (included) to 1 (excluded) */
export type Rnd = () => number;

/** Mulberry32: a small, fast seeded random source. The seed is taken as an
    unsigned 32 bit integer, so 0 and 2^32 give the same run. */
export function mulberry32(seed: number): Rnd {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d_2b_79_f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** A seeded generator (Lehmer's, as Park and Miller tuned it): the same run
    of numbers from 0 to 1 for the same seed, on the server and in the
    browser */
export function lehmer(seed: number): Rnd {
  let s = seed;
  return () => {
    s = (s * 16_807) % 2_147_483_647;
    return s / 2_147_483_647;
  };
}
