import {
  BufferGeometry,
  CircleGeometry,
  type Color,
  Float32BufferAttribute,
  type Object3D,
  type Path,
  Vector3,
} from "three";
import { shape } from "../kit";

/* ---------- The head ---------- */

/** Half its height, its widest radius, how much fuller it is low down (a
    soft egg, wider at the cheeks), and how much flatter front to back */
export const H = 0.034;
export const R = 0.0372;
const EGG = 0.09;
export const DZ = 0.93;

/** The head's radius at a height */
export function rAt(y: number) {
  const t = Math.max(-1, Math.min(1, y / H));
  return R * Math.sqrt(1 - t * t) * (1 - EGG * t);
}

/** A point on the head, by angle round from the front (toward +x) and
    height */
export function onHead(theta: number, y: number, out = new Vector3()) {
  const r = rAt(y);
  return out.set(r * Math.sin(theta), y, DZ * r * Math.cos(theta));
}

/** A point on the face, by its x and height */
export function onFace(x: number, y: number, out = new Vector3()) {
  const r = rAt(y);
  const z = DZ * Math.sqrt(Math.max(0, r * r - x * x));
  return out.set(x, y, z);
}

const E = 0.0004;
const _a = new Vector3();
const _b = new Vector3();
const _c = new Vector3();
export const _d = new Vector3();

export function faceNormal(x: number, y: number, out = new Vector3()) {
  onFace(x + E, y, _a).sub(onFace(x - E, y, _b));
  onFace(x, y + E, _c).sub(onFace(x, y - E, _d));
  return out.crossVectors(_a, _c).normalize();
}

export function headNormal(theta: number, y: number, out = new Vector3()) {
  onHead(theta + E * 10, y, _a).sub(onHead(theta - E * 10, y, _b));
  onHead(theta, y + E, _c).sub(onHead(theta, y - E, _d));
  return out.crossVectors(_a, _c).normalize();
}

/** Paints a flat shape onto the face: every point is laid on the curve of
    the head, `lift` off it */
export function decal(
  head: Object3D,
  geo: BufferGeometry,
  color: Color,
  at: [number, number],
  lift: number,
  opts: { glow?: boolean; turn?: number; squash?: [number, number] } = {}
) {
  const pos = geo.attributes.position;
  const out: number[] = [];
  const nor: number[] = [];
  const p = new Vector3();
  const n = new Vector3();
  const cos = Math.cos(opts.turn ?? 0);
  const sin = Math.sin(opts.turn ?? 0);
  const [sx, sy] = opts.squash ?? [1, 1];
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i) * sx;
    const ly = pos.getY(i) * sy;
    const x = at[0] + lx * cos - ly * sin;
    const y = at[1] + lx * sin + ly * cos;
    onFace(x, y, p);
    faceNormal(x, y, n);
    p.addScaledVector(n, lift);
    out.push(p.x, p.y, p.z);
    nor.push(n.x, n.y, n.z);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(out, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  if (geo.index) {
    g.setIndex(geo.index.clone());
  }
  geo.dispose();
  return shape(head, g, color, [0, 0, 0], { glow: opts.glow });
}

export const disc = (r: number) => new CircleGeometry(r, 28);

/** A rounded rectangle, as a flat shape centred on the origin */
export function roundRect<T extends Path>(
  w: number,
  h: number,
  r: number,
  path: T
): T {
  const x = w / 2;
  const y = h / 2;
  path.moveTo(-x + r, -y);
  path.lineTo(x - r, -y);
  path.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  path.lineTo(x, y - r);
  path.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  path.lineTo(-x + r, y);
  path.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(-x, -y + r);
  path.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return path;
}
