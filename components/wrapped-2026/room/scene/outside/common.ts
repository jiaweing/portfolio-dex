/* What the estate outside the window shares: the home view it is
   composed for, and the pieces it is built of. */

import {
  type Camera,
  type Color,
  type Matrix4,
  type Object3D,
  Quaternion,
  Vector3,
} from "three";
import { lerp } from "@/lib/math";
import { HOME_AZ, HOME_EL, T } from "../builders/base";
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

/** How the view slides past what is outside, for one camera: `a` sideways
    and `k` down for each metre of depth, and the gentler measures the estate
    is drawn to. Things outside are drawn shifted by the difference. */
export interface Slide {
  a: number;
  k: number;
  aSoft: number;
  kSoft: number;
}

const look = new Vector3();
const facing = new Quaternion();

/** Which way this camera looks, as the window wall sees it */
export function slideFor(camera: Camera, wall: Object3D, out: Slide) {
  camera.getWorldDirection(look);
  look.applyQuaternion(wall.getWorldQuaternion(facing).invert());
  // The glass faces +z, into the room: looking out is -z
  const away = Math.max(-look.z, 0.0001);
  out.a = look.x / away;
  out.k = -look.y / away;
  out.aSoft = soft(out.a);
  out.kSoft = lerp(HOME_K, Math.min(out.k, K_MAX), LIFT);
  return out;
}

/** How far back the opening in the wall goes, from the glass to outdoors */
export const OPENING_DEEP = T + 0.07;
/** Where the opening ends, outdoors, on the wall's own z */
export const OPENING_OUT = 0.04 - OPENING_DEEP;
/** The ledge that runs along the outside of the sill, front to back */
export const LEDGE_DEEP = 0.15;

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

/** An opening in a wall: its middle, and its size */
export interface Opening {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The glass and the helpers every part of the estate is placed with */
export interface Estate {
  festive: boolean;
  lite: boolean;
  win: Opening;
  /** How far everything placed through `box` and `ball` is moved: nothing
      for the window, and past the corridor for the doorway */
  shift: V3;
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
