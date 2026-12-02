import {
  BufferGeometry,
  Color,
  DataTexture,
  Float32BufferAttribute,
  LinearFilter,
  LinearSRGBColorSpace,
  type Material,
  Matrix3,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  type Object3D,
  RedFormat,
  RepeatWrapping,
  RGBAFormat,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
} from "three";
import { clamp, lerp, smoothstep } from "@/lib/math";
import { GRADIENT, LCH } from "./palette";
import { type SoftBox, softBox, softCyl } from "./soft";

/* The building kit for the room. Everything in the scene is made from a few
   soft shapes with one flat colour each: no hard corners and no outlines.
   Shapes that never move on their own are welded into a single mesh per
   group, so the whole room draws in well under a hundred calls and stays
   light on a laptop GPU. */

/** A point or a size in the room, in metres */
export type V3 = [number, number, number];

/** An OKLCH colour, as written in the page's stylesheet */
export function oklch(l: number, c: number, hDeg: number) {
  const h = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l1 = (l + 0.396_337_777_4 * a + 0.215_803_757_3 * b) ** 3;
  const m1 = (l - 0.105_561_345_8 * a - 0.063_854_172_8 * b) ** 3;
  const s1 = (l - 0.089_484_177_5 * a - 1.291_485_548 * b) ** 3;
  return new Color().setRGB(
    clamp(4.076_741_662_1 * l1 - 3.307_711_591_3 * m1 + 0.230_969_929_2 * s1),
    clamp(-1.268_438_004_6 * l1 + 2.609_757_401_1 * m1 - 0.341_319_396_5 * s1),
    clamp(-0.004_196_086_3 * l1 - 0.703_418_614_7 * m1 + 1.707_614_701 * s1),
    LinearSRGBColorSpace
  );
}

/** The seven spot inks of the 2026 gradient, and the print's ink and paper */
export const INK = {
  amber: oklch(...LCH.amber),
  pink: oklch(...LCH.pink),
  magenta: oklch(...LCH.magenta),
  indigo: oklch(...LCH.indigo),
  cyan: oklch(...LCH.cyan),
  green: oklch(...LCH.green),
  lime: oklch(...LCH.lime),
  ink: oklch(...LCH.ink),
  ink2: oklch(...LCH.ink2),
  paper: oklch(...LCH.paper),
  paper2: oklch(...LCH.paper2),
  paper3: oklch(...LCH.paper3),
};

export const INK_LIST = [
  INK.amber,
  INK.pink,
  INK.magenta,
  INK.indigo,
  INK.cyan,
  INK.green,
  INK.lime,
];

/** The 2026 gradient at t (0 to 1, loops), blended in OKLCH like the CSS one */
export function foilAt(t: number) {
  const n = GRADIENT.length;
  const x = (((t % 1) + 1) % 1) * n;
  const i = Math.floor(x) % n;
  const f = x - Math.floor(x);
  const a = GRADIENT[i];
  const b = GRADIENT[(i + 1) % n];
  let dh = b[2] - a[2];
  if (dh > 180) {
    dh -= 360;
  }
  if (dh < -180) {
    dh += 360;
  }
  return oklch(lerp(a[0], b[0], f), lerp(a[1], b[1], f), a[2] + dh * f);
}

/** How fast the gradient travels along every light strip: turns a second.
    Quick enough that the colours can be seen running along the ceiling. */
export const FOIL_SPEED = 0.1;

