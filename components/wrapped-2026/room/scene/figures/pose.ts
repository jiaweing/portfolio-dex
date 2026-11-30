import type { Rnd } from "@/lib/random";
import type { Way } from "./hides";

/** The seed for this visit, a whole number from 1: ?figures=<n> pins it, so
    the same poses show every time, otherwise it is new each load */
export function visitSeed() {
  if (typeof window !== "undefined") {
    const pinned = Number(
      new URLSearchParams(window.location.search).get("figures")
    );
    if (Number.isFinite(pinned) && pinned > 0) {
      // biome-ignore lint/suspicious/noBitwiseOperators: as a 32 bit seed, never 0
      return pinned >>> 0 || 1;
    }
  }
  return Math.floor(Math.random() * 1e9) + 1;
}

/** A figure's slouch: a whole-body lean from the feet, the upper body
    settling a little from the hips, and the head tipped to one side */
export interface Slouch {
  yaw: number;
  roll: number;
  pitch: number;
  lift: number;
  body: [number, number];
  nod: [number, number];
}

export function slouch(way: Way, rand: Rnd, swing: number): Slouch {
  const pm = (n: number) => (rand() * 2 - 1) * n;
  const s: Slouch = {
    yaw: pm(swing),
    roll: pm(0.05),
    pitch: pm(0.04),
    lift: 0,
    body: [pm(0.1), pm(0.12)],
    nod: [pm(0.14), (rand() < 0.5 ? -1 : 1) * (0.1 + rand() * 0.18)],
  };
  if (way.pose === "sit") {
    // Leaning back a little, head up
    s.body[0] = -0.06 - rand() * 0.12;
  }
  if (way.pose === "perch") {
    // Upright on its edge, so the feet stay clear of what it sits on
    s.roll = 0;
    s.pitch = 0;
    s.body[0] = -0.02 - rand() * 0.07;
  }
  if (way.peek) {
    // Leans out from the feet, so the head and shoulders come round the edge
    s.roll = way.peek * (0.24 + rand() * 0.08);
    s.nod[1] = -way.peek * (0.2 + rand() * 0.1);
  }
  if (way.lie) {
    // On its side with the head a little up, as if dozing on its arm
    s.roll = way.lie * 1.32;
    s.pitch = 0;
    s.lift = 0.013;
    s.body = [0, 0];
    s.nod = [0.1, way.lie * -0.38];
  }
  return s;
}
