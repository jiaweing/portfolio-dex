import {
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  Quaternion,
  Vector3,
} from "three";
import { lerp } from "@/lib/math";
import { type BookLayout, LINES, pageOf } from "../../book-pages";
import { BOOK } from "../builders/guest-book";
import { oklch } from "../kit";
import { lineBox } from "../screens/guest";
import type { Core } from "./context";

/* Where the guestbook is between its lectern and the visitor's hands. Up
   in the air it is placed from where the camera is now, so it holds still
   on the screen however the room is turned behind it, with a shade over
   the room behind it. */

/** Pixels the bar across the top of the room takes */
const BAR = 76;
/** How far toward the camera the book comes, and the shade behind it: past
    everything in the room, so nothing stands in front of either */
const NEAR = 10;
const SHADE_AT = 8;
/** How dark the room gets behind the open book */
const SHADE = 0.46;

/** A piece of the open book to bring up to the visitor: its middle and its
    size on the book, and the most pixels it may be shown across */
export interface Focus {
  x: number;
  z: number;
  w: number;
  h: number;
  cap: number;
  tilt: number;
}

/** The left edge of a page, on the book */
export const pageLeft = (page: number) =>
  page % 2 === 0 ? -BOOK.gap - BOOK.pageW : BOOK.gap;

/** What to bring up: the free line while signing, one page on a narrow
    screen, else the whole spread */
export function aimAt(
  want: Focus,
  how: { signing: boolean; narrow: boolean; side: 0 | 1; layout: BookLayout }
) {
  const { signing, narrow, side, layout } = how;
  if (signing && layout.free >= 0) {
    // The free line, with the name under it
    const page = pageOf(layout.free);
    const box = lineBox(page, layout.free % LINES);
    want.x = pageLeft(page) + (box.x + box.w / 2) * BOOK.pageW;
    want.z = -BOOK.pageH / 2 + (box.y + box.full / 2) * BOOK.pageH;
    want.w = box.w * BOOK.pageW * 1.12;
    want.h = box.full * BOOK.pageH * 1.1;
    want.cap = 860;
    want.tilt = 0.04;
  } else if (narrow) {
    want.x = (side === 0 ? -1 : 1) * (BOOK.gap + BOOK.pageW / 2);
    want.z = 0;
    want.w = BOOK.pageW + 0.02;
    want.h = BOOK.d;
    want.cap = 620;
    want.tilt = 0.1;
  } else {
    want.x = 0;
    want.z = 0;
    want.w = BOOK.w;
    want.h = BOOK.d;
    want.cap = 1120;
    want.tilt = 0.2;
  }
}

export function createBookPose(c: Core, node: Object3D) {
  const { scene, camera, view, right, up: lift, dir, st } = c;

  const shade = new Mesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({
      color: oklch(0.16, 0.02, 62),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  shade.visible = false;
  shade.frustumCulled = false;
  scene.add(shade);

  const basis = new Matrix4();
  const world = new Matrix4();
  const inv = new Matrix4();
  const facing = new Quaternion();
  const lean = new Quaternion();
  const held = new Quaternion();
  const still = new Quaternion();
  const middle = new Vector3();
  const offset = new Vector3();
  const place = new Vector3();
  const size = new Vector3();
  const back = new Vector3();
  const X = new Vector3(1, 0, 0);
  const casters: Mesh[] = [];
  node.traverse((child) => {
    if ((child as Mesh).isMesh && (child as Mesh).castShadow) {
      casters.push(child as Mesh);
    }
  });

  /** Puts the book between the lectern (0) and the visitor (1), with the
      piece in focus in the middle of what the interface leaves clear */
  const pose = (e: number, focus: Focus, clear: number) => {
    const parent = node.parent;
    if (!parent) {
      return;
    }
    const perPx = view.size / st.height;
    const freeW = st.width - 28;
    const freeH = Math.max(160, st.height - BAR - clear - 20);
    const px = Math.min(freeW / focus.w, freeH / focus.h, focus.cap / focus.w);
    const scale = px * perPx;
    // Flat to the camera, its top up the screen, then leant back a little
    // so its edges and the thickness of its pages show
    back.copy(lift).negate();
    basis.makeBasis(right, dir, back);
    facing.setFromRotationMatrix(basis);
    lean.setFromAxisAngle(X, -focus.tilt);
    held.copy(facing).multiply(lean);
    const down = BAR + (st.height - BAR - clear) / 2 - st.height / 2;
    middle
      .copy(view.target)
      .addScaledVector(lift, -down * perPx)
      .addScaledVector(dir, NEAR);
    offset
      .set(focus.x * scale, BOOK.top * scale, focus.z * scale)
      .applyQuaternion(held);
    middle.sub(offset);
    // From the room's space into the lectern's, where the book lives
    parent.updateWorldMatrix(true, false);
    inv.copy(parent.matrixWorld).invert();
    size.setScalar(scale);
    world.compose(middle, held, size).premultiply(inv);
    world.decompose(place, held, size);
    node.position.copy(place).multiplyScalar(e);
    node.quaternion.copy(still).slerp(held, e);
    node.scale.setScalar(lerp(1, size.x, e));

    shade.visible = true;
    shade.material.opacity = SHADE * e;
    shade.position.copy(view.target).addScaledVector(dir, SHADE_AT);
    shade.quaternion.copy(camera.quaternion);
    shade.scale.set((view.size * st.width) / st.height + 4, view.size + 4, 1);
  };

  /** Up in the air it would throw a shadow right across the room */
  const castShadows = (on: boolean) => {
    for (const mesh of casters) {
      mesh.castShadow = on;
    }
  };

  /** Back on the lectern */
  const rest = () => {
    node.position.set(0, 0, 0);
    node.quaternion.copy(still);
    node.scale.setScalar(1);
    shade.visible = false;
  };

  return { pose, rest, castShadows };
}
