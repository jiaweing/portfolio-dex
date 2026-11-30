import {
  BufferGeometry,
  type Color,
  Float32BufferAttribute,
  Group,
  type Object3D,
} from "three";
import { ball, box, cyl, INK, oklch, shape } from "./kit";

/* The body of a desk mouse, as one sculpted shell instead of a ball with two
   slabs on it. The shell is a single smooth surface: a rounded footprint that
   is a touch wider at the palm, a back that rises to a hump behind the middle
   and slopes down to a blunt nose. It is cut into three panels, the palm and
   the two keys, with a darker body showing in the gaps between them, so the
   button split reads the way it does on a real one. */

type P3 = [number, number, number];

export interface MouseSize {
  wide: number;
  tall: number;
  long: number;
}

/** How square the footprint is: 2 is an ellipse, more is boxier */
const FOOT = 2.8;
/** Where along the body the back is highest: -1 is the nose, 1 the tail */
const PEAK = 0.2;
/** Where the keys end at the sides, and how far further back at the middle */
const SEAM = -0.14;
const BOW = 0.16;
/** Half of the gap between a key and the palm, along the body */
const GAP = 0.03;
/** Half of the groove between the two keys, in metres */
const GROOVE = 0.0024;
/** The darker body under the panels, a little smaller all round */
const UNDER: P3 = [0.96, 0.94, 0.97];
const WHOLE: P3 = [1, 1, 1];

const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

/** Half the width of the body at `v` along it */
function halfWidth(o: MouseSize, v: number) {
  const av = Math.min(1, Math.abs(v));
  return (o.wide / 2) * (1 - av ** FOOT) ** (1 / FOOT) * (0.94 + 0.06 * v);
}

/** A point on the shell: u runs across (-1 to 1), v from nose (-1) to tail */
function point(o: MouseSize, u: number, v: number): P3 {
  const au = Math.min(1, Math.abs(u));
  const av = Math.min(1, Math.abs(v));
  // 0 at the middle of the back, 1 all round the edge where it meets the desk
  const rim = Math.min(
    1,
    (au ** FOOT * (1 - av ** FOOT) + av ** FOOT) ** (1 / FOOT)
  );
  const k = v < PEAK ? (PEAK - v) / (PEAK + 1) : (v - PEAK) / (1 - PEAK);
  const top = o.tall * (v < PEAK ? 1 - 0.42 * k ** 1.5 : 1 - 0.38 * k * k);
  return [
    u * halfWidth(o, v),
    top * (1 - rim ** 3) ** (1 / 2.2),
    (o.long / 2) * v,
  ];
}

/** Which way the shell faces at a point, read off the surface itself, so
    panels cut from it shade as one body */
function facing(o: MouseSize, u: number, v: number, scale: P3): P3 {
  const cu = clamp(u, -0.985, 0.985);
  const cv = clamp(v, -0.985, 0.985);
  const h = 0.01;
  const a = point(o, cu - h, cv);
  const b = point(o, cu + h, cv);
  const c = point(o, cu, cv - h);
  const d = point(o, cu, cv + h);
  const du: P3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const dv: P3 = [d[0] - c[0], d[1] - c[1], d[2] - c[2]];
  const n: P3 = [
    (dv[1] * du[2] - dv[2] * du[1]) / scale[0],
    (dv[2] * du[0] - dv[0] * du[2]) / scale[1],
    (dv[0] * du[1] - dv[1] * du[0]) / scale[2],
  ];
  const len = Math.hypot(n[0], n[1], n[2]) || 1;
  return [n[0] / len, n[1] / len, n[2] / len];
}

/** A panel of the shell. `where` maps the panel's own grid (0 to 1 each way)
    onto the shell. */
