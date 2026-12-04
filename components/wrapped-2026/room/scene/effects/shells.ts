import { type Color, Vector3 } from "three";
import { easeOutCubic, hash, TAU } from "@/lib/math";
import { INK } from "../kit";
import { anyWay, type Cloud } from "../live-event/fx";

/* Firework shells: one climbs on a bright head with a short tail, then
   goes off. Its scraps fly out fast, hang, fall and wink out. A ball holds
   a smaller ball in a second ink, a ring goes off as a hoop, and a willow
   drags a tail behind every scrap. The room's New Year and the fireworks
   component both draw their shells with this. */

export type Kind = "ball" | "ring" | "willow";

export interface Shell {
  at: number;
  from: Vector3;
  top: Vector3;
  reach: number;
  n: number;
  size: number;
  inks: Color[];
  kind: Kind;
  /** Seconds it hangs in the air, and how far it has fallen by the end */
  life: number;
  drop: number;
  /** A willow drags a tail of this many behind every scrap */
  tails: number;
  seed: number;
  big: boolean;
}

/** The camera's right, up and toward-it, for laying a ring out flat to it */
export interface Facing {
  right: Vector3;
  up: Vector3;
  dir: Vector3;
}

/** Two inks a shell: the ball, and the smaller one inside it */
export const SHELL_INKS: Color[][] = [
  [INK.amber, INK.paper3],
  [INK.pink, INK.magenta],
  [INK.cyan, INK.paper3],
  [INK.lime, INK.green],
  [INK.magenta, INK.indigo],
  [INK.paper3, INK.amber],
  [INK.indigo, INK.cyan],
];

/** Seconds a shell climbs before it bursts */
export const RISE = 0.9;

const spot = new Vector3();
const way = new Vector3();

/** A shell on its way up: a bright head and a short tail */
export function drawClimb(
  sparks: Cloud,
  T: number,
  sh: Shell,
  inks: [head: Color, tail: Color] = [INK.paper3, INK.amber]
) {
  const q = (T - (sh.at - RISE)) / RISE;
  if (q <= 0 || q >= 1) {
    return;
  }
  for (let j = 0; j < 5; j++) {
    const at = easeOutCubic(Math.max(0, q - j * 0.035));
    spot.copy(sh.from).lerp(sh.top, at);
    spot.x += Math.sin(at * 9 + sh.seed) * 0.06;
    sparks.put(spot, 0.13 * (1 - j / 5), j === 0 ? inks[0] : inks[1]);
  }
}

/** Which way one scrap of a shell goes */
function scatter(sh: Shell, i: number, key: number, face: Facing) {
  if (sh.kind !== "ring") {
    return anyWay(way, key);
  }
  // A hoop, tipped back a little, as the camera sees it
  const a = (i / sh.n) * TAU;
  return way
    .copy(face.right)
    .multiplyScalar(Math.cos(a))
    .addScaledVector(face.up, Math.sin(a) * 0.62)
    .addScaledVector(face.dir, Math.sin(a) * 0.5);
}

/** One scrap of a shell that has gone off, `p` of the way through its
    life: out fast, then hanging, falling and winking out. Every third one
    of a ball belongs to the smaller ball inside it, in the second ink. */
function scrap(
  sparks: Cloud,
  T: number,
  sh: Shell,
  i: number,
  p: number,
  face: Facing
) {
  const key = sh.seed + i * 1.618;
  const inner = sh.kind === "ball" && i % 3 === 0 ? 1 : 0;
  scatter(sh, i, key, face);
  const out = 1 - (1 - p) ** 3.2;
  const far = sh.reach * (1 - 0.48 * inner) * (0.9 + 0.1 * hash(key + 5));
  const dark = p > 0.55 && hash(Math.floor(T * 16) + key) < 0.4;
  // Full size for most of its life, and gone quickly at the end
  const size =
    sh.size * (1 - p ** 2.4) * (dark ? 0.3 : 1) * (0.7 + 0.6 * hash(key + 9));
  for (let tail = 0; tail < sh.tails; tail++) {
    spot.copy(sh.top).addScaledVector(way, far * out * (1 - tail * 0.13));
    spot.y -= sh.drop * p * p * (1 - tail * 0.2);
    sparks.put(spot, size * (1 - tail * 0.3), sh.inks[inner]);
  }
}

/** A shell going off, seen by a camera facing `face` */
export function drawBang(sparks: Cloud, T: number, sh: Shell, face: Facing) {
  const p = (T - sh.at) / sh.life;
  if (p <= 0 || p >= 1) {
    return;
  }
  for (let i = 0; i < sh.n; i++) {
    scrap(sparks, T, sh, i, p, face);
  }
}
