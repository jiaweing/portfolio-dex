/* A view through an opening in a wall: what stands behind it, drawn only on
   the pixels the opening covers.

   The opening is two things. One, unseen, marks the pixels it covers (the
   stencil, with a number of its own so two openings never mix): it is
   drawn after the room, so anything in the room in front of it keeps its
   place. The other is the sky, which draws on those pixels only and as far
   away as there is, so the estate, which really stands behind the wall,
   draws over it and sorts itself out by depth. It is all four draw calls,
   unlit, with the shading baked into the shapes. */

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
  type Object3D,
  ReplaceStencilOp,
} from "three";
import { clamp, hash } from "@/lib/math";
import type { SkyPhase } from "../../season";
import { SKY_H, SKY_W } from "../sky";
import {
  HOME_A_SOFT,
  HOME_K,
  type Piece,
  SKY_RISE,
  SKY_TURN,
  type Slide,
  slideFor,
} from "./common";
import { ESTATE_LOOKS, type EstateLook } from "./look";
import type { Pieces } from "./pieces";
import { BALL_SHADE, BOX_SHADE, shaded } from "./shaded";

export interface ThroughOptions {
  /** The stencil number the opening marks: one each */
  stencil: number;
  /** The window leans its view toward a gentler one where the true one
      would run away; a doorway shows the true view */
  lean: boolean;
  /** The part of the sky picture the opening shows from the home view */
  sky: { x: number; y: number; w: number; h: number };
  /** Which sky is showing: the room decides, from the visitor's clock */
  phase: () => SkyPhase;
  /** The room's own clock, which stands still when motion is turned off */
  time: () => number;
  /** Anything that moves each frame, such as the snow */
  move?: (
    time: number,
    meshes: { boxes: InstancedMesh; balls: InstancedMesh }
  ) => void;
}

/** Shows `pieces` through `glass`, a flat picture of the sky in the
    opening that faces +z, into the room. Built in the glass's parent. */
export function showThrough(glass: Mesh, pieces: Pieces, o: ThroughOptions) {
  const wall = glass.parent as Object3D;

  const mask = new Mesh(
    glass.geometry,
    new MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      stencilWrite: true,
      stencilRef: o.stencil,
      stencilFunc: AlwaysStencilFunc,
      stencilZPass: ReplaceStencilOp,
    })
  );
  mask.position.copy(glass.position);
  mask.rotation.copy(glass.rotation);
  mask.renderOrder = 40;
  mask.raycast = () => undefined;
  wall.add(mask);

  /** Only where the opening marked */
  const through = (mat: MeshBasicMaterial) => {
    mat.stencilWrite = true;
    mat.stencilRef = o.stencil;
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

  /** How the estate leans for this camera: see the end */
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
    // It is always looked at through the opening, wherever its middle is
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
  const { boxes, balls } = pieces;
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
  const meshes = { boxes: boxMesh, balls: ballMesh };

  /* ---------- Colour, by the hour ---------- */

  const lights = boxes
    .map((piece, i) => ({ piece, i }))
    .filter(({ piece }) => piece.win !== undefined);
  /** Windows that have been switched since the sky last changed */
  const flipped = new Set<number>();
  const colour = new Color();
  const paint = (piece: Piece, look: EstateLook, i: number) => {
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
    const look = ESTATE_LOOKS[next];
    boxes.forEach((piece, i) => {
      boxMesh.setColorAt(i, paint(piece, look, i));
    });
    balls.forEach((piece, i) => {
      ballMesh.setColorAt(i, paint(piece, look, i));
    });
    for (const mesh of [boxMesh, ballMesh]) {
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }
    }
  };

  /* ---------- Every frame ---------- */

  let flickAt = 0;
  let flick = 0;
  const tick = (time: number) => {
    const next = o.phase();
    if (next !== phase) {
      repaint(next);
    }
    const look = ESTATE_LOOKS[next];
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
    o.move?.(time, meshes);
  };

  /* Which way this camera looks, as the opening sees it: how far the view
     slides sideways and down for each metre of depth. The window's estate
     is built for the true slide, but where that would run away (the wall
     nearly edge on, or the camera right up or down) it leans to meet a
     gentler one. The sky turns by the gentler measure either way. The
     sky pictures are shared by every opening, so each sets its own part
     of the picture just before it draws. */
  const slide: Slide = { a: 0, k: 0, aSoft: 0, kSoft: 0 };
  mask.onBeforeRender = (_renderer, _scene, camera) => {
    tick(o.time());
    const { a, k, aSoft, kSoft } = slideFor(camera, wall, slide);
    lean.identity();
    if (o.lean) {
      // x and y each shift by a measure of z
      lean.elements[8] = aSoft - a;
      lean.elements[9] = k - kSoft;
    }
  };
  glass.onBeforeRender = () => {
    const tex = pane.map;
    if (!tex) {
      return;
    }
    const { sky } = o;
    const x = sky.x + SKY_TURN * (slide.aSoft - HOME_A_SOFT);
    const y = sky.y + SKY_RISE * (slide.kSoft - HOME_K);
    tex.repeat.set(sky.w / SKY_W, sky.h / SKY_H);
    tex.offset.set(
      clamp(x, 0, SKY_W - sky.w) / SKY_W,
      1 - (clamp(y, 0, SKY_H - sky.h) + sky.h) / SKY_H
    );
  };
  return meshes;
}
