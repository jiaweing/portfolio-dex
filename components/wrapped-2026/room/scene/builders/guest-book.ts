import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  FrontSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  type Texture,
} from "three";
import { clamp, lerp } from "@/lib/math";
import { box, INK, oklch } from "../kit";
import type { GuestBook } from "../screens/guest";
import { softPlane } from "../soft";
import { group, plain } from "./util";

/* The guestbook itself: a cover, two blocks of pages, the two pages lying
   open, and one leaf that can be turned from either side. It is built lying
   flat and open, the fold along z and the top of the pages toward -z, so
   whatever holds it (the lectern, or the visitor) only has to place it.

   The pages are pictures (screens/guest.ts), and the leaf is a strip of
   narrow panels that bends as it goes over, shaded by how steeply each
   panel stands, since nothing else lights a picture. */

/** The book's sizes, in metres. `top` is how high the open pages lie. */
export const BOOK = {
  w: 0.47,
  d: 0.31,
  pageW: 0.218,
  pageH: 0.284,
  /** The gap each side of the fold */
  gap: 0.001,
  top: 0.0292,
};

/** Panels across the leaf */
const CUT = 22;

export interface BookRig {
  /** The whole book: placed on the lectern, or brought up to the visitor */
  node: Group;
  pages: GuestBook;
  /** The leaf: hidden unless a page is turning */
  leaf: Group;
  /** Lays the leaf over the right page at 0 and over the left at pi.
      `spine` is the angle where it leaves the fold and `edge` the angle at
      its free edge, so it curls when the two differ. */
  bend: (spine: number, edge: number) => void;
  /** Shows the leaf with the turning pages' pictures on its two faces */
  dress: (front: Texture, back: Texture) => void;
}

/** One face of the leaf. The two faces share where their corners are and
    how they are shaded, and differ only in which way the picture runs. */
function face(
  position: BufferAttribute,
  color: BufferAttribute,
  index: number[],
  mirrored: boolean
) {
  const uv = new Float32Array((CUT + 1) * 4);
  for (let i = 0; i <= CUT; i++) {
    const u = mirrored ? 1 - i / CUT : i / CUT;
    uv.set([u, 1, u, 0], i * 4);
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", position);
  geo.setAttribute("color", color);
  geo.setAttribute("uv", new BufferAttribute(uv, 2));
  geo.setIndex(index);
  return geo;
}

export function buildBook(parent: Object3D, pages: GuestBook): BookRig {
  const node = group(parent, [0, 0, 0], true);

  // The cover, a little bigger than the pages, and the two blocks of them
  box(node, oklch(0.42, 0.11, 18), [BOOK.w, 0.012, BOOK.d], [0, 0, 0], {
    r: 0.004,
  });
  for (const side of [-1, 1]) {
    box(
      node,
      oklch(0.95, 0.02, 88),
      [0.222, 0.016, 0.29],
      [side * 0.112, 0.012, 0],
      { r: 0.004 }
    );
  }
  // A ribbon to keep the place: it lies down the fold and hangs out past
  // the bottom of the pages, clear of the lines anyone signs on
  box(node, INK.pink, [0.012, 0.002, 0.12], [0, 0.0296, 0.187]);

  // The two pages lying open
  const lie = (tex: Texture, side: number) => {
    const mesh = plain(
      node,
      softPlane(BOOK.pageW, BOOK.pageH, 0.004),
      new MeshBasicMaterial({ map: tex }),
      [side * (BOOK.gap + BOOK.pageW / 2), BOOK.top, 0],
      [-Math.PI / 2, 0, 0]
    );
    return mesh;
  };
  lie(pages.left.tex, -1);
  lie(pages.right.tex, 1);

  /* The leaf: two corners (top and bottom) at each cut across it */
  const position = new BufferAttribute(new Float32Array((CUT + 1) * 6), 3);
  const color = new BufferAttribute(new Float32Array((CUT + 1) * 6), 3);
  const index: number[] = [];
  for (let i = 0; i < CUT; i++) {
    const a = i * 2;
    // Wound so the front looks up while the leaf lies on the right
    index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
  }
  const leaf = new Group();
  leaf.position.set(0, BOOK.top + 0.0012, 0);
  leaf.visible = false;
  node.add(leaf);
  const front = new MeshBasicMaterial({ side: FrontSide, vertexColors: true });
  const back = new MeshBasicMaterial({ side: BackSide, vertexColors: true });
  for (const [mat, mirrored] of [
    [front, false],
    [back, true],
  ] as const) {
    const mesh = new Mesh(face(position, color, index, mirrored), mat);
    // It leaves the box it was measured in as it bends
    mesh.frustumCulled = false;
    leaf.add(mesh);
  }

  const bend: BookRig["bend"] = (spine, edge) => {
    const step = BOOK.pageW / CUT;
    let x = BOOK.gap;
    let y = 0;
    for (let i = 0; i <= CUT; i++) {
      const along = i / CUT;
      const angle = lerp(spine, edge, along ** 1.5);
      if (i > 0) {
        x += Math.cos(angle) * step;
        y += Math.sin(angle) * step;
      }
      position.setXYZ(i * 2, x, y, -BOOK.pageH / 2);
      position.setXYZ(i * 2 + 1, x, y, BOOK.pageH / 2);
      // Bright lying flat either way up, darker the steeper it stands
      const lit = 0.66 + 0.34 * clamp(Math.abs(Math.cos(angle)) ** 0.7);
      color.setXYZ(i * 2, lit, lit, lit);
      color.setXYZ(i * 2 + 1, lit, lit, lit);
    }
    position.needsUpdate = true;
    color.needsUpdate = true;
  };
  bend(0, 0);

  const dress: BookRig["dress"] = (frontTex, backTex) => {
    if (front.map !== frontTex) {
      front.map = frontTex;
      front.needsUpdate = true;
    }
    if (back.map !== backTex) {
      back.map = backTex;
      back.needsUpdate = true;
    }
    leaf.visible = true;
  };

  return { node, pages, leaf, bend, dress };
}
