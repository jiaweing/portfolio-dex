/* What the estate outside the window shares: the home view it is
   composed for, the scatter, and the pieces it is built of. */

import type { Color, Matrix4 } from "three";
import type { Tone } from "./look";

export const DEG = Math.PI / 180;
/* The home view the estate is composed for: the camera 26 degrees round
   and 31 up (HOME_AZ in build.ts, EL in index.ts). Seen through the glass,
   a thing `d` metres behind it stands `HOME_A * d` to the side and
   `HOME_K * d` below where it appears. */
export const HOME_A = Math.tan(26 * DEG);
export const HOME_K = Math.tan(31 * DEG) / Math.cos(26 * DEG);
/** Past these the wall is nearly edge on, and the view stops sliding */
export const A_MAX = 1.6;
export const K_MAX = 1.5;
/** How much of the camera's rise and fall the estate follows. All of it
    would empty the window whenever the camera came down low. */
export const LIFT = 0.5;
export const soft = (a: number) => A_MAX * Math.tanh(a / A_MAX);
export const HOME_A_SOFT = soft(HOME_A);
/** The steepest the view ever looks down, after LIFT */
export const K_LOW = HOME_K + (K_MAX - HOME_K) * LIFT;
/** How far the painted sky turns, in its own units */
export const SKY_TURN = 70;
export const SKY_RISE = 50;
/** As thick as the room's walls (T in build.ts) */
export const WALL = 0.16;

/** The same scatter every time */
export const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43_758.5453;
  return v - Math.floor(v);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------- Shapes ---------- */

/** One thing outside: where it stands and what colour it takes */
export interface Piece {
  m: Matrix4;
  tone: Tone;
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
  at: [number, number, number],
  dims: [number, number, number],
  tone: Tone,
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
