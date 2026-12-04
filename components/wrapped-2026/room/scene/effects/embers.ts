import { type Color, Quaternion, Vector3 } from "three";
import { clamp, hash } from "@/lib/math";
import { INK, oklch } from "../kit";
import { anyWay, type Cloud } from "../live-event/fx";

/* Embers coming down slowly, still glowing, turning as they fall: what is
   left of the meteor after the room shoots it down, and the ember shower
   component. */

/** The inks of fire: its outside, its middle and its white heart */
export const FIRE = {
  outer: oklch(0.7, 0.21, 42),
  mid: oklch(0.86, 0.17, 84),
  core: oklch(0.985, 0.03, 95),
};

/** What embers glow in as they come down */
export const EMBER_INKS = [FIRE.mid, FIRE.outer, INK.paper3];

export interface EmberFall {
  /** How many */
  n: number;
  /** How wide and how deep the shower is, around its centre */
  wide: number;
  deep: number;
  /** Where they start, and how fast they come down */
  top: number;
  speed: number;
  /** How far each drifts to either side as it falls */
  sway: number;
  size: number;
  /** Seconds in when they start to shrink, and when they are gone */
  fade: [number, number];
  inks: Color[];
  /** Tells one shower from another: each seed falls its own way */
  seed?: number;
}

const UP = new Vector3(0, 1, 0);
const spot = new Vector3();
const way = new Vector3();
const shard = new Vector3();
const quat = new Quaternion();

/** 0 before `from`, 1 after `to`, and a straight line between */
const ramp = (t: number, from: number, to: number) =>
  clamp((t - from) / (to - from));

/** The shower `q` seconds after it began, falling around `centre` */
export function drawEmberFall(
  sparks: Cloud,
  centre: Vector3,
  q: number,
  o: EmberFall
) {
  const seed = o.seed ?? 0;
  for (let n = 0; n < o.n; n++) {
    const i = n + seed;
    spot.set(
      centre.x + (hash(i + 1) - 0.5) * o.wide + Math.sin(q * 1.3 + i) * o.sway,
      o.top - (1.1 + hash(i + 2)) * q * o.speed,
      centre.z + (hash(i + 3) - 0.5) * o.deep
    );
    const size = o.size * (1 - ramp(q, o.fade[0], o.fade[1]));
    shard.set(size, size * 0.5, size * 0.2);
    quat.setFromUnitVectors(UP, anyWay(way, i + q * 0.5));
    sparks.put(spot, shard, o.inks[n % o.inks.length], quat);
  }
}
