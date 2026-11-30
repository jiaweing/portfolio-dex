import {
  BoxGeometry,
  BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  type Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  type Group,
  LatheGeometry,
  type Material,
  type Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Object3D,
  Path,
  Quaternion,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  SplineCurve,
  Mesh as ThreeMesh,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { C, group, MALM, MALM_Z, type V3 } from "./build";
import { box, INK, type Mats, oklch, shape, weld } from "./kit";

/* Ten little vinyl figures of Jia Wei, hidden all round the room, and a gold
   one for whoever finds them all. They are his own character, the one on
   his stream background, made as a soft chibi collectible: a big smooth
   head about as tall as the body, glossy black hair swept from a side
   parting into big locks over the forehead, thick charcoal glasses with
   rounded square lenses, big brown eyes, a wide open smile, a black tee,
   roomy khaki cargo trousers and chunky white trainers.

   Everything is round: spheres, capsules, lathed shells and a few soft
   boxes, cut finely enough to read smooth up close. The figures get their
   own glossy vinyl paint instead of the room's stepped print shading, so
   they read as a toy sat in the room. Each is welded on its own, so it can
   pop and vanish when found. */

/** How a figure stands, and what it holds */
type Pose = "stand" | "sit" | "perch";
type Prop = "none" | "cup" | "laptop" | "wave" | "light" | "pad";

interface Look {
  skin: Color;
  skinShade: Color;
  hair: Color;
  shirt: Color;
  collar: Color;
  legs: Color;
  pocket: Color;
  shoes: Color;
  sole: Color;
  laces: Color;
  frames: Color;
  white: Color;
  iris: Color;
  pupil: Color;
  lid: Color;
  mouth: Color;
  teeth: Color;
  tongue: Color;
}

const LOOK: Look = {
  skin: oklch(0.8, 0.075, 58),
  skinShade: oklch(0.72, 0.08, 45),
  hair: oklch(0.19, 0.012, 270),
  shirt: oklch(0.23, 0.01, 285),
  collar: oklch(0.3, 0.01, 285),
  legs: oklch(0.8, 0.035, 85),
  pocket: oklch(0.74, 0.04, 82),
  shoes: oklch(0.97, 0.005, 90),
  sole: oklch(0.93, 0.01, 85),
  laces: oklch(0.86, 0.012, 250),
  frames: oklch(0.26, 0.008, 270),
  white: oklch(0.98, 0.005, 90),
  iris: oklch(0.42, 0.075, 55),
  pupil: oklch(0.16, 0.02, 40),
  lid: oklch(0.3, 0.04, 40),
  mouth: oklch(0.34, 0.1, 20),
  teeth: oklch(0.98, 0.005, 90),
  tongue: oklch(0.66, 0.13, 18),
};

const GOLD = oklch(0.84, 0.15, 86);
const GOLD_DEEP = oklch(0.7, 0.14, 76);
const GOLD_DARK = oklch(0.55, 0.11, 70);
const GOLD_LOOK: Look = {
  skin: GOLD,
  skinShade: GOLD_DEEP,
  hair: GOLD_DEEP,
  shirt: GOLD_DEEP,
  collar: GOLD,
  legs: GOLD,
  pocket: GOLD_DEEP,
  shoes: GOLD,
  sole: GOLD_DEEP,
  laces: GOLD_DEEP,
  frames: GOLD_DARK,
  white: GOLD,
  iris: GOLD_DEEP,
  pupil: GOLD_DARK,
  lid: GOLD_DARK,
  mouth: GOLD_DARK,
  teeth: GOLD,
  tongue: GOLD_DEEP,
};

/* ---------- Smooth parts ---------- */

const UP = new Vector3(0, 1, 0);
const v3 = (p: V3) => new Vector3(p[0], p[1], p[2]);

/** A finely cut ball, squashed if asked. `at` is its centre. */
function orb(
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
function pill(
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
function tube(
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
function ring(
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
function lathe(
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

/* ---------- The head ---------- */

/** Half its height, its widest radius, how much fuller it is low down (a
    soft egg, wider at the cheeks), and how much flatter front to back */
const H = 0.034;
const R = 0.0372;
const EGG = 0.09;
const DZ = 0.93;

/** The head's radius at a height */
function rAt(y: number) {
  const t = Math.max(-1, Math.min(1, y / H));
  return R * Math.sqrt(1 - t * t) * (1 - EGG * t);
}

/** A point on the head, by angle round from the front (toward +x) and
    height */
function onHead(theta: number, y: number, out = new Vector3()) {
  const r = rAt(y);
  return out.set(r * Math.sin(theta), y, DZ * r * Math.cos(theta));
}

/** A point on the face, by its x and height */
function onFace(x: number, y: number, out = new Vector3()) {
  const r = rAt(y);
  const z = DZ * Math.sqrt(Math.max(0, r * r - x * x));
  return out.set(x, y, z);
}

const E = 0.0004;
const _a = new Vector3();
const _b = new Vector3();
const _c = new Vector3();
const _d = new Vector3();

function faceNormal(x: number, y: number, out = new Vector3()) {
  onFace(x + E, y, _a).sub(onFace(x - E, y, _b));
  onFace(x, y + E, _c).sub(onFace(x, y - E, _d));
  return out.crossVectors(_a, _c).normalize();
}

function headNormal(theta: number, y: number, out = new Vector3()) {
  onHead(theta + E * 10, y, _a).sub(onHead(theta - E * 10, y, _b));
  onHead(theta, y + E, _c).sub(onHead(theta, y - E, _d));
  return out.crossVectors(_a, _c).normalize();
}

/** Paints a flat shape onto the face: every point is laid on the curve of
    the head, `lift` off it */
function decal(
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

const disc = (r: number) => new CircleGeometry(r, 28);

/** A rounded rectangle, as a flat shape centred on the origin */
function roundRect<T extends Path>(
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

const EYE_Y = -0.0015;
const EYE_X = 0.0138;

/** Big eyes: a dark rim, the white, a brown iris, the pupil and a shine */
function eyes(head: Object3D, look: Look) {
  for (const side of [-1, 1]) {
    const x = side * EYE_X;
    decal(head, disc(0.0086), look.lid, [x, EYE_Y], 0.0003, {
      squash: [0.95, 1.08],
    });
    decal(head, disc(0.0077), look.white, [x, EYE_Y - 0.0002], 0.0006, {
      squash: [0.95, 1.08],
    });
    // Looking a touch toward +x, the way the reference glances
    const ix = x + 0.0009;
    decal(head, disc(0.0062), look.iris, [ix, EYE_Y - 0.0006], 0.0009, {
      squash: [0.96, 1.08],
    });
    decal(head, disc(0.0034), look.pupil, [ix, EYE_Y - 0.0006], 0.0012);
    if (look !== GOLD_LOOK) {
      decal(
        head,
        disc(0.0017),
        look.white,
        [ix + 0.0021, EYE_Y + 0.0024],
        0.0015,
        {
          glow: true,
        }
      );
      decal(
        head,
        disc(0.0008),
        look.white,
        [ix - 0.0022, EYE_Y - 0.0028],
        0.0015,
        {
          glow: true,
        }
      );
    }
    // A slight brow, half under the fringe
    decal(
      head,
      new ShapeGeometry(roundRect(0.0095, 0.0024, 0.0012, new Shape()), 6),
      look.hair,
      [x + side * 0.0004, 0.0142],
      0.0005,
      { turn: side * -0.12 }
    );
  }
}

/** The wide open smile, a little off to one side and lifted at that end:
    dark inside, a line of top teeth and the tongue */
function mouth(head: Object3D, look: Look) {
  const hw = 0.0088;
  const top = (s: number) => {
    // The upper lip: corners up, a gentle dip in the middle
    const x = -hw + 2 * hw * s;
    const y = 0.0012 + 0.0012 * (2 * s - 1) ** 2 + 0.0008 * s;
    return new Vector2(x, y);
  };
  const lip = new Shape();
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const p = top(i / n);
    if (i === 0) {
      lip.moveTo(p.x, p.y);
    } else {
      lip.lineTo(p.x, p.y);
    }
  }
  lip.bezierCurveTo(hw * 0.75, -0.0088, -hw * 0.75, -0.0088, -hw, top(0).y);
  const at: [number, number] = [0.0028, -0.0158];
  const turn = 0.1;
  decal(head, new ShapeGeometry(lip, 12), look.mouth, at, 0.0005, { turn });

  const teeth = new Shape();
  const from = 0.12;
  const to = 0.9;
  for (let i = 0; i <= n; i++) {
    const p = top(from + ((to - from) * i) / n);
    if (i === 0) {
      teeth.moveTo(p.x, p.y - 0.0003);
    } else {
      teeth.lineTo(p.x, p.y - 0.0003);
    }
  }
  for (let i = n; i >= 0; i--) {
    const s = from + ((to - from) * i) / n;
    const p = top(s);
    const drop = 0.0024 * Math.sin(Math.PI * ((s - from) / (to - from))) ** 0.4;
    teeth.lineTo(p.x, p.y - 0.0003 - drop);
  }
  decal(head, new ShapeGeometry(teeth, 6), look.teeth, at, 0.0008, { turn });

  const tongue = new Shape();
  tongue.absellipse(0.0006, -0.0047, 0.0046, 0.0018, 0, Math.PI * 2, false, 0);
  decal(head, new ShapeGeometry(tongue, 16), look.tongue, at, 0.0008, {
    turn,
  });
}

/** Thick charcoal glasses: rounded square rims, a bridge on the nose and
    arms back to the ears */
function glasses(head: Object3D, look: Look) {
  const w = 0.0218;
  const h = 0.0178;
  const t = 0.0027;
  const rim = roundRect(w, h, 0.0062, new Shape());
  rim.holes.push(roundRect(w - 2 * t, h - 2 * t, 0.0062 - t * 0.6, new Path()));
  const geo = new ExtrudeGeometry(rim, {
    depth: 0.0016,
    bevelEnabled: true,
    bevelThickness: 0.0006,
    bevelSize: 0.0006,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geo.translate(0, 0, -0.0008);
  const lift = 0.0042;
  const n = new Vector3();
  const z = new Vector3(0, 0, 1);
  for (const side of [-1, 1]) {
    const x = side * EYE_X;
    const at = onFace(x, EYE_Y);
    faceNormal(x, EYE_Y, n);
    at.addScaledVector(n, lift);
    const lens = shape(head, side === 1 ? geo : geo.clone(), look.frames, [
      at.x,
      at.y,
      at.z,
    ]);
    lens.quaternion.copy(new Quaternion().setFromUnitVectors(z, n));

    // The arm: from the outer edge of the rim it bends straight back onto
    // the skin, wraps round the side of the head hugging it, rises over the
    // root of the ear and tucks in under the hair behind it. From three
    // quarters the far one goes behind the head instead of across the cheek.
    const ey = EYE_Y + 0.003;
    const edgeX = EYE_X + w / 2 - 0.0008;
    const from = Math.atan2(edgeX, onFace(edgeX, ey).z / DZ);
    const to = 1.86;
    const pts: Vector3[] = [];
    const steps = 24;
    const nrm = new Vector3();
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const theta = from + (to - from) * t;
      // Up over the ear in the last stretch
      const rise = Math.min(1, Math.max(0, (t - 0.3) / 0.45));
      const y = ey + (0.0046 - ey) * rise * rise * (3 - 2 * rise);
      // Off the face at the rim, onto the skin within the first third
      const s = Math.min(1, t / 0.32);
      const off = 0.0008 + (lift - 0.0014) * (1 - s * s * (3 - 2 * s));
      const p = onHead(side * theta, y);
      p.addScaledVector(headNormal(side * theta, y, nrm), off);
      pts.push(p);
    }
    shape(
      head,
      new TubeGeometry(new CatmullRomCurve3(pts), 48, 0.001, 10, false),
      look.frames,
      [0, 0, 0]
    );
    // A rounded hinge where the arm meets the rim
    orb(head, look.frames, 0.0014, [pts[0].x, pts[0].y, pts[0].z]);
  }
  // The bridge, arched over the nose
  const bridge = shape(
    head,
    new TorusGeometry(0.0034, 0.0012, 8, 16, Math.PI),
    look.frames,
    [0, 0, 0]
  );
  const b = onFace(0, EYE_Y + 0.0012);
  b.addScaledVector(faceNormal(0, EYE_Y + 0.0012), lift + 0.0004);
  bridge.position.copy(b);
}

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

/** The cap: the head's own shape grown outward, rolled in under the skin
    at its edge so it has no paper edge */
function hairCap(head: Object3D, look: Look) {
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
      const s = Math.min(1, (max - phi) / 0.3);
      const ease = s * s * (3 - 2 * s);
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
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  shape(head, geo, look.hair, [0, 0, 0]);
}

interface Lock {
  /** The path over the head, as [angle round, angle down] */
  path: [number, number][];
  width: number;
  thick: number;
}

/** A lock of hair: a tapered, flattened strand laid along a path over the
    head, wide where it leaves the cap and pointed at the tip */
function lock(head: Object3D, look: Look, l: Lock) {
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
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  shape(head, geo, look.hair, [0, 0, 0]);
}

/** The fringe, swept from the parting across the forehead in big, chunky
    locks that overlap, ending at the brows so a little forehead shows */
const LOCKS: Lock[] = [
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
function head(parent: Object3D, look: Look, at: V3) {
  const g = group(parent, at);
  const prof: [number, number][] = [];
  const n = 36;
  for (let i = 0; i <= n; i++) {
    const phi = Math.PI - (i / n) * Math.PI;
    const y = H * Math.cos(phi);
    prof.push([Math.max(0.000_01, rAt(y)), y]);
  }
  prof[0][0] = 0;
  prof[n][0] = 0;
  lathe(g, look.skin, prof, [0, 0, 0], DZ);

  // Small ears, with a hint of shade inside
  for (const side of [-1, 1]) {
    const y = -0.0035;
    const x = side * (rAt(y) - 0.0006);
    orb(g, look.skin, 0.0074, [x, y, -0.003], [0.55, 1, 0.78]);
    orb(
      g,
      look.skinShade,
      0.0042,
      [x + side * 0.0028, y, -0.0022],
      [0.3, 0.9, 0.7]
    );
  }
  // A small round nose
  const nose = onFace(0.0006, -0.0086);
  orb(
    g,
    look.skin,
    0.0043,
    [nose.x, nose.y, nose.z - 0.0018],
    [1.15, 0.88, 0.8]
  );

  eyes(g, look);
  mouth(g, look);
  glasses(g, look);
  // The hair is welded apart, for its own softer gloss
  const hair = group(g, [0, 0, 0], true);
  hair.userData.hair = true;
  hairCap(hair, look);
  for (const l of LOCKS) {
    lock(hair, look, l);
  }
  return g;
}

/* ---------- The body ---------- */

/** Standing, the hips are this high; sitting, they drop to the seat */
const HIP = 0.041;
const SIT_HIP = 0.0125;

/** A chunky white trainer, built standing with its ankle on (0, 0.011, 0) */
function shoe(parent: Object3D, look: Look, at: V3, tilt = 0) {
  const g = group(parent, at);
  g.rotation.x = tilt;
  box(g, look.sole, [0.0188, 0.0056, 0.031], [0, 0, 0.004], {
    r: 0.0024,
    corner: 0.0088,
  });
  // Grey rubber tread under the sole, which shows when sat with feet up
  box(g, look.laces, [0.0146, 0.0012, 0.0262], [0, -0.0005, 0.004], {
    r: 0.0005,
    corner: 0.0068,
  });
  orb(g, look.shoes, 0.0096, [0, 0.0088, 0.0034], [0.93, 0.78, 1.36]);
  // A thin stripe where the upper meets the sole
  ring(g, look.sole, 0.0094, 0.0007, [0, 0.0058, 0.004], 1.55).scale.x = 0.97;
  // Laces over the top
  for (const z of [0.0068, 0.0098, 0.0126]) {
    const dz = (z - 0.0034) / (0.0096 * 1.36);
    const y =
      0.0088 + 0.0096 * 0.78 * Math.sqrt(Math.max(0, 1 - dz * dz)) + 0.0002;
    pill(
      g,
      look.laces,
      0.0008,
      [-0.0034, y - 0.0004, z],
      [0.0034, y - 0.0004, z]
    );
  }
  return g;
}

/** The thigh pocket of a perched figure, lying along the thigh */
function thighPocket(g: Object3D, look: Look, x: number, side: number) {
  const y = 0.0112;
  box(
    g,
    look.legs,
    [0.0046, 0.0105, 0.0128],
    [x + side * 0.0104, y - 0.0052, 0.012],
    {
      r: 0.0018,
    }
  );
  box(
    g,
    look.pocket,
    [0.0052, 0.0032, 0.0136],
    [x + side * 0.0106, y + 0.0036, 0.012],
    {
      r: 0.0014,
    }
  );
}

/** Roomy khaki cargo trousers with a flapped pocket on each thigh, and the
    trainers: standing, sat with the legs out in front, or perched on an
    edge with the shins hanging over it */
function legs(g: Object3D, look: Look, pose: Pose) {
  const sit = pose === "sit";
  const hip = pose === "stand" ? HIP : SIT_HIP;
  orb(g, look.legs, 0.0205, [0, hip, 0], [1.06, 0.62, 0.92]);
  for (const side of [-1, 1]) {
    const x = side * 0.0112;
    if (pose === "perch") {
      // Thighs on the seat, knees at its edge, and the shins and trainers
      // hanging just in front of it. The seat's edge has to be about 8 mm
      // in front of the hips, with nothing under it for 2 cm.
      const y = 0.0112;
      tube(g, look.legs, 0.0115, 0.0102, [x, y, -0.002], [x, y, 0.022]);
      orb(g, look.legs, 0.0102, [x, y, 0.022]);
      tube(g, look.legs, 0.009, 0.0099, [x, -0.0062, 0.0245], [x, y, 0.0235]);
      ring(g, look.legs, 0.0091, 0.0012, [x, -0.0048, 0.0245]);
      thighPocket(g, look, x, side);
      shoe(g, look, [x, -0.017, 0.027]);
    } else if (sit) {
      const y = 0.0112;
      tube(g, look.legs, 0.0115, 0.0092, [x, y, -0.002], [x, y, 0.034]);
      ring(g, look.legs, 0.0092, 0.0012, [x, y, 0.0335]).rotation.x = 0;
      // The pocket, lying along the thigh
      box(
        g,
        look.legs,
        [0.0046, 0.0105, 0.0128],
        [x + side * 0.0104, y - 0.0052, 0.014],
        {
          r: 0.0018,
        }
      );
      box(
        g,
        look.pocket,
        [0.0052, 0.0032, 0.0136],
        [x + side * 0.0106, y + 0.0036, 0.014],
        {
          r: 0.0014,
        }
      );
      shoe(g, look, [x, y + 0.001, 0.045], -1.0);
    } else {
      tube(g, look.legs, 0.0088, 0.0116, [x, 0.0108, 0], [x, hip, 0]);
      ring(g, look.legs, 0.0089, 0.0012, [x, 0.0122, 0]);
      box(
        g,
        look.legs,
        [0.0046, 0.0122, 0.0128],
        [x + side * 0.0103, 0.0215, 0],
        {
          r: 0.0018,
        }
      );
      box(
        g,
        look.pocket,
        [0.0052, 0.0034, 0.0136],
        [x + side * 0.0106, 0.0322, 0],
        {
          r: 0.0014,
        }
      );
      shoe(g, look, [x, 0, 0.0025]);
    }
  }
}

/** What the right hand holds, in the arm's own space */
function held(arm: Object3D, prop: Prop) {
  if (prop === "cup") {
    const cup = group(arm, [0, -0.031, 0.006]);
    cup.rotation.x = 0.9;
    lathe(
      cup,
      C.cream,
      [
        [0, -0.007],
        [0.0056, -0.007],
        [0.0066, 0.007],
        [0.0062, 0.0074],
        [0.0052, 0.0068],
        [0, 0.0068],
      ],
      [0, 0, 0]
    );
    const handle = shape(
      cup,
      new TorusGeometry(0.0034, 0.0011, 8, 18),
      C.cream,
      [0.0066, 0, 0]
    );
    handle.rotation.y = Math.PI / 2;
  } else if (prop === "light") {
    const stick = group(arm, [0, -0.03, 0.004]);
    stick.rotation.x = 0.9;
    pill(stick, INK.pink, 0.0034, [0, -0.022, 0], [0, 0.022, 0], true);
  }
}

/** Arms: short sleeves with a hem, stubby arms and round mitten hands */
function arms(g: Object3D, look: Look, shoulder: number, prop: Prop) {
  for (const side of [-1, 1]) {
    const right = side === 1;
    const arm = group(g, [side * 0.0198, shoulder, 0]);
    const up = prop === "wave" && right;
    const reach =
      prop === "laptop" || prop === "pad" || (prop === "cup" && right);
    arm.rotation.z = up ? side * 2.45 : side * 0.26;
    arm.rotation.x = reach ? -0.95 : 0;
    orb(arm, look.shirt, 0.0088, [0, 0, 0]);
    tube(arm, look.shirt, 0.0088, 0.0094, [0, 0, 0], [0, -0.0125, 0]);
    ring(arm, look.shirt, 0.0092, 0.0011, [0, -0.0125, 0]);
    pill(arm, look.skin, 0.0056, [0, -0.01, 0], [0, -0.0225, 0]);
    orb(arm, look.skin, 0.0066, [0, -0.0262, 0.0006], [1, 0.95, 0.92]);
    if (right) {
      held(arm, prop);
    }
  }
}

/** A game pad held out in both hands: a dark bar with round grips, a stick
    and two bright buttons. `shoulder` is how high the arms start. */
function pad(up: Object3D, shoulder: number) {
  const g = group(up, [0, shoulder - 0.0178, 0.0265]);
  g.rotation.x = -0.5;
  box(g, C.coal, [0.03, 0.009, 0.007], [0, -0.0045, 0], { r: 0.003 });
  for (const side of [-1, 1]) {
    orb(g, C.coal, 0.0066, [side * 0.0162, -0.0012, 0], [1, 1.15, 0.7]);
  }
  orb(g, C.grey, 0.0019, [-0.0085, 0.001, 0.0036]);
  orb(g, INK.pink, 0.0014, [0.0075, 0.0018, 0.0036]);
  orb(g, INK.cyan, 0.0014, [0.0108, -0.0004, 0.0036]);
}

/** A laptop open on the lap, its lid leaning away so the face still shows */
function laptop(g: Object3D) {
  const y = 0.0238;
  box(g, C.grey, [0.044, 0.0036, 0.028], [0, y, 0.021], { r: 0.0012 });
  const lid = group(g, [0, y + 0.0028, 0.0345]);
  lid.rotation.x = 0.28;
  box(lid, C.grey, [0.044, 0.028, 0.0026], [0, 0, 0], { r: 0.0012 });
  box(
    lid,
    oklch(0.62, 0.14, 250),
    [0.039, 0.023, 0.0006],
    [0, 0.0025, -0.0016],
    {
      glow: true,
    }
  );
  orb(lid, C.cream, 0.0032, [0, 0.014, 0.0014], [1, 1, 0.25]);
}

/** The figure, built facing +z with its feet on its origin. About 15 cm. */
function figure(
  parent: Object3D,
  look: Look,
  pose: Pose,
  prop: Prop,
  lax?: Slouch
) {
  const g = group(parent, [0, 0, 0], true);
  const sit = pose !== "stand";
  legs(g, look, pose);

  // Everything above the hips drops to the seat when sitting, and leans
  // from the hips when it slouches
  const hip = group(g, [0, sit ? SIT_HIP : HIP, 0]);
  if (lax) {
    hip.rotation.x = lax.body[0];
    hip.rotation.z = lax.body[1];
  }
  const up = group(hip, [0, -HIP, 0]);
  // The tee: a soft barrel with a hem and a round collar
  lathe(
    up,
    look.shirt,
    [
      [0, 0.0372],
      [0.0214, 0.0372],
      [0.0228, 0.0392],
      [0.0226, 0.047],
      [0.0216, 0.0555],
      [0.0198, 0.0628],
      [0.0162, 0.0676],
      [0.0104, 0.0712],
      [0.0062, 0.0724],
      [0, 0.0724],
    ],
    [0, 0, 0],
    0.84
  );
  ring(up, look.shirt, 0.0226, 0.0013, [0, 0.0386, 0], 0.84);
  ring(up, look.collar, 0.0066, 0.0015, [0, 0.0716, 0], 0.88);
  tube(up, look.skin, 0.0058, 0.0058, [0, 0.068, 0], [0, 0.078, 0]);
  arms(up, look, 0.0632, prop);
  if (prop === "pad") {
    pad(up, 0.0632);
  }
  // The head tips from the neck
  const neck = group(up, [0, 0.074, 0]);
  if (lax) {
    neck.rotation.x = lax.nod[0];
    neck.rotation.z = lax.nod[1];
  }
  head(neck, look, [0, 0.1035 - 0.074, 0.001]);

  if (prop === "laptop") {
    laptop(g);
  }
  return g;
}

/* ---------- Hiding them ---------- */

export interface Figure {
  id: string;
  /** Where it hides, in words, for the preview and the report */
  spot: string;
  node: Group;
  hit: Mesh;
  /** Points on it, in its own space, that must be in sight to pick it up */
  sights: Vector3[];
}

/** One relaxed way a figure can be at its spot */
interface Way {
  pose: Pose;
  /** Rolled onto its side, dozing; -1 or 1 picks the side */
  lie?: -1 | 1;
  /** Leaning hard to one side, as if peeking out round something */
  peek?: -1 | 1;
}

interface Hide {
  id: string;
  spot: string;
  /** A wall's letter hangs it on that wall, so it drops with the wall when
      the camera comes round behind it: n is the window wall, s the door's */
  on: "room" | "n" | "e" | "s" | "w";
  at: V3;
  turn: number;
  /** How far it may turn either way from `turn` and still fit its spot */
  swing: number;
  prop: Prop;
  ways: Way[];
}

const HIDES: Hide[] = [
  {
    id: "monitor",
    spot: "On the main desk, sat behind the gap between the two monitors with a laptop",
    on: "room",
    at: [1.38, 0.77, 0.19],
    turn: 0,
    swing: 0.35,
    prop: "laptop",
    ways: [{ pose: "sit" }],
  },
  {
    id: "tower",
    spot: "On the floor behind the PC tower, with a coffee",
    on: "room",
    at: [1.98, 0, 0.13],
    turn: -0.4,
    swing: 0.5,
    prop: "cup",
    ways: [{ pose: "stand" }, { pose: "sit" }, { pose: "stand", peek: 1 }],
  },
  {
    id: "rod",
    spot: "Sitting on the curtain rod, at its right end",
    on: "n",
    at: [3.84, 2.452, 0.13],
    turn: 0.3,
    swing: 0.3,
    prop: "wave",
    ways: [{ pose: "sit" }],
  },
  {
    id: "corner",
    spot: "Tucked in the corner behind the floor light, holding a tiny light",
    on: "room",
    at: [0.075, 0, 0.06],
    turn: -0.2,
    swing: 0.35,
    prop: "light",
    ways: [{ pose: "stand" }, { pose: "sit" }, { pose: "stand", peek: -1 }],
  },
  {
    id: "chair",
    spot: "Under the gaming chair, behind its gas lift",
    on: "room",
    at: [1.64, 0, 1.42],
    turn: -1.2,
    swing: 0.9,
    prop: "none",
    ways: [
      { pose: "sit" },
      { pose: "stand", lie: 1 },
      { pose: "stand", lie: -1 },
      { pose: "stand", peek: 1 },
    ],
  },
  {
    id: "bed",
    spot: "On the bed, in the gap between the pillow and the plush toys, sat up or dozing",
    on: "room",
    at: [4.12, 0.46, 2.93],
    turn: -Math.PI / 2,
    swing: 0.25,
    prop: "none",
    ways: [
      { pose: "sit" },
      { pose: "stand", lie: 1 },
      { pose: "stand", lie: -1 },
    ],
  },
  {
    id: "door",
    spot: "Perched on the end of the shelf over the door, beside the name, waving",
    on: "s",
    at: [0.7, 2.16, 3.288],
    turn: Math.PI,
    swing: 0.18,
    prop: "wave",
    ways: [{ pose: "perch" }],
  },
  {
    id: "tv",
    spot: "Perched on the drawers under the TV, with a game pad",
    on: "room",
    at: [2.17, 0.76, 2.928],
    turn: Math.PI,
    swing: 0.18,
    prop: "pad",
    ways: [{ pose: "perch" }],
  },
  {
    id: "shelf",
    spot: "Perched on the front edge of the high shelf on the left wall, between the leaning book and the lava lamp, legs dangling",
    on: "w",
    at: [0.272, 2.24, 0.885],
    turn: Math.PI / 2,
    swing: 0.15,
    prop: "none",
    ways: [{ pose: "perch" }],
  },
  {
    id: "cabinet",
    spot: "Perched on the far end of the last cabinet by the door, with a coffee",
    on: "room",
    at: [0.34, 0.76, 2.657],
    turn: 0,
    swing: 0.18,
    prop: "cup",
    ways: [{ pose: "perch" }],
  },
];

/** A small seeded random, so ?figures=<n> shows the same poses every time */
function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d_2b_79_f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** The seed for this visit: ?figures=<n> to pin it, otherwise new each load */
function visitSeed() {
  if (typeof window !== "undefined") {
    const pinned = Number(
      new URLSearchParams(window.location.search).get("figures")
    );
    if (Number.isFinite(pinned) && pinned > 0) {
      return pinned;
    }
  }
  return Math.floor(Math.random() * 1e9) + 1;
}

/** A figure's slouch: a whole-body lean from the feet, the upper body
    settling a little from the hips, and the head tipped to one side */
interface Slouch {
  yaw: number;
  roll: number;
  pitch: number;
  lift: number;
  body: [number, number];
  nod: [number, number];
}

function slouch(way: Way, rand: () => number, swing: number): Slouch {
  const pm = (n: number) => (rand() * 2 - 1) * n;
  const s: Slouch = {
    yaw: pm(swing),
    roll: pm(0.05),
    pitch: pm(0.04),
    lift: 0,
    body: [pm(0.1), pm(0.12)],
    nod: [pm(0.14), (rand() < 0.5 ? -1 : 1) * (0.1 + rand() * 0.18)],
  };
  if (way.pose === "sit") {
    // Leaning back a little, head up
    s.body[0] = -0.06 - rand() * 0.12;
  }
  if (way.pose === "perch") {
    // Upright on its edge, so the feet stay clear of what it sits on
    s.roll = 0;
    s.pitch = 0;
    s.body[0] = -0.02 - rand() * 0.07;
  }
  if (way.peek) {
    // Leans out from the feet, so the head and shoulders come round the edge
    s.roll = way.peek * (0.24 + rand() * 0.08);
    s.nod[1] = -way.peek * (0.2 + rand() * 0.1);
  }
  if (way.lie) {
    // On its side with the head a little up, as if dozing on its arm
    s.roll = way.lie * 1.32;
    s.pitch = 0;
    s.lift = 0.013;
    s.body = [0, 0];
    s.nod = [0.1, way.lie * -0.38];
  }
  return s;
}

interface Paint {
  body: Material;
  hair: Material;
}

/** Glossy vinyl paint, softer on the hair so its shine spreads instead of
    making a hard white spot, and a shinier one for the gold figure */
function vinyl(metal: boolean): Paint {
  return {
    body: new MeshStandardMaterial({
      vertexColors: true,
      roughness: metal ? 0.34 : 0.54,
      metalness: metal ? 0.35 : 0,
    }),
    // A low specular, so the shine on near black hair stays a soft grey sheen
    // and never burns out to a flat spot of the light's colour
    hair: new MeshPhysicalMaterial({
      vertexColors: true,
      roughness: metal ? 0.4 : 0.5,
      metalness: metal ? 0.35 : 0,
      specularIntensity: metal ? 1 : 0.3,
    }),
  };
}

/** Swaps the room's print paint for the vinyl, and marks the meshes so the
    room still counts them as solid when it checks what can be seen */
function repaint(node: Object3D, mats: Mats, paint: Paint) {
  node.traverse((child) => {
    const mesh = child as Mesh;
    if (mesh.isMesh && mesh.material === mats.solid) {
      mesh.material = mesh.parent?.userData.hair ? paint.hair : paint.body;
      mesh.userData.fig = true;
    }
  });
}

export function buildFigures(
  root: Object3D,
  /** The walls by letter, for the figures that hang on one */
  walls: Partial<Record<string, Object3D>>,
  mats: Mats,
  reveal: boolean
) {
  const paint = vinyl(false);
  // Each visit they are found in new, relaxed poses
  const rand = seeded(visitSeed());
  const figures: Figure[] = HIDES.map((h) => {
    const way = h.ways[Math.floor(rand() * h.ways.length)];
    const lax = slouch(way, rand, h.swing);
    const sit = way.pose !== "stand";
    const holder = group(walls[h.on] ?? root, h.at, true);
    holder.rotation.y = h.turn + lax.yaw;
    const body = figure(holder, LOOK, way.pose, h.prop, lax);
    body.rotation.set(lax.pitch, 0, lax.roll);
    body.position.y = lax.lift;
    weld(holder, mats);
    repaint(holder, mats, paint);
    body.updateMatrix();
    // A press only needs to land near it: a box a good deal bigger than it,
    // leaning or lying with it
    const hit = new ThreeMesh(new BoxGeometry(0.11, 0.17, 0.11));
    hit.position.set(0, 0.07, 0);
    hit.layers.set(2);
    hit.userData.figure = h.id;
    body.add(hit);
    if (reveal) {
      beacon(holder);
    }
    return {
      id: h.id,
      spot: h.spot,
      node: holder,
      hit,
      // The face and the tummy, carried through its lean into the holder
      sights: [
        new Vector3(0, sit ? 0.076 : 0.105, 0.03),
        new Vector3(0, sit ? 0.03 : 0.05, 0.018),
      ].map((v) => v.applyMatrix4(body.matrix)),
    };
  });

  // The prize: a gold one on a little plinth, on the front corner of the
  // MALM, looking into the room. Hidden until every figure is found.
  const gold = group(root, [0.37, MALM.h, MALM_Z - 0.28], true);
  gold.rotation.y = 0.9 + (rand() * 2 - 1) * 0.45;
  lathe(
    gold,
    GOLD_DEEP,
    [
      [0, 0],
      [0.054, 0],
      [0.056, 0.003],
      [0.052, 0.02],
      [0.049, 0.022],
      [0, 0.022],
    ],
    [0, 0, 0]
  );
  lathe(
    gold,
    GOLD,
    [
      [0, 0.021],
      [0.049, 0.021],
      [0.05, 0.025],
      [0.047, 0.028],
      [0, 0.028],
    ],
    [0, 0, 0]
  );
  // The prize keeps standing and waving on its plinth, but in its own slouch
  const statue = figure(
    gold,
    GOLD_LOOK,
    "stand",
    "wave",
    slouch({ pose: "stand" }, rand, 0)
  );
  statue.position.y = 0.028;
  statue.scale.setScalar(1.35);
  weld(gold, mats);
  repaint(gold, mats, vinyl(true));
  gold.visible = false;

  return { figures, gold };
}

/** For checking the hiding spots: a ring and a beam that show through walls */
function beacon(parent: Object3D) {
  const mat = new MeshBasicMaterial({
    color: INK.pink,
    transparent: true,
    opacity: 0.85,
    depthTest: false,
  });
  const halo = new ThreeMesh(new TorusGeometry(0.085, 0.006, 6, 32), mat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.004;
  halo.renderOrder = 10;
  parent.add(halo);
  const beam = new ThreeMesh(
    new CylinderGeometry(0.006, 0.006, 0.5, 8),
    new MeshBasicMaterial({
      color: INK.pink,
      transparent: true,
      opacity: 0.45,
      depthTest: false,
    })
  );
  beam.position.y = 0.42;
  beam.renderOrder = 10;
  parent.add(beam);
}
