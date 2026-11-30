import {
  type BufferGeometry,
  type Color,
  DoubleSide,
  Group,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  type Texture,
  Vector3,
} from "three";
import { clamp } from "@/lib/math";
import { between, cyl, shape, type V3 } from "../kit";
import { softBox, softPlane } from "../soft";

/* Small helpers every builder uses: the seeded dice, slices of a
   reaction, groups, plain meshes, pictures, and bars and rods. */

/** The same room every time: a small seeded dice */
export function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a * 9301 + 49_297) % 233_280;
    return a / 233_280;
  };
}

/** A slice of the reaction, stretched back out to 0 to 1 */
export const part = (p: number, from: number, to: number) =>
  clamp((p - from) / (to - from));

export function group(parent: Object3D, at: V3 = [0, 0, 0], own = false) {
  const g = new Group();
  g.position.set(...at);
  g.userData.own = own;
  parent.add(g);
  return g;
}

/** A mesh with its own material, left out of the weld */
export function plain(
  parent: Object3D,
  geo: BufferGeometry,
  mat: Material,
  at: V3,
  rot?: V3
) {
  const mesh = new Mesh(geo, mat);
  mesh.position.set(...at);
  if (rot) {
    mesh.rotation.set(...rot);
  }
  parent.add(mesh);
  return mesh;
}

/** A flat picture. It faces +z until it is turned. `round` is the radius of
    its corners, for a screen that sits in a rounded case. */
export function picture(
  parent: Object3D,
  tex: Texture,
  w: number,
  h: number,
  at: V3,
  rotY = 0,
  cutout = false,
  round = 0
) {
  const mat = new MeshBasicMaterial({
    map: tex,
    transparent: cutout,
    depthWrite: !cutout,
  });
  if (cutout) {
    mat.side = DoubleSide;
  }
  const geo = round > 0 ? softPlane(w, h, round) : new PlaneGeometry(w, h);
  return plain(parent, geo, mat, at, [0, rotY, 0]);
}

/** A holder that turns a thing built to face +x */
export function turned(parent: Object3D, at: V3, rotY: number) {
  const g = group(parent, at, true);
  g.rotation.y = rotY;
  return g;
}

/** A part that moves when pressed, in a holder turned the way `turned`
    turns one. The part itself stays at zero, so a reaction moves it in the
    turned frame. */
export function turnedPart(parent: Object3D, at: V3, rotY: number) {
  return group(turned(parent, at, rotY), [0, 0, 0], true);
}

/** A static group turned about y. Unlike `turned`, it welds with the room. */
export function spun(parent: Object3D, at: V3, rotY: number) {
  const g = group(parent, at);
  g.rotation.y = rotY;
  return g;
}

/** A flat bar from a to b, lying flat side up, for low arms */
export function bar(parent: Object3D, color: Color, a: V3, b: V3, w: number) {
  const from = new Vector3(...a);
  const to = new Vector3(...b);
  const run = to.clone().sub(from);
  const mesh = shape(
    parent,
    softBox([w, run.length(), 0.016], { r: 0.006 }),
    color,
    [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
  );
  // Lay the bar along the run, with its flat face looking up
  const dir = run.clone().normalize();
  const side = new Vector3(0, 1, 0).cross(dir).normalize();
  const up = dir.clone().cross(side).normalize();
  mesh.quaternion.setFromRotationMatrix(
    new Matrix4().makeBasis(side, dir, up.negate())
  );
  return mesh;
}

/** A round rod from a to b, for arms that reach up and over */
export function rod(parent: Object3D, color: Color, a: V3, b: V3, r: number) {
  return between(a, b, (length) =>
    cyl(parent, color, [r, r, length], [0, 0, 0], { r: r * 0.4 })
  );
}
