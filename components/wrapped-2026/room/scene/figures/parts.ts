import {
  CapsuleGeometry,
  type Color,
  CylinderGeometry,
  LatheGeometry,
  type Object3D,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from "three";
import type { V3 } from "../build";
import { shape } from "../kit";

/* ---------- Smooth parts ---------- */

const UP = new Vector3(0, 1, 0);
const v3 = (p: V3) => new Vector3(p[0], p[1], p[2]);

/** A finely cut ball, squashed if asked. `at` is its centre. */
export function orb(
  parent: Object3D,
  color: Color,
  r: number,
  at: V3,
  squash?: V3,
  glow?: boolean
) {
  const seg = r > 0.012 ? 32 : 20;
  const mesh = shape(
    parent,
    new SphereGeometry(r, seg, Math.round(seg * 0.7)),
    color,
    at,
    { glow }
  );
  if (squash) {
    mesh.scale.set(...squash);
  }
  return mesh;
}

/** A capsule from one point to another */
export function pill(
  parent: Object3D,
  color: Color,
  r: number,
  from: V3,
  to: V3,
  glow?: boolean
) {
  const a = v3(from);
  const dir = v3(to).sub(a);
  const len = dir.length();
  const mesh = shape(
    parent,
    new CapsuleGeometry(r, Math.max(0.0001, len), 6, 16),
    color,
    [0, 0, 0],
    { glow }
  );
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  return mesh;
}

/** An open tapered tube from one point to another, radius r0 at `from` */
export function tube(
  parent: Object3D,
  color: Color,
  r0: number,
  r1: number,
  from: V3,
  to: V3
) {
  const a = v3(from);
  const dir = v3(to).sub(a);
  const len = dir.length();
  const mesh = shape(
    parent,
    new CylinderGeometry(r1, r0, len, 28, 1, true),
    color,
    [0, 0, 0]
  );
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  return mesh;
}

/** A ring, lying flat unless turned */
export function ring(
  parent: Object3D,
  color: Color,
  r: number,
  thick: number,
  at: V3,
  squashZ = 1
) {
  const mesh = shape(parent, new TorusGeometry(r, thick, 10, 40), color, at);
  mesh.rotation.x = Math.PI / 2;
  mesh.scale.set(1, squashZ, 1);
  return mesh;
}

/** A body of revolution from a side profile of [radius, height] pairs */
export function lathe(
  parent: Object3D,
  color: Color,
  profile: [number, number][],
  at: V3,
  squashZ = 1
) {
  const mesh = shape(
    parent,
    new LatheGeometry(
      profile.map(([r, y]) => new Vector2(r, y)),
      40
    ),
    color,
    at
  );
  mesh.scale.z = squashZ;
  return mesh;
}
