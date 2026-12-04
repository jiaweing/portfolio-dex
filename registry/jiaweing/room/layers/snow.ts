import {
  type Color,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  SphereGeometry,
} from "three";
import { hash } from "../lib/math";
import { type Flake, flakeAt } from "../scene/effects/snow";
import { INK } from "../scene/kit";
import type { Effect, EffectKit } from "../stage/effect-stage";
import { inksOf } from "../stage/inks";

/* The snow outside the window of the room in December, over any box: round
   flakes, the near ones bigger and quicker, each falling the same drop
   over and over and swaying a little as it goes. */

export interface SnowOptions {
  /** How thick it falls: 1 is a flake for every 100 by 100 pixels */
  density: number;
  /** How fast it falls: 1 is a gentle fall */
  speed: number;
  colors?: readonly string[];
}

export interface SnowEffect extends Effect {
  setSpeed: (speed: number) => void;
}

interface Snowflake extends Flake {
  /** How near it is, 0 to 1: nearer is bigger, quicker and sways wider */
  near: number;
  /** Metres a second */
  pace: number;
  ink: Color;
}

/** The most flakes there can be, however big the box */
const MOST = 900;
/** How far above the top edge a flake starts, and falls past the bottom */
const OVER = 0.1;

export function createSnow(
  { scene, view }: EffectKit,
  o: SnowOptions
): SnowEffect {
  const inks = inksOf(o.colors, [INK.paper3]);
  const mesh = new InstancedMesh(
    new SphereGeometry(1, 10, 8),
    new MeshBasicMaterial(),
    MOST
  );
  mesh.frustumCulled = false;
  mesh.count = 0;
  scene.add(mesh);
  const matrix = new Matrix4();
  const at = { x: 0, y: 0 };
  let speed = o.speed;
  let flakes: Snowflake[] = [];

  /** As many flakes as the box has room for, the same ones every time */
  const scatter = () => {
    const count = Math.min(MOST, Math.round(view.w * view.h * o.density));
    flakes = Array.from({ length: count }, (_, i) => {
      const near = hash(i + 500) ** 1.6;
      return {
        near,
        x: (hash(i + 510) - 0.5) * (view.w + 0.4),
        y: hash(i + 520),
        fall: 0,
        pace: (0.3 + 0.25 * hash(i + 530)) * (0.6 + 0.9 * near),
        sway: hash(i + 550) * 6.3,
        ink: inks[i % inks.length],
      };
    });
    flakes.forEach((flake, i) => {
      mesh.setColorAt(i, flake.ink);
    });
    mesh.count = count;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  };
  scatter();

  return {
    setSpeed(next) {
      speed = next;
    },
    resized: scatter,
    frame(time) {
      const drop = view.h + 2 * OVER;
      flakes.forEach((flake, i) => {
        flake.fall = (flake.pace * speed) / drop;
        flakeAt(flake, time, view.h + OVER, drop, at, 0.04 + 0.1 * flake.near);
        const size = 0.014 + 0.03 * flake.near;
        matrix
          .makeScale(size, size, size)
          .setPosition(at.x, at.y, flake.near - 1);
        mesh.setMatrixAt(i, matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      return flakes.length > 0;
    },
  };
}
