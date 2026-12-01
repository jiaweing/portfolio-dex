import {
  AdditiveBlending,
  AlwaysDepth,
  AlwaysStencilFunc,
  BoxGeometry,
  type BufferGeometry,
  CircleGeometry,
  type Color,
  ConeGeometry,
  EqualStencilFunc,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  Quaternion,
  ReplaceStencilOp,
  Vector3,
} from "three";
import { clamp, hash, lerp } from "@/lib/math";
import { TURN } from "../builders/base";
import { oklch } from "../kit";
import { type Slide, slideFor } from "../outside/common";
import { BALL_SHADE, BOX_SHADE, shaded } from "../outside/shaded";

/* Further in, for real. Behind the shirts the back of the wardrobe is gone,
   and a wood at night goes on and on: pines near and far, a lamp post alight
   among them, and snow coming down between them all. Turn the room and the
   near trees slide past the far ones.

   The wardrobe stands against the outer wall, so the wood really is out
   past the back of the room. It is drawn the way the estate outside the
   window is (outside.ts): the opening marks the pixels it covers (the
   stencil, with its own number so it never mixes with the window's), a
   night sky is laid on those pixels as far away as there is, and the wood
   draws over it, sorted by depth, on those pixels only. So nothing of it
   can ever show anywhere but through the wardrobe.

   The camera has no perspective, so the far trees are built smaller, the way
   a diorama is. The view also leans to a gentler slide than the true one
   (as the estate does), or the wardrobe, which the home view sees nearly
   edge on, would only ever show the wood from the side. All of it is unlit,
   with the shading baked into the shapes: four draws and a glow. */

/** The number the opening marks its pixels with. The window marks 1 */
export const WOODS_STENCIL = 4;
/** Half the width of the opening, and its bottom and top */
const HALF = 0.235;
const SILL = 0.12;
const LINTEL = 1.98;
/** How far back the wood goes */
const DEEP = 3.2;
/** How deep the inside of the wardrobe is before the wood starts */
const REVEAL = 0.1;
/** The gentler slide the wood is drawn to, at most, each way */
const A_SOFT = 0.75;
const K_SOFT = 0.4;
/** Past this the opening is a sliver: the lean stops growing */
const CAP = 6;
/** The lamp post: across, how far back, and the height of its lantern */
const LAMP = { x: -0.22, d: 0.42, y: 1.27 };

interface Piece {
  m: Matrix4;
  c: Color;
}

const NIGHT_TOP = oklch(0.2, 0.06, 272);
const NIGHT_LOW = oklch(0.4, 0.075, 262);
const HAZE = oklch(0.42, 0.07, 262);
const WARM = oklch(0.82, 0.12, 72);
const SNOW = oklch(0.9, 0.03, 245);
const SNOW_LIT = oklch(0.95, 0.02, 235);
const PINE = oklch(0.4, 0.085, 168);
const PINE_DARK = oklch(0.31, 0.065, 178);
const TRUNK = oklch(0.34, 0.05, 50);
const IRON = oklch(0.24, 0.012, 285);
const LANTERN = oklch(0.93, 0.15, 85);
const INSIDE = oklch(0.42, 0.015, 280);
const INSIDE_TOP = oklch(0.32, 0.014, 280);
const FLOOR = oklch(0.46, 0.06, 58);

/** Within reach of an onlooker's eye at `d` back, any way round, and a
    little more */
const span = (d: number) => A_SOFT * d + HALF + 0.25;

const isLite = () =>
  typeof window !== "undefined" &&
  Boolean(window.matchMedia?.("(max-width: 760px)").matches);

/**
 * Builds the wood behind the opening at the front of the wardrobe: `face`
 * is the plane of the opening (the room's x) and `mid` its middle along the
 * wall (the room's z). Hands back the wood, hidden, and what moves its snow.
 */
