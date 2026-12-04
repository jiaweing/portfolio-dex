import {
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  OctahedronGeometry,
  Vector3,
} from "three";
import { clamp } from "../lib/math";
import { placeSpark, sparkWays } from "../scene/effects/sparks";
import { FOIL_SPEED, foilSlice, foilTexture } from "../scene/kit";
import type { Effect, EffectKit } from "../stage/effect-stage";
import { inksOf } from "../stage/inks";

/* The burst of sparks the room throws when a figure is found: a ring of
   little gems thrown out and up, shrinking as they drop. Each gem shows
   the whole 2026 gradient, sliding, unless it is given colours. */

export interface SparkleOptions {
  /** Gems a burst */
  count: number;
  /** How big a burst is: 1 is about 200 pixels across */
  size: number;
  colors?: readonly string[];
}

export interface SparkleEffect extends Effect {
  /** A burst at a spot: x across and y down the box, 0 to 1 */
  fire: (time: number, x: number, y: number) => void;
}

/** Bursts that can be going off at once */
const BURSTS = 8;
/** Seconds a burst lasts */
const LASTS = 0.75;
/** In the room a burst is as big as the head of a figure: this many times
    that, out on its own */
const GROW = 4;

export function createSparkles(
  { scene, view }: EffectKit,
  o: SparkleOptions
): SparkleEffect {
  const inks = inksOf(o.colors, []);
  const foil = inks.length === 0 ? foilTexture() : null;
  const mesh = new InstancedMesh(
    foilSlice(new OctahedronGeometry(1, 0), 0.1, 0.9),
    new MeshBasicMaterial(foil ? { map: foil } : {}),
    o.count * BURSTS
  );
  mesh.frustumCulled = false;
  mesh.count = 0;
  scene.add(mesh);
  const ways = sparkWays(o.count);
  const matrix = new Matrix4();
  let bursts: { at: number; from: Vector3 }[] = [];

  return {
    fire(time, x, y) {
      const from = new Vector3((x - 0.5) * view.w, (1 - y) * view.h, 0);
      bursts = [...bursts.slice(1 - BURSTS), { at: time, from }];
    },
    frame(time) {
      bursts = bursts.filter((b) => time - b.at < LASTS);
      if (foil) {
        foil.offset.x = time * FOIL_SPEED;
      }
      let n = 0;
      for (const burst of bursts) {
        const p = clamp((time - burst.at) / LASTS);
        ways.forEach((way, i) => {
          mesh.setMatrixAt(
            n,
            placeSpark(burst.from, way, i, p, time, matrix, GROW * o.size)
          );
          if (!foil) {
            mesh.setColorAt(n, inks[i % inks.length]);
          }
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
