/* Snow falling outside an opening, in December. */

import { type InstancedMesh, Matrix4 } from "three";
import { hash } from "@/lib/math";
import { flakeAt } from "../effects/snow";
import { type Estate, HOME_A_SOFT, HOME_K, K_LOW } from "./common";
import type { Pieces } from "./pieces";

/** Flakes from just behind the opening to `deep` metres back, falling
    `below` metres past its bottom edge. Returns what moves them each frame
    once the balls are a mesh; nothing at all out of December. */
export function makeSnow(
  e: Estate,
  into: Pieces,
  o: { count: number; deep: number; below: number }
) {
  const { win, head, shift } = e;
  const count = e.festive ? o.count : 0;
  const first = into.balls.length;
  const flakes = Array.from({ length: count }, (_, i) => {
    const d = 0.12 + hash(i + 500) ** 1.5 * (o.deep - 0.12);
    e.ball([0, 0, 0], [0.012, 0.012, 0.012], "snow", d * 0.12);
    return {
      d,
      // Across what the opening can see at that depth, and a little more
      x:
        win.x + (hash(i + 510) - 0.5) * (win.w + 2 * d + 0.6) + HOME_A_SOFT * d,
      y: hash(i + 520),
      fall: 0.05 + hash(i + 530) * 0.06,
      size: 0.009 + hash(i + 540) * 0.009,
      sway: hash(i + 550) * 6.3,
    };
  });
  const m = new Matrix4();
  const at = { x: 0, y: 0 };
  return (time: number, balls: InstancedMesh) => {
    if (count === 0) {
      return;
    }
    flakes.forEach((f, i) => {
      const top = head + 0.1 - HOME_K * f.d * 0.4;
      const drop = win.h + o.below + K_LOW * f.d;
      const { x, y } = flakeAt(f, time, top, drop, at);
      m.makeScale(f.size, f.size, f.size).setPosition(
        x + shift[0],
        y + shift[1],
        -f.d + shift[2]
      );
      balls.setMatrixAt(first + i, m);
    });
    balls.instanceMatrix.needsUpdate = true;
  };
}