export function buildDeepWoods(root: Object3D, face: number, mid: number) {
  const lite = isLite();
  // The wood's own frame: x along the opening, y up, and +z out of the
  // opening into the room, so a thing `d` back stands at z = -d
  const woods = new Group();
  woods.position.set(face, 0, mid);
  woods.rotation.y = -TURN;
  woods.visible = false;
  root.add(woods);

  const boxes: Piece[] = [];
  const cones: Piece[] = [];
  const balls: Piece[] = [];
  const at = new Vector3();
  const size = new Vector3();
  const still = new Quaternion();
  const put = (
    list: Piece[],
    x: number,
    y: number,
    d: number,
    dims: [number, number, number],
    c: Color
  ) => {
    const m = new Matrix4().compose(at.set(x, y, -d), still, size.set(...dims));
    list.push({ m, c });
    return list.length - 1;
  };
  /** Its colour where it stands: warmed near the lantern, and hazier the
      further back it is */
  const tone = (base: Color, x: number, y: number, d: number) => {
    const near = Math.hypot(x - LAMP.x, y - LAMP.y, d - LAMP.d);
    const c = base.clone().lerp(WARM, clamp(1 - near / 0.7) ** 2 * 0.5);
    return c.lerp(HAZE, clamp((d - 0.3) / (DEEP - 0.3)) ** 0.9 * 0.75);
  };

  /* ---------- The inside of the wardrobe, and the ground ---------- */

  const r = REVEAL / 2;
  put(boxes, -HALF - 0.1, 1.15, r, [0.2, 2.3, REVEAL], INSIDE);
  put(boxes, HALF + 0.1, 1.15, r, [0.2, 2.3, REVEAL], INSIDE);
  put(boxes, 0, LINTEL + 0.16, r, [HALF * 2 + 0.4, 0.32, REVEAL], INSIDE_TOP);
  put(boxes, 0, SILL - 0.16, r, [HALF * 2 + 0.4, 0.32, REVEAL], FLOOR);
  // The snow starts where the wardrobe ends, lying a little deep, and some
  // of it has got in onto the wardrobe floor
  const wide = span(DEEP) * 2;
  put(
    boxes,
    0,
    SILL - 0.14,
    (REVEAL + DEEP) / 2,
    [wide, 0.3, DEEP - REVEAL],
    SNOW
  );
  put(balls, 0.04, SILL, REVEAL * 0.8, [0.16, 0.025, 0.07], SNOW);
  put(balls, -0.12, SILL, REVEAL * 0.9, [0.09, 0.018, 0.05], SNOW);

  /* ---------- The pines ---------- */

  const ground = SILL + 0.01;
  const pine = (x: number, d: number, s: number, seed: number) => {
    const green = PINE.clone().lerp(PINE_DARK, hash(seed + 0.3));
    put(
      boxes,
      x,
      ground + 0.09 * s,
      d,
      [0.035 * s, 0.2 * s, 0.035 * s],
      tone(TRUNK, x, ground, d)
    );
    [
      [0.2, 0.42],
      [0.15, 0.36],
      [0.1, 0.3],
    ].forEach(([w, h], i) => {
      const base = ground + (0.14 + i * 0.3) * s;
      const top = base + h * s;
      put(
        cones,
        x,
        base + (h * s) / 2,
        d,
        [w * s, h * s, w * s],
        tone(green, x, base, d)
      );
      put(
        cones,
        x,
        top + 0.004 * s - h * s * 0.21,
        d,
        [w * s * 0.44, h * s * 0.42, w * s * 0.44],
        tone(SNOW_LIT, x, top, d)
      );
    });
    if (d < 1.8) {
      put(
        balls,
        x,
        ground,
        d,
        [0.12 * s, 0.035 * s, 0.1 * s],
        tone(SNOW, x, ground, d)
      );
    }
  };
  /** Rows of trees: how far back, how far apart, and how big */
  const rows: [number, number, number, number][] = [
    [0.4, 0.34, 1.15, 1.6],
    [0.7, 0.36, 1.0, 1.4],
    [1.0, 0.34, 0.85, 1.15],
    [1.35, 0.32, 0.75, 1.0],
    [1.7, 0.3, 0.65, 0.9],
    [2.1, 0.26, 0.55, 0.78],
    [2.5, 0.24, 0.5, 0.7],
    [2.9, 0.22, 0.45, 0.62],
  ];
  let seed = 0;
  for (const [d0, apart, small, big] of rows) {
    const gap = lite ? apart * 1.35 : apart;
    const reach = span(d0) + 0.2;
    const count = Math.ceil((reach * 2) / gap);
    for (let i = 0; i < count; i++) {
      seed++;
      const x = -reach + (i + 0.5 + (hash(seed) - 0.5) * 0.7) * gap;
      const d = d0 + (hash(seed + 0.5) - 0.5) * 0.2;
      // Room round the lamp post, so it stands in a little clearing
      const clear = Math.abs(x - LAMP.x) < 0.22 && Math.abs(d - LAMP.d) < 0.3;
      if (d < 0.3 || clear) {
        continue;
      }
      pine(x, d, lerp(small, big, hash(seed + 0.7)), seed);
    }
  }
  // Low snowy hills at the back, fading into the night
  for (let x = -span(DEEP); x < span(DEEP); x += 0.9) {
    const d = DEEP - 0.1 + hash(x + 40) * 0.3;
    put(
      balls,
      x,
      SILL,
      d,
      [0.7, 0.18 + hash(x + 41) * 0.25, 0.3],
      SNOW.clone().lerp(HAZE, 0.82)
    );
  }

  /* ---------- The lamp post ---------- */

  const lx = LAMP.x;
  const ld = LAMP.d;
  const iron = tone(IRON, lx, 0.6, ld);
  put(boxes, lx, ground + 0.03, ld, [0.05, 0.06, 0.05], iron);
  put(boxes, lx, ground + 0.54, ld, [0.02, 1.08, 0.02], iron);
  put(boxes, lx, LAMP.y - 0.06, ld, [0.034, 0.02, 0.034], iron);
  put(boxes, lx, LAMP.y - 0.048, ld, [0.075, 0.012, 0.075], iron);
  put(boxes, lx, LAMP.y, ld, [0.06, 0.09, 0.06], LANTERN);
  put(boxes, lx, LAMP.y + 0.05, ld, [0.085, 0.014, 0.085], iron);
  put(cones, lx, LAMP.y + 0.085, ld, [0.05, 0.06, 0.05], iron);
  put(balls, lx, LAMP.y + 0.122, ld, [0.012, 0.012, 0.012], iron);

  /* ---------- The snow, coming down ---------- */

  const FLAKES = lite ? 50 : 90;
  const flakes = Array.from({ length: FLAKES }, (_, i) => {
    const d = 0.06 + hash(i + 900) ** 1.6 * 2.2;
    const reach = span(d);
    return {
      i: put(balls, 0, 0, d, [0, 0, 0], tone(SNOW_LIT, 0, 1, d * 0.4)),
      d,
      x: (hash(i + 910) * 2 - 1) * reach,
      from: hash(i + 920),
      pace: 0.08 + hash(i + 930) * 0.05,
      size: (0.007 + hash(i + 940) * 0.005) * (1 - d * 0.15),
      sway: hash(i + 950) * 6.3,
    };
  });

  /* ---------- Onto the screen ---------- */

  // One plane the size of the opening. Unseen, it marks the pixels the
  // opening covers, after the room, so the shirts and the doors in front
  // keep their place. Then, coloured, it is the night sky on those pixels.
  const plane = new PlaneGeometry(HALF * 2, LINTEL - SILL);
  const sky: number[] = [];
  for (let i = 0; i < plane.attributes.position.count; i++) {
    const high = plane.attributes.position.getY(i) > 0;
    const c = high ? NIGHT_TOP : NIGHT_LOW;
    sky.push(c.r, c.g, c.b);
  }
  plane.setAttribute("color", new Float32BufferAttribute(sky, 3));
  const middle = (SILL + LINTEL) / 2;

  const mask = new Mesh(
    plane,
    new MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      stencilWrite: true,
      stencilRef: WOODS_STENCIL,
      stencilFunc: AlwaysStencilFunc,
      stencilZPass: ReplaceStencilOp,
    })
  );
  mask.position.set(0, middle, 0);
  mask.renderOrder = 50;
  mask.raycast = () => undefined;
  woods.add(mask);

  /** Only where the opening marked */
  const through = <M extends MeshBasicMaterial>(mat: M) => {
    mat.stencilWrite = true;
    mat.stencilRef = WOODS_STENCIL;
    mat.stencilFunc = EqualStencilFunc;
    return mat;
  };
  const night = through(new MeshBasicMaterial({ vertexColors: true }));
  // As far away as there is, so the wood, which really stands behind the
  // wardrobe and the wall, can draw over it and sort itself out by depth
  night.depthFunc = AlwaysDepth;
  night.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      "#include <project_vertex>\n\tgl_Position.z = gl_Position.w * 0.9999;"
    );
  };
  const back = new Mesh(plane, night);
  back.position.set(0, middle, 0);
  back.renderOrder = 51;
  back.raycast = () => undefined;
  woods.add(back);

  /** How the wood leans for this camera: see the mask's onBeforeRender */
  const lean = new Matrix4();
  const meshOf = (
    geo: BufferGeometry,
    mat: MeshBasicMaterial,
    list: Piece[],
    order: number
  ) => {
    const mesh = new InstancedMesh(geo, through(mat), list.length);
    list.forEach((piece, i) => {
      mesh.setMatrixAt(i, piece.m);
      mesh.setColorAt(i, piece.c);
    });
    mesh.renderOrder = order;
    // Always looked at through the opening, wherever its middle is
    mesh.frustumCulled = false;
    mesh.raycast = () => undefined;
    mesh.matrixAutoUpdate = false;
    mesh.matrixWorldAutoUpdate = false;
    mesh.onBeforeRender = () => {
      mesh.matrixWorld.multiplyMatrices(woods.matrixWorld, lean);
    };
    woods.add(mesh);
    return mesh;
  };
  meshOf(new BoxGeometry(1, 1, 1), shaded(BOX_SHADE, "box"), boxes, 52);
  meshOf(new ConeGeometry(1, 1, 7), shaded(BALL_SHADE, "ball"), cones, 53);
  const ballMesh = meshOf(
    new IcosahedronGeometry(1, 1),
    shaded(BALL_SHADE, "ball"),
    balls,
    54
  );

  // The lantern's glow, round it and in a pool on the snow below: discs
  // bright in the middle and gone at the rim, added on top
  const disc = new CircleGeometry(1, 20);
  const fade: number[] = [];
  for (let i = 0; i < disc.attributes.position.count; i++) {
    const v = i === 0 ? 1 : 0;
    fade.push(v, v, v);
  }
  disc.setAttribute("color", new Float32BufferAttribute(fade, 3));
  const glowMat = through(
    new MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    })
  );
  const glows: Piece[] = [];
  const halo = (r: number, strength: number) =>
    put(
      glows,
      lx,
      LAMP.y,
      ld - 0.05,
      [r, r, 1],
      WARM.clone().multiplyScalar(strength)
    );
  halo(0.24, 0.35);
  halo(0.09, 0.7);
  glows.push({
    m: new Matrix4().compose(
      at.set(lx, ground + 0.002, -ld),
      new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -TURN),
      size.set(0.34, 0.26, 1)
    ),
    c: WARM.clone().multiplyScalar(0.32),
  });
  meshOf(disc, glowMat, glows, 55);

  /* Which way this camera looks, as the opening sees it: how far the view
     slides sideways and down for each metre back. The wood leans so it
     looks the way it would for a gentler slide, the same as the estate. */
  const slide: Slide = { a: 0, k: 0, aSoft: 0, kSoft: 0 };
  mask.onBeforeRender = (_renderer, _scene, camera) => {
    slideFor(camera, woods, slide);
    const a = clamp(slide.a, -CAP, CAP);
    const k = clamp(slide.k, -CAP, CAP);
    const aSoft = A_SOFT * Math.tanh(a / A_SOFT);
    const kSoft = K_SOFT * Math.tanh(Math.max(k, 0) / K_SOFT);
    lean.identity();
    // x and y each shift by a measure of z
    lean.elements[8] = aSoft - a;
    lean.elements[9] = k - kSoft;
  };

  /* ---------- Every frame, while it shows ---------- */

  const m = new Matrix4();
  const tick = (time: number) => {
    const fall = LINTEL + 0.12 - ground;
    for (const f of flakes) {
      const y = LINTEL + 0.12 - ((f.from + time * f.pace) % 1) * fall;
      const x = f.x + Math.sin(time * 0.9 + f.sway) * 0.03;
      m.makeScale(f.size, f.size, f.size).setPosition(x, y, -f.d);
      ballMesh.setMatrixAt(f.i, m);
    }
    ballMesh.instanceMatrix.needsUpdate = true;
    // The lantern flickers, only just
    glowMat.opacity =
      0.92 + Math.sin(time * 7.3) * 0.04 + Math.sin(time * 2.1) * 0.04;
  };

  return { woods, tick };
}
