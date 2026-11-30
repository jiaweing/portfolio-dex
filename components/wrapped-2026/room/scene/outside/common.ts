/* What the estate outside the window shares: the home view it is
   composed for, and the pieces it is built of. */

import type { Color, Matrix4 } from "three";
import { lerp } from "@/lib/math";
import { HOME_AZ, HOME_EL } from "../builders/base";
import type { V3 } from "../kit";
import { BULBS, type EstateTone } from "./look";

/* The home view the estate is composed for: the camera 26 degrees round
   and 31 up (HOME_AZ and HOME_EL in builders/base.ts). Seen through the glass,
   a thing `d` metres behind it stands `HOME_A * d` to the side and
   `HOME_K * d` below where it appears. */
export const HOME_A = Math.tan(-HOME_AZ);
export const HOME_K = Math.tan(HOME_EL) / Math.cos(-HOME_AZ);
/** Past these the wall is nearly edge on, and the view stops sliding */
export const A_MAX = 1.6;
export const K_MAX = 1.5;
/** How much of the camera's rise and fall the estate follows. All of it
    would empty the window whenever the camera came down low. */
export const LIFT = 0.5;
export const soft = (a: number) => A_MAX * Math.tanh(a / A_MAX);
export const HOME_A_SOFT = soft(HOME_A);
/** The steepest the view ever looks down, after LIFT */
export const K_LOW = lerp(HOME_K, K_MAX, LIFT);
/** How far the painted sky turns, in its own units */
export const SKY_TURN = 70;
export const SKY_RISE = 50;

/* ---------- Shapes ---------- */

/** One thing outside: where it stands and what colour it takes */
export interface Piece {
  m: Matrix4;
  tone: EstateTone;
  /** How far into the haze, 0 to 1 */
  haze: number;
  /** A painted colour of its own, in place of the tone */
  tint?: Color;
  /** A window: the number decides whether its light is on */
  win?: number;
  /** A light that glows whatever the hour */
  glow?: boolean;
}

/** Puts one piece in its list: where its middle is, its size, its colour */
export type Place = (
  at: V3,
  dims: V3,
  tone: EstateTone,
  haze?: number,
  more?: Partial<Piece>
) => Piece;

/** The glass and the helpers every part of the estate is placed with */
export interface Estate {
  festive: boolean;
  lite: boolean;
  win: { x: number; y: number; w: number; h: number };
  left: number;
  right: number;
  sill: number;
  head: number;
  X: (u: number, d: number) => number;
  Y: (v: number, d: number) => number;
  floorAt: (d: number) => number;
  box: Place;
  ball: Place;
}

/** One fairy light, `i` along its string, in the next colour round */
export const bulb = (place: Place, at: V3, r: number, i: number) =>
  place(at, [r, r, r], "block", 0, {
    tint: BULBS[i % BULBS.length],
    glow: true,
  });
