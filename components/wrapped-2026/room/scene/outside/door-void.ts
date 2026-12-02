/* What is through the door: nothing at all. The door opens onto the void the
   room floats in, a deep night full of stars, with a planet and its moon
   and faint clouds far off. The thickness of the wall and a stub of floor
   are the last of the room before it.

   It is drawn the way the estate behind the window is (outside.ts). The
   doorway marks the pixels it covers in the stencil, and everything out
   there draws only on those, so it can never show anywhere but through the
   doorway, and the door, swinging in front of it, hides it as it should.
   It all really stands behind the wall, so it slides past the frame as the
   room turns. The camera has no perspective, so the far stars are simply
   built smaller and dimmer. */

import {
  AlwaysDepth,
  AlwaysStencilFunc,
  BoxGeometry,
  type BufferGeometry,
  Color,
  EqualStencilFunc,
  Euler,
  Float32BufferAttribute,
  IcosahedronGeometry,
  InstancedMesh,
  type Material,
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
import { C, type Kit, T } from "../builders/base";
import { group } from "../builders/util";
import { oklch, type V3 } from "../kit";
import { outdoors } from "../lights-out";
import { type Slide, slideFor } from "./common";
import { BALL_SHADE, BOX_SHADE, shaded } from "./shaded";

/** The window marks its pixels with 1: the doorway uses its own number */
const REF = 2;
/** How far in front of the wall the doorway marks its pixels: just in front
    of the frame round it and the skirting that runs across it */
const FRONT = 0.032;
/** How far the void slides past the doorway for each metre of depth, at
    most, sideways and down. Gentler than the true slide, which runs away
    when the wall is nearly edge on. */
const A_SOFT = 1;
const K_HOME = 0.68;
const K_LOW = 0.35;
const K_HIGH = 1;
const STARS = 700;

const SKY_LOW = oklch(0.13, 0.03, 280);
const SKY_HIGH = oklch(0.21, 0.07, 288);
const STAR_INKS = [
  oklch(0.97, 0.01, 250),
  oklch(0.9, 0.06, 235),
  oklch(0.92, 0.07, 80),
  oklch(0.88, 0.07, 330),
];

interface Piece {
  m: Matrix4;
  color: Color;
}

interface Opening {
  /** The middle of the doorway along the wall, and the wall's inside face */
  x: number;
  z: number;
  w: number;
  h: number;
}

/** Only where the doorway marked */
const through = <M extends Material>(mat: M) => {
  mat.stencilWrite = true;
  mat.stencilRef = REF;
  mat.stencilFunc = EqualStencilFunc;
  return mat;
};

/** Builds the void behind the doorway in `wall`. Hands back what the door
    calls as it swings, 0 shut to 1 open. */
export function buildDoorVoid(k: Kit, wall: Object3D, o: Opening) {
  const { w, h } = o;
  // Turned to face the room, as the window wall does: the room is +z here,
  // outside is -z, and +x is to the right looking out
  const portal = group(wall, [o.x, 0, o.z]);
  portal.rotation.y = Math.PI;
  portal.visible = false;
  // The night out there keeps its own light when the room's go off
  outdoors(portal);

  /* ---------- The doorway marks its pixels ---------- */

  const hole = new PlaneGeometry(w, h);
  hole.translate(0, h / 2, FRONT);
  const mask = new Mesh(
    hole,
    new MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      stencilWrite: true,
      stencilRef: REF,
      stencilFunc: AlwaysStencilFunc,
      stencilZPass: ReplaceStencilOp,
    })
  );
  mask.renderOrder = 36;
  mask.raycast = () => undefined;
  portal.add(mask);

  // The night itself, on those pixels only and as far away as there is, so
  // that what stands out there draws over it and sorts itself by depth
  const sky = new PlaneGeometry(w, h, 1, 6);
  sky.translate(0, h / 2, FRONT);
  const shade = new Color();
  const tones: number[] = [];
  const at = sky.attributes.position;
  for (let i = 0; i < at.count; i++) {
    shade.copy(SKY_LOW).lerp(SKY_HIGH, at.getY(i) / h);
    tones.push(shade.r, shade.g, shade.b);
  }
  sky.setAttribute("color", new Float32BufferAttribute(tones, 3));
  const night = through(new MeshBasicMaterial({ vertexColors: true }));
  night.depthFunc = AlwaysDepth;
  night.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      "#include <project_vertex>\n\tgl_Position.z = gl_Position.w * 0.9999;"
    );
  };
  night.customProgramCacheKey = () => "u26-door-night";
  const back = new Mesh(sky, night);
  back.renderOrder = 37;
  back.raycast = () => undefined;
  portal.add(back);

  /* ---------- What stands out there ---------- */

  const boxes: Piece[] = [];
  const balls: Piece[] = [];
  const turn = new Quaternion();
  const euler = new Euler();
  const place = new Vector3();
  const size = new Vector3();
  const put = (list: Piece[], where: V3, dims: V3, color: Color, rot?: V3) => {
    euler.set(...(rot ?? ([0, 0, 0] as V3)));
    const m = new Matrix4().compose(
      place.set(...where),
      turn.setFromEuler(euler),
      size.set(...dims)
    );
    list.push({ m, color });
  };

  // The thickness of the wall round the doorway, from the frame inside to
  // the outside face, and the floor running out a little way past it on its
  // slab, then stopping
  const deep = T + FRONT;
  const mid = (FRONT - T) / 2;
  const reveal = C.wall.clone().multiplyScalar(0.86);
  for (const side of [-1, 1]) {
    put(
      boxes,
      [side * (w / 2 + 0.1), (h + 0.2) / 2, mid],
      [0.2, h + 0.2, deep],
      reveal
    );
  }
  put(boxes, [0, h + 0.1, mid], [w + 0.4, 0.2, deep], C.wall);
  const run = T + 0.34;
  const stub = (FRONT - run) / 2;
  put(
    boxes,
    [0, -0.15, stub],
    [w, 0.3, run + FRONT],
    C.floor.clone().multiplyScalar(0.82)
  );
  put(boxes, [0, -0.37, stub], [w, 0.14, run + FRONT], C.plinth);
  put(boxes, [0, 0.006, -T - 0.17], [0.5, 0.012, 0.3], C.coal);

  // Far off: a ringed planet and its moon, and three faint clouds, placed
  // for the view the door is pressed from (az 150, 31 up: door-wall.ts). A
  // thing `d` back that should show `u` across and `v` up the doorway from
  // there stands at (u + 0.52 d, v - 0.69 d).
  const spot = (u: number, v: number, d: number): V3 => [
    u + 0.52 * d,
    v - 0.69 * d,
    -d,
  ];
  put(balls, spot(0.2, 1.4, 2.2), [0.17, 0.17, 0.17], oklch(0.62, 0.11, 40));
  put(
    balls,
    spot(0.2, 1.4, 2.2),
    [0.32, 0.01, 0.32],
    oklch(0.78, 0.08, 75),
    [0.3, 0, 0.38]
  );
  put(
    balls,
    spot(-0.22, 1.78, 1.3),
    [0.05, 0.05, 0.05],
    oklch(0.88, 0.02, 250)
  );
  const clouds: [number, number, number, number][] = [
    [-0.15, 1.0, 300, 0.9],
    [0.3, 0.45, 250, 0.7],
    [0.05, 1.75, 330, 0.6],
  ];
  for (const [u, v, hue, wide] of clouds) {
    put(
      balls,
      spot(u, v, 3.9),
      [wide, wide * 0.45, 0.05],
      oklch(0.235, 0.075, hue)
    );
  }

  // The stars, nearer and bigger at the front, farther and smaller and
  // dimmer behind, spread over all the doorway can see at their depth
  const stars = Array.from({ length: STARS }, (_, i) => {
    // From 0.6 back: clear of the stub of floor
    const d = 0.6 + hash(i * 1.7 + 11) ** 1.5 * 3;
    const reach = w / 2 + 0.1 + A_SOFT * d;
    const low = -K_HIGH * d - 0.15;
    const high = h + 0.15 - K_LOW * d;
    return {
      at: new Vector3(
        (hash(i * 2.3 + 5) * 2 - 1) * reach,
        lerp(low, high, hash(i * 3.1 + 7)),
        -d
      ),
      size: (0.014 - 0.002 * d) * (0.6 + 0.8 * hash(i * 5.3 + 2)),
      color: STAR_INKS[i % STAR_INKS.length].clone().lerp(SKY_LOW, 0.13 * d),
      rate: 1.5 + 2.5 * hash(i * 7.9 + 3),
    };
  });

  /* ---------- Onto the screen ---------- */

  /** How the void leans for this camera: see `aim` */
  const lean = new Matrix4();
  const meshOf = (
    geo: BufferGeometry,
    mat: MeshBasicMaterial,
    count: number,
    order: number
  ) => {
    const mesh = new InstancedMesh(geo, through(mat), count);
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    mesh.raycast = () => undefined;
    mesh.matrixAutoUpdate = false;
    mesh.matrixWorldAutoUpdate = false;
    mesh.onBeforeRender = () => {
      mesh.matrixWorld.multiplyMatrices(portal.matrixWorld, lean);
    };
    portal.add(mesh);
    return mesh;
  };
  const fill = (mesh: InstancedMesh, list: Piece[]) => {
    list.forEach((piece, i) => {
      mesh.setMatrixAt(i, piece.m);
      mesh.setColorAt(i, piece.color);
    });
  };
  fill(
    meshOf(
      new BoxGeometry(1, 1, 1),
      shaded(BOX_SHADE, "box"),
      boxes.length,
      38
    ),
    boxes
  );
  fill(
    meshOf(
      new IcosahedronGeometry(1, 2),
      shaded(BALL_SHADE, "ball"),
      balls.length,
      38
    ),
    balls
  );
  const starMesh = meshOf(
    new IcosahedronGeometry(1, 0),
    new MeshBasicMaterial(),
    STARS,
    39
  );
  const m = new Matrix4();
  const still = new Quaternion();
  const twinkle = (time: number) => {
    stars.forEach((star, i) => {
      // One in three twinkles
      const glint = i % 3 ? 1 : 0.7 + 0.3 * Math.sin(time * star.rate + i);
      m.compose(star.at, still, size.setScalar(star.size * glint));
      starMesh.setMatrixAt(i, m);
    });
    starMesh.instanceMatrix.needsUpdate = true;
  };
  stars.forEach((star, i) => {
    starMesh.setColorAt(i, star.color);
  });
  twinkle(0);
  k.idles.push((time) => {
    if (portal.visible) {
      twinkle(time);
    }
  });

  /* Which way this camera looks, as the doorway sees it: how far the view
     slides sideways and down for each metre of depth. The void is built for
     a gentler slide, and leans to meet it, as the estate does. */
  const slide: Slide = { a: 0, k: 0, aSoft: 0, kSoft: 0 };
  mask.onBeforeRender = (_renderer, _scene, camera) => {
    const { a, k: down } = slideFor(camera, portal, slide);
    const aim = A_SOFT * Math.tanh(a / A_SOFT);
    const dip = clamp(lerp(K_HOME, down, 0.5), K_LOW, K_HIGH);
    lean.identity();
    lean.elements[8] = aim - a;
    lean.elements[9] = down - dip;
  };

  return (open: number) => {
    portal.visible = open > 0.01;
  };
}
