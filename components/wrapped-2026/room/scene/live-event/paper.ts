import {
  BufferGeometry,
  type Color,
  DoubleSide,
  EdgesGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  Vector3,
} from "three";
import { INK, type Mats } from "../kit";

/* ---------- Folded paper ---------- */

export interface Paper {
  sheet: MeshToonMaterial;
  crease: LineBasicMaterial;
  ink: MeshBasicMaterial;
  white: MeshBasicMaterial;
}

export function createPaper(mats: Mats): Paper {
  return {
    // Lit in the room's own four tones. The faces come out flat because
    // no two of them share a corner.
    sheet: new MeshToonMaterial({
      vertexColors: true,
      gradientMap: mats.steps,
      side: DoubleSide,
    }),
    crease: new LineBasicMaterial({
      color: INK.ink,
      transparent: true,
      opacity: 0.3,
    }),
    ink: new MeshBasicMaterial({ color: INK.ink }),
    white: new MeshBasicMaterial({ color: INK.paper3 }),
  };
}

/** A shape as folded paper: each face its own flat colour, creases inked in */
export function folded(
  geo: BufferGeometry,
  paper: Paper,
  tint: (centre: Vector3, face: number) => Color
) {
  const flat = geo.index ? geo.toNonIndexed() : geo;
  if (flat !== geo) {
    geo.dispose();
  }
  const pos = flat.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const c = new Vector3();
  const v = new Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    c.set(0, 0, 0);
    for (let k = 0; k < 3; k++) {
      c.add(v.fromBufferAttribute(pos, i + k));
    }
    const colour = tint(c.multiplyScalar(1 / 3), i / 3);
    for (let k = 0; k < 3; k++) {
      col[(i + k) * 3] = colour.r;
      col[(i + k) * 3 + 1] = colour.g;
      col[(i + k) * 3 + 2] = colour.b;
    }
  }
  flat.setAttribute("color", new Float32BufferAttribute(col, 3));
  flat.computeVertexNormals();
  const mesh = new Mesh(flat, paper.sheet);
  mesh.add(new LineSegments(new EdgesGeometry(flat, 14), paper.crease));
  return mesh;
}

/** A few flat triangles, given as corners and which three make each one */
export function sheet(points: number[][], faces: number[][]) {
  const flat: number[] = [];
  for (const face of faces) {
    for (const i of face) {
      flat.push(...points[i]);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(flat, 3));
  return geo;
}