/** The gradient as a strip texture that can slide for ever without a seam */
export function foilTexture(size = 256) {
  const data = new Uint8Array(size * 4);
  for (let i = 0; i < size; i++) {
    const c = foilAt(i / size).convertLinearToSRGB();
    data[i * 4] = Math.round(c.r * 255);
    data[i * 4 + 1] = Math.round(c.g * 255);
    data[i * 4 + 2] = Math.round(c.b * 255);
    data[i * 4 + 3] = 255;
  }
  const tex = new DataTexture(data, size, 1, RGBAFormat);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** Four tones of light, like a print, that melt into each other where they
    meet, so a rolled edge shades softly and never shows a hard band */
function toonSteps() {
  const tones = [124, 180, 228, 255];
  const size = 128;
  const data = new Uint8Array(size);
  for (let i = 0; i < size; i++) {
    const x = (i / (size - 1)) * tones.length - 0.5;
    const at = clamp(Math.floor(x), 0, tones.length - 2);
    // Flat through the middle of each tone, blended across the joins
    const blend = smoothstep((x - at - 0.5) / 0.42 + 0.5);
    data[i] = Math.round(lerp(tones[at], tones[at + 1], blend));
  }
  const tex = new DataTexture(data, size, 1, RedFormat);
  tex.minFilter = LinearFilter;
  tex.magFilter = LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export interface Mats {
  solid: MeshToonMaterial;
  /** The same paint with a warm lift, for whatever the pointer is on */
  hot: MeshToonMaterial;
  glow: MeshBasicMaterial;
  foil: MeshBasicMaterial;
  steps: DataTexture;
}

export function createMats(): Mats {
  const steps = toonSteps();
  const solid = new MeshToonMaterial({
    vertexColors: true,
    gradientMap: steps,
  });
  const hot = solid.clone();
  hot.emissive = INK.amber.clone();
  hot.emissiveIntensity = 0.16;
  // The warm lift follows the paint under it: all of it on light things, a
  // trace on black ones, which a flat glow turns brown
  hot.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
      totalEmissiveRadiance *= clamp(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) * 4.0, 0.08, 1.0);`
    );
  };
  return {
    steps,
    solid,
    hot,
    glow: new MeshBasicMaterial({ vertexColors: true }),
    foil: new MeshBasicMaterial({ map: foilTexture() }),
  };
}

interface PartOpts {
  /** Lit by nothing: neon, LEDs. "screen" for a screen, which stays on as a
      faint glow when the room's lights go off (lights-out.ts) */
  glow?: boolean | "screen";
  rot?: V3;
}

type Tint = Color | string;
const tint = (c: Tint) => (typeof c === "string" ? new Color(c) : c);

function place(mesh: Mesh, at: V3, lift: number) {
  mesh.position.set(at[0], at[1] + lift, at[2]);
}

function tag(geo: BufferGeometry, color: Tint, opts: PartOpts = {}) {
  const mesh = new Mesh(geo);
  mesh.userData.part = { color: tint(color), ...opts };
  if (opts.rot) {
    mesh.rotation.set(...opts.rot);
  }
  return mesh;
}

/** A soft box. `at` is the centre of its base. */
export function box(
  parent: Object3D,
  color: Tint,
  size: V3,
  at: V3,
  opts?: PartOpts & SoftBox
) {
  const mesh = tag(softBox(size, opts), color, opts);
  place(mesh, at, size[1] / 2);
  parent.add(mesh);
  return mesh;
}

/** A cylinder or cone with rolled rims, standing on `at` */
export function cyl(
  parent: Object3D,
  color: Tint,
  size: [top: number, bottom: number, height: number],
  at: V3,
  opts?: PartOpts & { r?: number }
) {
  const mesh = tag(softCyl(size[0], size[1], size[2], opts?.r), color, opts);
  place(mesh, at, size[2] / 2);
  parent.add(mesh);
  return mesh;
}

/** How finely a ball is cut: the bigger it is, the rounder it has to look */
function ballCut(radius: number): [number, number] {
  if (radius < 0.02) {
    return [8, 6];
  }
  if (radius < 0.06) {
    return [14, 10];
  }
  return radius < 0.12 ? [20, 14] : [28, 18];
}

/** A ball. `at` is its centre. */
export function ball(
  parent: Object3D,
  color: Tint,
  radius: number,
  at: V3,
  opts?: PartOpts & { squash?: V3 }
) {
  const mesh = tag(new SphereGeometry(radius, ...ballCut(radius)), color, opts);
  mesh.position.set(...at);
  if (opts?.squash) {
    mesh.scale.set(...opts.squash);
  }
  parent.add(mesh);
  return mesh;
}

const UP = new Vector3(0, 1, 0);

/** A shape built upright along y, stood on the line from one point to
    another with its middle halfway along. `make` builds it at a length. */
export function between(from: V3, to: V3, make: (length: number) => Mesh) {
  const start = new Vector3(...from);
  const run = new Vector3(...to).sub(start);
  const mesh = make(run.length());
  mesh.position.copy(start).addScaledVector(run, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, run.normalize());
  return mesh;
}

/** Any other shape, tagged so it welds with the rest */
export function shape(
  parent: Object3D,
  geo: BufferGeometry,
  color: Tint,
  at: V3,
  opts?: PartOpts
) {
  const mesh = tag(geo, color, opts);
  mesh.position.set(...at);
  parent.add(mesh);
  return mesh;
}

class Weld {
  pos: number[] = [];
  nor: number[] = [];
  col: number[] = [];
  idx: number[] = [];

  /** Each shape keeps its own normals: flat where it is flat, soft where it
      curves */
  add(geo: BufferGeometry, matrix: Matrix4, color: Color) {
    const p = geo.attributes.position;
    const n = geo.attributes.normal;
    const base = this.pos.length / 3;
    const nm = new Matrix3().getNormalMatrix(matrix);
    const v = new Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(matrix);
      this.pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
      this.nor.push(v.x, v.y, v.z);
      this.col.push(color.r, color.g, color.b);
    }
    const count = geo.index ? geo.index.count : p.count;
    for (let i = 0; i < count; i++) {
      this.idx.push(base + (geo.index ? geo.index.getX(i) : i));
    }
  }

  build() {
    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(this.pos, 3));
    geo.setAttribute("normal", new Float32BufferAttribute(this.nor, 3));
    geo.setAttribute("color", new Float32BufferAttribute(this.col, 3));
    geo.setIndex(this.idx);
    return geo;
  }
}

/**
 * Welds every tagged shape under `root` into one lit mesh and one unlit
 * mesh. A child marked `userData.own` is welded on its own, so it can still
 * move by itself.
 */
export function weld(root: Object3D, mats: Mats) {
  root.updateMatrixWorld(true);
  const inv = new Matrix4().copy(root.matrixWorld).invert();
  const solid = new Weld();
  const glow = new Weld();
  const screen = new Weld();
  const used: Mesh[] = [];
  const m = new Matrix4();

  interface Part {
    color: Color;
    glow?: PartOpts["glow"];
  }
  const into = (data: Part) => {
    if (data.glow === "screen") {
      return screen;
    }
    return data.glow ? glow : solid;
  };

  const walk = (node: Object3D) => {
    for (const child of [...node.children]) {
      const data = child.userData.part as Part | undefined;
      const mesh = child as Mesh;
      if (child.userData.own) {
        weld(child, mats);
      } else if (data && mesh.isMesh) {
        m.multiplyMatrices(inv, mesh.matrixWorld);
        into(data).add(mesh.geometry, m, data.color);
        used.push(mesh);
      } else {
        walk(child);
      }
    }
  };
  walk(root);

  for (const mesh of used) {
    mesh.removeFromParent();
    mesh.geometry.dispose();
  }
  if (solid.pos.length > 0) {
    const mesh = new Mesh(solid.build(), mats.solid);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  if (glow.pos.length > 0) {
    root.add(new Mesh(glow.build(), mats.glow));
  }
  if (screen.pos.length > 0) {
    const mesh = new Mesh(screen.build(), screenGlow(mats.glow));
    // As solid as the rest, for telling whether a figure can be seen
    mesh.userData.solid = true;
    root.add(mesh);
  }
}

const screenGlows = new WeakMap<Material, Material>();

/** The glow of the screens drawn without a picture: one material for each
    glow, tagged so lights off turns it down to a faint glow, not out */
function screenGlow(glow: Material) {
  let mat = screenGlows.get(glow);
  if (!mat) {
    mat = glow.clone();
    mat.userData.light = "screen";
    screenGlows.set(glow, mat);
  }
  return mat;
}

/** Squeezes a shape's texture into one slice of the gradient strip */
export function foilSlice(geo: BufferGeometry, from: number, to: number) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setX(i, lerp(from, to, uv.getX(i)));
  }
  uv.needsUpdate = true;
  return geo;
}
