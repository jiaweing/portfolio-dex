import {
  DoubleSide,
  InstancedMesh,
  MeshBasicMaterial,
  PlaneGeometry,
} from "three";
import { ROOM } from "../builders/base";
import { makeBit } from "../effects/confetti";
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
  // Anywhere over the floor, clear of the walls, from 3 to 5.4 m up
  const area = {
    x: 0.3,
    w: ROOM.w - 0.6,
    z: 0.3,
    d: ROOM.d - 0.6,
    y: 3,
    high: 2.4,
  };
  const bits = Array.from({ length: CONFETTI }, (_, i) => {
    confetti.setColorAt(i, INK_LIST[i % INK_LIST.length]);
    return makeBit(area);
  });
  confetti.visible = false;
  confetti.frustumCulled = false;
  scene.add(confetti);

  return { confetti, bits };
}
