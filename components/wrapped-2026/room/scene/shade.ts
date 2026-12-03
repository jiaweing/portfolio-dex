import {
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
} from "three";
import type { V3 } from "./kit";
import { ownLight } from "./lights-out";

/* Shades: sheets that are never drawn and only cast a shadow, for keeping a
   light out where the thing that is seen cannot do it by itself. The room's
   shadows are cast by the face a shape shows to the light, so a sheet with
   one face, like a curtain, casts nothing for a light behind it. */

/** The paint of a shade: no colour, no depth, and it casts from both faces */
export function shadePaint() {
  const mat = new MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    side: DoubleSide,
  });
  ownLight(mat);
  return mat;
}

/** A flat shade facing +z, with `at` its middle. Tagged, so the light it is
    for can find it and keep it to itself (core/window-light.ts). */
export function shade(parent: Object3D, w: number, h: number, at: V3) {
  const mesh = new Mesh(new PlaneGeometry(w, h), shadePaint());
  mesh.position.set(...at);
  mesh.castShadow = true;
  mesh.userData.shade = true;
  parent.add(mesh);
  return mesh;
}
