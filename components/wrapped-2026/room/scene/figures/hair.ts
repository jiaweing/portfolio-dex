import {
  BufferGeometry,
  Float32BufferAttribute,
  type Object3D,
  SplineCurve,
  Vector2,
  Vector3,
} from "three";
import { smoothstep } from "@/lib/math";
import { shape } from "../kit";
import { _d, DZ, H, onHead, R } from "./head-shape";
import type { Look } from "./look";

/* ---------- Hair ---------- */

const PART = -0.78;

/** How far down the hair comes, by angle round the head: high on the
    forehead (the fringe covers it), just over the ears, low at the nape */
function hairline(theta: number) {
  const c = Math.cos(theta);
  const base =
    c > 0 ? 1.54 + (1.0 - 1.54) * c ** 0.7 : 1.54 + (2.5 - 1.54) * (-c) ** 0.9;
  // Short sideburns in front of each ear
  const burn = Math.exp(-(((Math.abs(theta) - 1.2) / 0.11) ** 2));
  return base + 0.22 * burn;
}

/** How thick the hair is: a little all over, volume on top heavier on the
    far side of the parting, a groove along the parting */
function hairRaw(theta: number, phi: number) {
  const c = Math.cos(phi);
  const top = Math.max(0, (c - 0.15) / 0.85) ** 1.1;
  // Both fade out toward the crown, where every angle meets at one point
  const crown = Math.min(1, phi / 0.45);
  const far = 1 + 0.45 * Math.sin(theta) * crown;
  const back = Math.max(0, -Math.cos(theta)) * Math.sin(phi);
  const d = Math.atan2(Math.sin(theta - PART), Math.cos(theta - PART));
  const groove =
    Math.exp(-((d / 0.1) ** 2)) *
    (phi < 1.1 ? 1 : 0) *
    Math.max(0, 1 - phi) *
    crown;
  return 0.0032 + 0.0074 * top * far + 0.0022 * back - 0.0028 * groove;
}

/** The way out from the head at a point, from the shape's own slope, so it
    stays true right up to the crown */
function outward(p: Vector3, out = new Vector3()) {
  const rz = DZ * R;
  return out.set(p.x / (R * R), p.y / (H * H), p.z / (rz * rz)).normalize();
}

function hairPoint(
  theta: number,
  phi: number,
  off: number,
  out = new Vector3()
) {
  onHead(theta, H * Math.cos(phi), out);
  return out.addScaledVector(outward(out, _d), off);
}

/** A piece of hair from its points and triangles, shaded smooth */
function hairMesh(head: Object3D, look: Look, pos: number[], idx: number[]) {
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  shape(head, geo, look.hair, [0, 0, 0]);
}

/** The cap: the head's own shape grown outward, rolled in under the skin
    at its edge so it has no paper edge */
export function hairCap(head: Object3D, look: Look) {
  const cols = 64;
  const rows = 28;
  const pos: number[] = [];
  const idx: number[] = [];
  const p = new Vector3();
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i < cols; i++) {
      const theta = (i / cols) * Math.PI * 2;
      const max = hairline(theta);
      const v = j / rows;
      const phi = 0.02 + (max - 0.02) * v;
      const ease = smoothstep((max - phi) / 0.3);
      const off = hairRaw(theta, phi) * ease - 0.0007 * (1 - ease);
      hairPoint(theta, phi, off, p);
      pos.push(p.x, p.y, p.z);
    }
  }
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * cols + i;
      const b = j * cols + ((i + 1) % cols);
      const c = a + cols;
      const d = b + cols;
      idx.push(a, c, b, b, c, d);
    }
  }
  // Close the crown with one point at the top
  const pole = pos.length / 3;
  hairPoint(0, 0, hairRaw(0, 0), p);
  pos.push(p.x, p.y, p.z);
  for (let i = 0; i < cols; i++) {
    idx.push(pole, i, (i + 1) % cols);
  }
  hairMesh(head, look, pos, idx);
}

interface Lock {
  /** The path over the head, as [angle round, angle down] */
  path: [number, number][];
  width: number;
  thick: number;
}