function panel(
  o: MouseSize,
  scale: P3,
  where: (a: number, b: number) => [number, number],
  na: number,
  nb: number
) {
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= na; i++) {
    for (let j = 0; j <= nb; j++) {
      const [u, v] = where(i / na, j / nb);
      const p = point(o, u, v);
      pos.push(p[0] * scale[0], p[1] * scale[1], p[2] * scale[2]);
      nor.push(...facing(o, u, v, scale));
    }
  }
  const row = nb + 1;
  const tri = (a: number, b: number, c: number) => {
    // Wound so the front is the side the surface faces
    const ax = pos[b * 3] - pos[a * 3];
    const ay = pos[b * 3 + 1] - pos[a * 3 + 1];
    const az = pos[b * 3 + 2] - pos[a * 3 + 2];
    const bx = pos[c * 3] - pos[a * 3];
    const by = pos[c * 3 + 1] - pos[a * 3 + 1];
    const bz = pos[c * 3 + 2] - pos[a * 3 + 2];
    const fx = ay * bz - az * by;
    const fy = az * bx - ax * bz;
    const fz = ax * by - ay * bx;
    const out =
      fx * (nor[a * 3] + nor[b * 3] + nor[c * 3]) +
      fy * (nor[a * 3 + 1] + nor[b * 3 + 1] + nor[c * 3 + 1]) +
      fz * (nor[a * 3 + 2] + nor[b * 3 + 2] + nor[c * 3 + 2]);
    if (out >= 0) {
      idx.push(a, b, c);
    } else {
      idx.push(a, c, b);
    }
  };
  for (let i = 0; i < na; i++) {
    for (let j = 0; j < nb; j++) {
      const a = i * row + j;
      tri(a, a + 1, a + row);
      tri(a + 1, a + row + 1, a + row);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  geo.setIndex(idx);
  return geo;
}

const QUARTER = Math.PI / 2;
/** Evenly spaced round a curve, so the grid is finest where the shell turns
    down to the desk */
const swing = (from: number, to: number, t: number) =>
  Math.sin(Math.asin(from) + (Math.asin(to) - Math.asin(from)) * t);

/** The shell of a mouse, nose toward -z, standing on the origin */
export function mouseShell(o: MouseSize) {
  const seam = (u: number) => SEAM + BOW * (1 - u * u);
  const across = (a: number) => Math.sin(-QUARTER + Math.PI * a);
  const key = (side: number) =>
    panel(
      o,
      WHOLE,
      (a, b) => {
        // The seam is found from where the key would be without the groove,
        // then the inner edge is held a fixed width from the middle
        const edge = GROOVE / halfWidth(o, 0);
        const rough = edge + (1 - edge) * Math.sin(QUARTER * a);
        const v = swing(-1, seam(rough) - GAP, b);
        const inner = Math.min(0.6, GROOVE / Math.max(1e-6, halfWidth(o, v)));
        const u = inner + (1 - inner) * Math.sin(QUARTER * a);
        return [side * u, v];
      },
      9,
      14
    );
  return {
    /** The darker body that shows in the split */
    under: panel(
      o,
      UNDER,
      (a, b) => [across(a), swing(-1, 1, b)],
      18,
      22
    ),
    palm: panel(
      o,
      WHOLE,
      (a, b) => {
        const u = across(a);
        return [u, swing(seam(u) + GAP, 1, b)];
      },
      18,
      12
    ),
    keys: [key(-1), key(1)],
    /** A point on the shell, to stand a wheel or a button on */
    at: (u: number, v: number) => point(o, u, v),
  };
}

const TURN = Math.PI / 2;
/** Where the wheel stands in the groove */
const WHEEL_AT = -0.5;

interface MousePaint {
  body: Color;
  keys: Color;
  /** The darker body that shows in the split */
  split: Color;
  wheel: Color;
}

/** A mouse, nose toward -z, standing on `at`: the shell in its three
    panels, and the wheel standing up out of the groove between the keys */
function mouse(
  parent: Object3D,
  at: P3,
  rotY: number,
  o: MouseSize & MousePaint
) {
  const g = new Group();
  g.position.set(...at);
  g.rotation.y = rotY;
  parent.add(g);
  const shell = mouseShell(o);
  shape(g, shell.under, o.split, [0, 0, 0]);
  shape(g, shell.palm, o.body, [0, 0, 0]);
  for (const key of shell.keys) {
    shape(g, key, o.keys, [0, 0, 0]);
  }
  const [, y, z] = shell.at(0, WHEEL_AT);
  cyl(g, o.wheel, [0.0095, 0.0095, 0.0052], [0, 0, 0], {
    rot: [0, 0, TURN],
    r: 0.0018,
  }).position.set(0, y - 0.0042, z);
  return { g, on: shell.at };
}

/** Logitech G502 LIGHTSPEED, nose toward -z: black and low, a thumb wing
    with two side buttons over it, a metal wheel and the lit G on the palm */
export function g502(parent: Object3D, at: P3, rotY: number) {
  const black = oklch(0.27, 0.014, 285);
  const keys = oklch(0.35, 0.014, 282);
  const { g, on } = mouse(parent, at, rotY, {
    wide: 0.07,
    tall: 0.04,
    long: 0.13,
    body: black,
    keys,
    split: oklch(0.15, 0.012, 285),
    wheel: oklch(0.66, 0.012, 265),
  });
  ball(g, black, 0.03, [-0.036, 0.004, 0.012], { squash: [0.62, 0.3, 1.25] });
  for (const v of [-0.14, 0.14]) {
    const [x, y, z] = on(-0.9, v);
    box(g, keys, [0.004, 0.007, 0.015], [x - 0.0008, y - 0.002, z], {
      r: 0.0015,
    });
  }
  const [, y, z] = on(0, 0.56);
  ball(g, INK.cyan, 0.006, [0, y + 0.0004, z], {
    glow: true,
    squash: [1, 0.25, 1],
  });
  return g;
}

/** Logitech MX Master 3 in Graphite, nose toward -z: a tall sculpted back,
    a thumb rest on the left with its side wheel, and the steel wheel */
export function mxMaster(parent: Object3D, at: P3, rotY: number) {
  const steel = oklch(0.82, 0.006, 250);
  const { g, on } = mouse(parent, at, rotY, {
    wide: 0.076,
    tall: 0.05,
    long: 0.126,
    body: oklch(0.4, 0.008, 260),
    keys: oklch(0.46, 0.008, 260),
    split: oklch(0.24, 0.008, 260),
    wheel: steel,
  });
  ball(g, oklch(0.34, 0.008, 260), 0.03, [-0.039, 0.008, 0.018], {
    squash: [0.8, 0.4, 1.5],
  });
  const [x, y, z] = on(-0.93, 0.02);
  cyl(g, steel, [0.0065, 0.0065, 0.015], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(x - 0.0012, y + 0.002, z);
  return g;
}
