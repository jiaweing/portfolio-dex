import {
  DoubleSide,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
} from "three";
import { type Bit, makeBit, placeBit } from "../scene/effects/confetti";
import { INK_LIST } from "../scene/kit";
import type { Effect, EffectKit } from "../stage/effect-stage";
import { inksOf } from "../stage/inks";

/* The room's confetti over any box: scraps of paper that start above its
   top edge, then fall, spin and sway, in the seven inks. */

export interface ConfettiOptions {
  /** Scraps a throw */
  count: number;
  colors?: readonly string[];
}

export interface ConfettiEffect extends Effect {
  /** Throws a handful from above the top edge */
  fire: (time: number) => void;
}

interface Throw {
  at: number;
  bits: Bit[];
  /** Seconds until the last scrap is down past the bottom edge */
  lasts: number;
}

/** Throws that can be in the air at once */
const THROWS = 4;
/** A scrap is gone once it is this far under the bottom edge */
const FLOOR = -0.15;

export function createConfetti(
  { scene, view }: EffectKit,
  o: ConfettiOptions
): ConfettiEffect {
  const inks = inksOf(o.colors, INK_LIST);
  const mesh = new InstancedMesh(
    new PlaneGeometry(0.07, 0.12),
    new MeshBasicMaterial({ side: DoubleSide }),
    o.count * THROWS
  );
  mesh.frustumCulled = false;
  mesh.count = 0;
  scene.add(mesh);
  const matrix = new Matrix4();
  let throws: Throw[] = [];

  return {
    fire(time) {
      const area = {
        x: -view.w / 2,
        w: view.w,
        z: -1,
        d: 2,
        y: view.h + 0.1,
        high: Math.max(2.4, view.h * 0.6),
      };
      const bits = Array.from({ length: o.count }, () => makeBit(area));
      const lasts = Math.max(...bits.map((b) => (b.y - FLOOR) / b.fall));
      throws = [...throws.slice(1 - THROWS), { at: time, bits, lasts }];
    },
    frame(time) {
      throws = throws.filter((t) => time - t.at < t.lasts);
      let n = 0;
      for (const thrown of throws) {
        thrown.bits.forEach((bit, i) => {
          mesh.setMatrixAt(
            n,
            placeBit(bit, i, time - thrown.at, matrix, FLOOR)
          );
          mesh.setColorAt(n, inks[i % inks.length]);
          n++;
        });
      }
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }
      return n > 0;
    },
  };
}
