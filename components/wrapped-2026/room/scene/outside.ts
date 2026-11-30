import {
  AlwaysDepth,
  AlwaysStencilFunc,
  BoxGeometry,
  type BufferGeometry,
  Color,
  EqualStencilFunc,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  ReplaceStencilOp,
  type Texture,
  Vector3,
} from "three";
import type { SkyPhase } from "../season";
import { buildRows } from "./outside/blocks";
import {
  type Estate,
  HOME_A_SOFT,
  HOME_K,
  hash,
  K_LOW,
  K_MAX,
  LIFT,
  type Piece,
  SKY_RISE,
  SKY_TURN,
  soft,
} from "./outside/common";
import { buildGround, buildOpening, makeTree } from "./outside/estate";
import { LOOKS, type Look, type Tone } from "./outside/look";
import { BALL_SHADE, BOX_SHADE, shaded } from "./outside/shaded";
import { SKY_FRAME, SKY_H, SKY_W } from "./sky";

/* What is outside the window: a small Singapore estate built of real shapes
   standing behind the glass, so the window is a hole in the wall and not a
   picture on it. Through it, front to back: the thickness of the wall
   itself, a big HDB block with its roof in view, the tops of rain trees, a
   second and a third row of blocks fading into the haze, and behind them
   all the painted sky (sky.ts). Turn the room and the near things slide
   past the far ones.

   The camera has no perspective, so distance does not shrink anything: the
   far rows are simply built smaller, the way a diorama is, and they stand
   only a few metres back.

   Nothing here can show anywhere but through the glass. The glass marks
   the pixels it covers (the stencil), and everything outside draws only on
   those. It is all three draw calls, unlit, with the shading baked into
   the shapes: the blocks, the leaves, and the sky. */

export interface OutsideOptions {
  /** The middle of the glass on the wall, and its size */
  window: { x: number; y: number; w: number; h: number };
  /** Every sky the glass may show: all of them turn with the camera */
  skies: Texture[];
  /** December: snow on the roofs and falling, and fairy lights */
  festive: boolean;
  /** A phone or the miniature: fewer windows in the far blocks */
  lite: boolean;
  /** Which sky is showing: the room decides, from the visitor's clock */
  phase: () => SkyPhase;
  /** The room's own clock, which stands still when motion is turned off */
  time: () => number;
}

