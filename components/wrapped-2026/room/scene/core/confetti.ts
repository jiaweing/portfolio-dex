import {
  DoubleSide,
  InstancedMesh,
  MeshBasicMaterial,
  PlaneGeometry,
} from "three";
import { ROOM } from "../builders/base";
import { INK_LIST } from "../kit";
import type { Core } from "./context";

/** Confetti for the last find */
export function createConfetti(c: Core): Pick<Core, "confetti" | "bits"> {
  const { scene } = c;

  /* ---------- Confetti for the last find ---------- */

  const CONFETTI = 110;
  const confetti = new InstancedMesh(
    new PlaneGeometry(0.07, 0.12),
    new MeshBasicMaterial({ side: DoubleSide }),
    CONFETTI
  );
  const bits = Array.from({ length: CONFETTI }, (_, i) => {
    confetti.setColorAt(i, INK_LIST[i % INK_LIST.length]);
    return {
      x: 0.3 + Math.random() * (ROOM.w - 0.6),
      z: 0.3 + Math.random() * (ROOM.d - 0.6),
      y: 3 + Math.random() * 2.4,
      fall: 0.9 + Math.random() * 0.9,
      spin: 2 + Math.random() * 5,
      sway: Math.random() * 6,
    };
  });
  confetti.visible = false;
  confetti.frustumCulled = false;
  scene.add(confetti);

  return { confetti, bits };
}
