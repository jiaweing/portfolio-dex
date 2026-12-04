import { Vector3 } from "three";
import { hash } from "@/lib/math";
import { HOME_AZ } from "../builders/base";
import { FIRE } from "../effects/embers";
import { INK, oklch } from "../kit";
import type { Burst, Shock } from "./fx";
import type { Cue } from "./kit";
import { ROCK, SHIELD } from "./models";

/* The meteor storm on paper: when everything happens, where each rock lands,
   and what goes off when it does. strike.ts plays it. */

/** When each of the nine lands on the shield */
export const HITS = [2.5, 3.5, 4.3, 5.0, 5.6, 6.1, 6.5, 6.85, 7.15];
/** Where on the shield, as seen from the wide shot: across, up, toward us */
const SPOTS: [number, number, number][] = [
  [0.55, 0.6, 0.58],
  [-0.2, 0.8, 0.56],
  [0.85, 0.2, 0.49],
  [0.2, 0.9, 0.39],
  [-0.1, 0.95, 0.3],
  [0.7, 0.65, 0.3],
  [0, 0.6, 0.8],
  [0.45, 0.3, 0.84],
  [-0.35, 0.85, 0.4],
];
/** How long a rock is in the air, and how far off it starts */
export const FLY = 0.85;
export const FAR = 13;
/** How big the shield is, from the middle of the room */
export const SHELL = 3.45;
export const UP_AT = 1.2;
export const BREAK = 7.45;
export const COMES = 7.8;
export const CHARGE = 10.3;
export const FIRE_AT = 12;
export const BLAST = 14;
export const AZ0 = HOME_AZ + 0.1;

export const SKY = {
  top: oklch(0.2, 0.08, 285),
  mid: oklch(0.38, 0.15, 335),
  low: oklch(0.7, 0.17, 50),
};
export const EMBERS = [FIRE.mid, FIRE.outer, INK.paper3, ROCK.mid];

export const CUES: Cue[] = [
  { at: 0, say: "Incoming", sfx: "rumble" },
  { at: UP_AT, say: "Shields up", sfx: "shield" },
  ...HITS.map((at) => ({ at, sfx: "hit" as const })),
  { at: BREAK, say: "Shield down", sfx: "shatter" },
  { at: COMES + 0.6, sfx: "rumble" },
  { at: CHARGE, say: "Charging", sfx: "charge" },
  { at: FIRE_AT, say: "Fire", sfx: "laser" },
  { at: BLAST, sfx: "boom" },
];

export interface Hit {
  at: number;
  /** Straight out of the shield where it lands */
  out: Vector3;
  point: Vector3;
  travel: Vector3;
  size: number;
  burst: Burst;
  ripple: Shock;
}

/** The nine, laid out for a camera whose screen runs along right and up */
export function planHits(
  centre: Vector3,
  right: Vector3,
  up: Vector3,
  dir: Vector3
): Hit[] {
  // They all come down out of the top right, give or take
  const base = new Vector3()
    .addScaledVector(right, -0.72)
    .addScaledVector(up, -0.69)
    .normalize();
  return HITS.map((at, i) => {
    const [a, b, c] = SPOTS[i];
    const out = new Vector3()
      .addScaledVector(right, a)
      .addScaledVector(up, b)
      .addScaledVector(dir, c)
      .normalize();
    const point = centre.clone().addScaledVector(out, SHELL);
    return {
      at,
      out,
      point,
      travel: base
        .clone()
        .multiplyScalar(0.75)
        .addScaledVector(out, -0.5)
        .normalize(),
      size: 0.42 + 0.26 * hash(i + 3),
      burst: {
        at,
        life: 0.9,
        from: point,
        n: 16,
        reach: 1.7,
        size: 0.14,
        drop: 0.8,
        inks: EMBERS,
        seed: i * 31,
        shard: true,
      },
      ripple: {
        at,
        life: 0.7,
        from: point,
        r0: 0.15,
        r1: 1.8,
        ink: SHIELD,
        face: out,
      },
    };
  });
}

/** The big one going up: rock, sparks, and a second pop a moment after */
export function planBlasts(from: Vector3): Burst[] {
  return [
    {
      at: BLAST,
      life: 2.4,
      from,
      n: 96,
      reach: 10,
      size: 0.85,
      drop: 3.6,
      inks: [ROCK.dark, ROCK.mid, ROCK.light, ROCK.hot, FIRE.outer],
      seed: 5,
      shard: true,
    },
    {
      at: BLAST,
      life: 1.5,
      from,
      n: 60,
      reach: 12,
      size: 0.3,
      inks: [FIRE.core, FIRE.mid, INK.pink, INK.paper3],
      seed: 300,
    },
    {
      at: BLAST + 0.18,
      life: 1.3,
      from,
      n: 36,
      reach: 6.5,
      size: 0.5,
      inks: [FIRE.mid, FIRE.outer],
      seed: 600,
    },
  ];
}

/** Every ring: the shield going up and coming down, the beam, the blast */
export function planShocks(
  centre: Vector3,
  muzzle: Vector3,
  blast: Vector3
): Shock[] {
  return [
    {
      at: UP_AT,
      life: 0.8,
      from: centre,
      r0: 0.5,
      r1: SHELL * 1.15,
      ink: SHIELD,
    },
    {
      at: BREAK,
      life: 0.8,
      from: centre,
      r0: SHELL,
      r1: SHELL * 1.6,
      ink: SHIELD,
    },
    {
      at: FIRE_AT,
      life: 0.5,
      from: muzzle,
      r0: 0.2,
      r1: 2.4,
      ink: INK.paper3,
      flat: true,
    },
    { at: BLAST, life: 1.1, from: blast, r0: 0.6, r1: 11, ink: INK.paper3 },
    {
      at: BLAST + 0.12,
      life: 1.2,
      from: blast,
      r0: 0.4,
      r1: 8.5,
      ink: FIRE.mid,
    },
    {
      at: BLAST + 0.3,
      life: 1.3,
      from: blast,
      r0: 0.3,
      r1: 6.5,
      ink: INK.pink,
    },
  ];
}
