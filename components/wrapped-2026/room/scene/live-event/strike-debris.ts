import { Quaternion, Vector3 } from "three";
import { hash } from "@/lib/math";
import { drawEmberFall, type EmberFall } from "../effects/embers";
import { INK } from "../kit";
import { anyWay, type Cloud } from "./fx";
import { SHIELD } from "./models";
import { BLAST, BREAK, EMBERS, SHELL } from "./strike-plan";

/* What is left lying about in the meteor storm: the panes of the shield
   when it breaks, and the embers that come down after the blast. */

const UP = new Vector3(0, 1, 0);
const spot = new Vector3();
const way = new Vector3();
const shard = new Vector3();
const quat = new Quaternion();

/** The shield breaks: its panes fly off and fall */
export function drawPanes(sparks: Cloud, centre: Vector3, T: number) {
  const p = (T - BREAK) / 1.3;
  if (p <= 0 || p >= 1) {
    return;
  }
  const flew = 1 - (1 - p) ** 3;
  for (let i = 0; i < 56; i++) {
    anyWay(way, i * 1.7 + 3);
    spot.copy(centre).addScaledVector(way, SHELL + 1.9 * flew);
    spot.y -= 2.4 * p * p;
    const size = 0.2 * (1 - p) * (0.5 + hash(i + 8));
    shard.set(size, size * 0.6, size * 0.08);
    quat.setFromUnitVectors(UP, anyWay(way, i * 3.1 + T * 0.7));
    sparks.put(spot, shard, i % 3 === 0 ? INK.paper3 : SHIELD, quat);
  }
}

/** The embers of the big one: high over the room and wide across it */
const FALL: EmberFall = {
  n: 34,
  wide: 11,
  deep: 5,
  top: 6.6,
  speed: 1.5,
  sway: 0.3,
  size: 0.09,
  fade: [3.2, 4.6],
  inks: EMBERS.slice(0, 3),
};

/** What is left of the big one comes down slowly, still glowing */
export function drawEmbers(sparks: Cloud, centre: Vector3, T: number) {
  const q = T - BLAST - 0.5;
  if (q <= 0 || q >= 5) {
    return;
  }
  drawEmberFall(sparks, centre, q, FALL);
}
