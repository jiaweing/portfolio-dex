import {
  CanvasTexture,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  SRGBColorSpace,
} from "three";
import type { V3 } from "../kit";
import { plain } from "./util";

/* Light that falls on things: a soft round wash laid flat on a surface. One
   shared falloff texture, and each wash its own material, so its colour and
   strength can move without any real-time light or shadow. */
let washTex: CanvasTexture | undefined;
function washTexture() {
  if (washTex) {
    return washTex;
  }
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (g) {
    const r = g.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.35, "rgba(255,255,255,0.55)");
    r.addColorStop(0.7, "rgba(255,255,255,0.14)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, size, size);
  }
  washTex = new CanvasTexture(c);
  washTex.colorSpace = SRGBColorSpace;
  return washTex;
}

/** True for the material of a wash: light thrown onto a surface */
export const isWash = (mat: MeshBasicMaterial) =>
  Boolean(washTex) && mat.map === washTex;

/** A wash of light, w by h, facing +z until it is turned. A wash thrown by
    a screen stays on, softer, when the room's lights go off; one thrown by a
    lamp (`from: "lamp"`) goes out with it (lights-out.ts). */
export function wash(
  parent: Object3D,
  w: number,
  h: number,
  at: V3,
  rot?: V3,
  from: "screen" | "lamp" = "screen"
) {
  const mat = new MeshBasicMaterial({
    map: washTexture(),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    opacity: 0,
  });
  if (from === "lamp") {
    mat.userData.light = "spill";
  }
  const mesh = plain(parent, new PlaneGeometry(w, h), mat, at, rot);
  mesh.renderOrder = 2;
  return mat;
}

/** Slow and never still for long: two sines that drift against each other */
export const breathe = (time: number, rate: number, phase = 0) =>
  0.5 +
  0.3 * Math.sin(time * rate + phase) +
  0.2 * Math.sin(time * rate * 0.37 + phase * 2.1);
