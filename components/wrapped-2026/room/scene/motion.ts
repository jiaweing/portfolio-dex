import { clamp } from "@/lib/math";

/* The room's own curves for a reaction, on top of the shared easings in
   lib/math: one that overshoots, and one that goes out and comes back. */

/** Overshoots a little before it settles */
export const easeBack = (t: number) => {
  const c = 1.9;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};

/** 0 to 1 and back to 0 */
export const arc = (t: number) => Math.sin(Math.PI * clamp(t));
