import { Quaternion, Vector3 } from "three";
import { hash } from "@/lib/math";
import { INK } from "../kit";
import { anyWay, type Cloud } from "./fx";
import { SHIELD } from "./models";
import { BLAST, BREAK, EMBERS, SHELL } from "./strike-plan";
import { ramp } from "./timing";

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

/** What is left of the big one comes down slowly, still glowing */
export function drawEmbers(sparks: Cloud, centre: Vector3, T: number) {
  const q = T - BLAST - 0.5;
  if (q <= 0 || q >= 5) {
    return;
  }
  for (let i = 0; i < 34; i++) {
    spot.set(
      centre.x + (hash(i + 1) - 0.5) * 11 + Math.sin(q * 1.3 + i) * 0.3,
      6.6 - (1.1 + hash(i + 2)) * q * 1.5,
      centre.z + (hash(i + 3) - 0.5) * 5
    );
    const size = 0.09 * (1 - ramp(q, 3.2, 4.6));
    shard.set(size, size * 0.5, size * 0.2);
    quat.setFromUnitVectors(UP, anyWay(way, i + q * 0.5));
    sparks.put(spot, shard, EMBERS[i % 3], quat);
  }
}