/** A lock of hair: a tapered, flattened strand laid along a path over the
    head, wide where it leaves the cap and pointed at the tip */
export function lock(head: Object3D, look: Look, l: Lock) {
  const curve = new SplineCurve(l.path.map(([a, b]) => new Vector2(a, b)));
  const steps = 26;
  const around = 12;
  const centres: Vector3[] = [];
  const normals: Vector3[] = [];
  const sizes: [number, number][] = [];
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    const q = curve.getPoint(t);
    const width =
      l.width *
      (1 - t ** 1.6) *
      (0.75 + 0.25 * Math.sin(Math.PI * Math.min(1, t * 2)));
    const thick = l.thick * (1 - 0.75 * t);
    const raw = hairRaw(q.x, Math.min(q.y, hairline(q.x)));
    const off = raw * (1 - 0.8 * t ** 1.3) + thick * 0.45;
    centres.push(hairPoint(q.x, q.y, off));
    normals.push(outward(onHead(q.x, H * Math.cos(q.y))));
    sizes.push([Math.max(width, 0.0003), Math.max(thick, 0.0002)]);
  }
  const pos: number[] = [];
  const idx: number[] = [];
  const tan = new Vector3();
  const side = new Vector3();
  for (let k = 0; k <= steps; k++) {
    const c = centres[k];
    const n = normals[k];
    tan
      .copy(centres[Math.min(steps, k + 1)])
      .sub(centres[Math.max(0, k - 1)])
      .normalize();
    side.crossVectors(n, tan).normalize();
    const [w, th] = sizes[k];
    for (let i = 0; i < around; i++) {
      const a = (i / around) * Math.PI * 2;
      // Flat underneath, domed on top
      const up = Math.sin(a);
      const lift = up > 0 ? up : up * 0.25;
      pos.push(
        c.x + side.x * Math.cos(a) * w * 0.5 + n.x * lift * th * 0.5,
        c.y + side.y * Math.cos(a) * w * 0.5 + n.y * lift * th * 0.5,
        c.z + side.z * Math.cos(a) * w * 0.5 + n.z * lift * th * 0.5
      );
    }
  }
  for (let k = 0; k < steps; k++) {
    for (let i = 0; i < around; i++) {
      const a = k * around + i;
      const b = k * around + ((i + 1) % around);
      const c = a + around;
      const d = b + around;
      idx.push(a, b, c, b, d, c);
    }
  }
  // Close both ends
  const first = pos.length / 3;
  const s0 = centres[0];
  const s1 = centres[steps];
  pos.push(s0.x, s0.y, s0.z, s1.x, s1.y, s1.z);
  for (let i = 0; i < around; i++) {
    const j = (i + 1) % around;
    idx.push(first, j, i);
    idx.push(first + 1, steps * around + i, steps * around + j);
  }
  hairMesh(head, look, pos, idx);
}

/** The fringe, swept from the parting across the forehead in big, chunky
    locks that overlap, ending at the brows so a little forehead shows */
export const LOCKS: Lock[] = [
  // Over the far temple
  {
    path: [
      [-0.2, 0.3],
      [0.4, 0.62],
      [0.9, 0.94],
      [1.16, 1.12],
    ],
    width: 0.022,
    thick: 0.007,
  },
  {
    path: [
      [-0.45, 0.3],
      [0.05, 0.66],
      [0.45, 0.94],
      [0.76, 1.1],
    ],
    width: 0.024,
    thick: 0.0075,
  },
  // The big lock that falls across the forehead
  {
    path: [
      [-0.68, 0.36],
      [-0.34, 0.78],
      [0.0, 1.02],
      [0.22, 1.15],
    ],
    width: 0.025,
    thick: 0.008,
  },
  {
    path: [
      [-0.9, 0.48],
      [-0.76, 0.88],
      [-0.54, 1.06],
      [-0.38, 1.15],
    ],
    width: 0.021,
    thick: 0.007,
  },
  // A short one by the parting
  {
    path: [
      [-1.12, 0.6],
      [-1.14, 0.98],
      [-1.02, 1.2],
    ],
    width: 0.017,
    thick: 0.0055,
  },
];