export function buildOutside(glass: Mesh, o: OutsideOptions) {
  const wall = glass.parent;
  if (!wall) {
    return;
  }
  const { festive, lite } = o;
  const win = o.window;
  const left = win.x - win.w / 2;
  const right = win.x + win.w / 2;
  const sill = win.y - win.h / 2;
  const head = win.y + win.h / 2;
  /** Where something `d` metres back must stand to show `u` across the
      glass and at height `v` from the home view */
  const X = (u: number, d: number) => left + u + HOME_A_SOFT * d;
  const Y = (v: number, d: number) => v - HOME_K * d;
  /** The lowest height the camera can ever see at `d` metres back */
  const floorAt = (d: number) => sill - K_LOW * d - 0.12;

  const boxes: Piece[] = [];
  const balls: Piece[] = [];
  const turn = new Quaternion();
  const size = new Vector3();
  const place = new Vector3();
  const put = (
    list: Piece[],
    at: [number, number, number],
    dims: [number, number, number],
    tone: Tone,
    haze = 0,
    more: Partial<Piece> = {}
  ) => {
    const piece: Piece = {
      m: new Matrix4().compose(
        place.set(at[0], at[1], at[2]),
        turn,
        size.set(dims[0], dims[1], dims[2])
      ),
      tone,
      haze,
      ...more,
    };
    list.push(piece);
    return piece;
  };
  /** A box by its middle */
  const box = (
    at: [number, number, number],
    dims: [number, number, number],
    tone: Tone,
    haze = 0,
    more?: Partial<Piece>
  ) => put(boxes, at, dims, tone, haze, more);
  /** A ball by its middle and its three radii */
  const ball = (
    at: [number, number, number],
    radii: [number, number, number],
    tone: Tone,
    haze = 0,
    more?: Partial<Piece>
  ) => put(balls, at, radii, tone, haze, more);

  const e: Estate = {
    festive,
    lite,
    win,
    left,
    right,
    sill,
    head,
    X,
    Y,
    floorAt,
    box,
    ball,
  };

  buildOpening(e);
  const tree = makeTree(e);
  buildRows(e);
  buildGround(e, tree);

  /* ---------- Snow, in December ---------- */

  const FLAKES = festive ? (lite ? 60 : 110) : 0;
  const flakes = Array.from({ length: FLAKES }, (_, i) => {
    const d = 0.12 + hash(i + 500) ** 1.5 * 2.6;
    return {
      piece: ball([0, 0, 0], [0.012, 0.012, 0.012], "snow", d * 0.12),
      d,
      // Across what the window can see at that depth, and a little more
      x:
        win.x + (hash(i + 510) - 0.5) * (win.w + 2 * d + 0.6) + HOME_A_SOFT * d,
      y: hash(i + 520),
      fall: 0.05 + hash(i + 530) * 0.06,
      size: 0.009 + hash(i + 540) * 0.009,
      sway: hash(i + 550) * 6.3,
    };
  });
  const firstFlake = balls.length - FLAKES;

  /* ---------- Onto the screen ---------- */

  // The glass itself is now two things. One, unseen, marks the pixels the
  // glass covers: it is drawn after the room, so the curtains, the screens
  // on the desk and anything else in front of the window keep their place.
  const mask = new Mesh(
    glass.geometry,
    new MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: AlwaysStencilFunc,
      stencilZPass: ReplaceStencilOp,
    })
  );
  mask.position.copy(glass.position);
  mask.rotation.copy(glass.rotation);
  mask.renderOrder = 40;
  mask.raycast = () => undefined;
  wall.add(mask);

  // The other is the sky. It draws on those pixels only, and as far away as
  // there is, so that the estate, which really is behind the wall, can draw
  // over it and sort itself out by depth.
  /** Only where the glass marked */
  const through = (mat: MeshBasicMaterial) => {
    mat.stencilWrite = true;
    mat.stencilRef = 1;
    mat.stencilFunc = EqualStencilFunc;
    return mat;
  };
  const pane = through(glass.material as MeshBasicMaterial);
  pane.depthFunc = AlwaysDepth;
  pane.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      "#include <project_vertex>\n\tgl_Position.z = gl_Position.w * 0.9999;"
    );
  };
  glass.renderOrder = 41;
  for (const tex of o.skies) {
    tex.repeat.set(SKY_FRAME.w / SKY_W, SKY_FRAME.h / SKY_H);
  }

  /** How the estate leans for this camera: see `aim` */
  const lean = new Matrix4();
  const meshOf = (
    geo: BufferGeometry,
    mat: MeshBasicMaterial,
    list: Piece[],
    order: number
  ) => {
    const mesh = new InstancedMesh(geo, through(mat), list.length);
    // The colours come with the first frame, but the buffer for them has to
    // be there before the mesh is first drawn, or it draws black
    const white = new Color(1, 1, 1);
    list.forEach((piece, i) => {
      mesh.setMatrixAt(i, piece.m);
      mesh.setColorAt(i, white);
    });
    mesh.renderOrder = order;
    // It is always looked at through the window, wherever its middle is
    mesh.frustumCulled = false;
    mesh.raycast = () => undefined;
    mesh.matrixAutoUpdate = false;
    mesh.matrixWorldAutoUpdate = false;
    mesh.onBeforeRender = () => {
      mesh.matrixWorld.multiplyMatrices(wall.matrixWorld, lean);
    };
    wall.add(mesh);
    return mesh;
  };
  const boxMesh = meshOf(
    new BoxGeometry(1, 1, 1),
    shaded(BOX_SHADE, "box"),
    boxes,
    42
  );
  const ballMesh = meshOf(
    new IcosahedronGeometry(1, 1),
    shaded(BALL_SHADE, "ball"),
    balls,
    43
  );

  /* ---------- Colour, by the hour ---------- */

  const lights = boxes
    .map((piece, i) => ({ piece, i }))
    .filter(({ piece }) => piece.win !== undefined);
  /** Windows that have been switched since the sky last changed */
  const flipped = new Set<number>();
  const colour = new Color();
  const paint = (piece: Piece, look: Look, i: number) => {
    if (piece.win !== undefined) {
      const on =
        look.lights > 0 && hash(piece.win) < look.lights !== flipped.has(i);
      colour.copy(on ? look.lit : look.tones.glass);
      return colour.lerp(look.haze, on ? piece.haze * 0.35 : piece.haze);
    }
    if (piece.tint) {
      colour.copy(piece.tint);
      if (!piece.glow) {
        colour.multiplyScalar(look.dim);
      }
    } else {
      colour.copy(look.tones[piece.tone]);
    }
    return colour.lerp(look.haze, piece.haze);
  };
  let phase: SkyPhase | null = null;
  const repaint = (next: SkyPhase) => {
    phase = next;
    flipped.clear();
    const look = LOOKS[next];
    boxes.forEach((piece, i) => boxMesh.setColorAt(i, paint(piece, look, i)));
    balls.forEach((piece, i) => ballMesh.setColorAt(i, paint(piece, look, i)));
    for (const mesh of [boxMesh, ballMesh]) {
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }
    }
  };

  /* ---------- Every frame ---------- */

  let flickAt = 0;
  let flick = 0;
  const m = new Matrix4();
  const tick = (time: number) => {
    const next = o.phase();
    if (next !== phase) {
      repaint(next);
    }
    const look = LOOKS[next];
    // After dark a window goes on or off every so often
    if (look.lights > 0 && lights.length > 0 && time - flickAt > 0.9) {
      flickAt = time;
      flick++;
      const { piece, i } =
        lights[Math.floor(hash(flick * 3.7) * lights.length)];
      if (flipped.has(i)) {
        flipped.delete(i);
      } else {
        flipped.add(i);
      }
      boxMesh.setColorAt(i, paint(piece, look, i));
      if (boxMesh.instanceColor) {
        boxMesh.instanceColor.needsUpdate = true;
      }
    }
    if (FLAKES > 0) {
      flakes.forEach((f, i) => {
        const top = head + 0.1 - HOME_K * f.d * 0.4;
        const drop = win.h + 0.3 + K_LOW * f.d;
        const y = top - ((f.y + time * f.fall) % 1) * drop;
        const x = f.x + Math.sin(time * 0.8 + f.sway) * 0.035;
        m.makeScale(f.size, f.size, f.size).setPosition(x, y, -f.d);
        ballMesh.setMatrixAt(firstFlake + i, m);
      });
      ballMesh.instanceMatrix.needsUpdate = true;
    }
  };

  /* Which way this camera looks, as the window sees it: how far the view
     slides sideways and down for each metre of depth. The estate is built
     for the true slide. Where the true slide would run away (the wall
     nearly edge on, or the camera right up or down), the estate leans to
     meet a gentler one, and the sky turns by the same gentler measure. */
  const look = new Vector3();
  const facing = new Quaternion();
  mask.onBeforeRender = (_renderer, _scene, camera) => {
    tick(o.time());
    camera.getWorldDirection(look);
    look.applyQuaternion(wall.getWorldQuaternion(facing).invert());
    // The glass faces +z, into the room: looking out is -z
    const out = Math.max(-look.z, 0.0001);
    const a = look.x / out;
    const k = -look.y / out;
    const aSoft = soft(a);
    const kSoft = HOME_K + (Math.min(k, K_MAX) - HOME_K) * LIFT;
    lean.identity();
    // x and y each shift by a measure of z
    lean.elements[8] = aSoft - a;
    lean.elements[9] = k - kSoft;
    const tex = pane.map;
    if (tex) {
      const x = SKY_FRAME.x + SKY_TURN * (aSoft - HOME_A_SOFT);
      const y = SKY_FRAME.y + SKY_RISE * (kSoft - HOME_K);
      tex.offset.set(
        Math.min(Math.max(x, 0), SKY_W - SKY_FRAME.w) / SKY_W,
        1 -
          (Math.min(Math.max(y, 0), SKY_H - SKY_FRAME.h) + SKY_FRAME.h) / SKY_H
      );
    }
  };
}
