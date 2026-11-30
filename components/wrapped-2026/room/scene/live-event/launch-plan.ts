import { Vector3 } from "three";
import { HOME_AZ } from "../builders/base";
import { INK, oklch } from "../kit";
import type { Burst, Shock } from "./fx";
import type { Cue } from "./kit";
import { STONE } from "./models";

/* The launch on paper: when everything happens, where the rocks go by, and
   what goes off when the room rams the last one. launch.ts plays it. */

export const LIFT = 1.8;
export const CUTOFF = 6.3;
export const FIELD = 7.6;
/** When each rock goes by, how high it is, how fast, how deep, how big */
export const ROCKS: [number, number, number, number, number][] = [
  [8.35, 2.9, 10, 1.3, 1.5],
  [9.2, -3, 11.5, -1.3, 1.2],
  [10.05, 3.2, 10.5, 1.6, 1.7],
  [10.9, -3.1, 12, -1, 1.3],
];
/** The room gets out of the way of each, with not much to spare */
export const DODGE: [number, number][] = [
  [FIELD, 0],
  [8.35, -1.5],
  [9.2, 1.4],
  [10.05, -1.3],
  [10.9, 1.2],
  [11.5, 0.15],
  [12.2, 0],
];
export const BRACE = 11.2;
export const RAM = 12.3;
export const WARP = 13.4;
/** The picture goes white here, and comes back over home */
export const WHITE = 16.2;
export const DOWN = 17.75;
export const AZ0 = HOME_AZ;

/** Where the engines are, under the floor, and how wide each burns */
export const NOZZLES: [number, number, number][] = [
  [0.7, 0.7, 0.46],
  [3.7, 0.7, 0.46],
  [0.7, 2.8, 0.46],
  [3.7, 2.8, 0.46],
  [2.2, 1.75, 0.82],
];
/** The underside of the room */
export const UNDER = -0.44;

export const DAY = {
  top: oklch(0.62, 0.14, 245),
  mid: oklch(0.78, 0.1, 225),
  low: oklch(0.92, 0.05, 205),
};
export const SPACE = {
  top: oklch(0.14, 0.05, 280),
  mid: oklch(0.2, 0.08, 275),
  low: oklch(0.29, 0.1, 266),
};
export const JUMP = {
  top: oklch(0.2, 0.12, 300),
  mid: oklch(0.27, 0.15, 285),
  low: oklch(0.34, 0.15, 262),
};
export const SMOKE = [INK.paper3, INK.paper2, INK.paper];
export const RUBBLE = [STONE.dark, STONE.mid, STONE.light];
/** How big the one it rams is */
export const BIG = 3.3;

export const CUES: Cue[] = [
  { at: 0, say: "Ignition", sfx: "ignite" },
  { at: LIFT, say: "Liftoff", sfx: "rumble" },
  { at: FIELD, say: "Asteroids", sfx: "alarm" },
  ...ROCKS.map(([at]) => ({ at: at - 0.15, sfx: "whoosh" as const })),
  { at: BRACE, say: "Brace" },
  { at: RAM, sfx: "boom" },
  { at: WARP, say: "Warp", sfx: "warp" },
  { at: WHITE + 0.3, sfx: "ignite" },
  { at: DOWN, say: "Touchdown", sfx: "land" },
];

/** The last rock, in pieces */
export function planBlasts(from: Vector3): Burst[] {
  return [
    {
      at: RAM,
      life: 2.2,
      from,
      n: 96,
      reach: 10,
      size: 0.85,
      inks: [...RUBBLE, STONE.mid, INK.amber],
      seed: 9,
      shard: true,
    },
    {
      at: RAM,
      life: 1.4,
      from,
      n: 56,
      reach: 12,
      size: 0.3,
      inks: [INK.paper3, INK.amber, INK.cyan],
      seed: 400,
    },
  ];
}

/** Two rings off the ram, and one of dust along the ground on landing */
export function planShocks(ram: Vector3, centre: Vector3): Shock[] {
  return [
    { at: RAM, life: 1, from: ram, r0: 0.5, r1: 9, ink: INK.paper3 },
    { at: RAM + 0.14, life: 1.1, from: ram, r0: 0.4, r1: 6.5, ink: INK.amber },
    {
      at: DOWN,
      life: 1.2,
      from: new Vector3(centre.x, UNDER + 0.03, centre.z),
      r0: 1.6,
      r1: 7.5,
      ink: INK.paper2,
      flat: true,
    },
  ];
}
