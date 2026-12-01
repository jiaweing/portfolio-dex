import type { Object3D } from "three";
import { easeInOutCubic } from "@/lib/math";
import { box, cyl, INK, oklch } from "../kit";
import { arc } from "../motion";
import { C, type Kit, TURN } from "./base";
import { group, part, picture, turned } from "./util";

/* The Samsung Galaxy, put down face up on the bed between the duvet and the
   pillow, a little bigger than life so it reads from across the room. A flat
   slab in a cream finish: flat glass on the front with thin even bezels and
   the punch hole camera in the middle at the top, and on the back three
   separate lenses in a column down one side with the flash beside the top
   one, no camera island. It lies along its own z, its top toward -z. */

const G = { w: 0.091, h: 0.189, t: 0.0092 };
/** How high its middle rides at rest, on the rings of its lenses */
const REST = G.t / 2 + 0.0023;

export function buildGalaxy(k: Kit, bed: Object3D) {
  const { screens } = k;
  const galaxy = turned(bed, [0.445, 0, -0.34], 0.25);
  const handset = group(galaxy, [0, REST, 0], true);
  const frame = oklch(0.82, 0.035, 80);
  const back = oklch(0.9, 0.035, 85);

  // The flat band round the edge, and glass a hair inside it on both faces
  box(handset, frame, [G.w, G.t, G.h], [0, -G.t / 2, 0], {
    r: 0.0025,
    corner: 0.011,
  });
  const glass: [number, number, number] = [G.w - 0.0012, 0.0006, G.h - 0.0012];
  box(handset, C.black, glass, [0, G.t / 2 - 0.0003, 0], { corner: 0.0105 });
  box(handset, back, glass, [0, -G.t / 2 - 0.0003, 0], { corner: 0.0105 });
  // The screen, with the same thin bezel all the way round
  const bezel = 0.0031;
  const face = picture(
    handset,
    screens.galaxy.tex,
    G.w - bezel * 2,
    G.h - bezel * 2,
    [0, G.t / 2 + 0.0005, 0],
    0,
    false,
    0.008
  );
  face.rotation.x = -TURN;
  // The volume rocker and the power key, both on the right edge
  for (const [z, long] of [
    [-G.h / 2 + 0.045, 0.022],
    [-G.h / 2 + 0.07, 0.012],
  ]) {
    box(handset, frame, [0.0012, 0.003, long], [G.w / 2 + 0.0002, -0.0015, z], {
      r: 0.0005,
    });
  }
  // The three lenses down the back, top left as you look at the back, each
  // in its own ring, and the flash beside the top one
  const lensX = G.w / 2 - 0.0135;
  const under = -G.t / 2 - 0.0003;
  for (let i = 0; i < 3; i++) {
    const z = -G.h / 2 + 0.018 + i * 0.0145;
    cyl(handset, frame, [0.0062, 0.0062, 0.0016], [0, 0, 0]).position.set(
      lensX,
      under - 0.0008,
      z
    );
    cyl(handset, C.black, [0.0047, 0.0047, 0.0016], [0, 0, 0]).position.set(
      lensX,
      under - 0.001,
      z
    );
    cyl(
      handset,
      oklch(0.4, 0.03, 260),
      [0.0019, 0.0019, 0.0004],
      [0, 0, 0]
    ).position.set(lensX, under - 0.0018, z);
  }
  cyl(handset, INK.paper3, [0.0019, 0.0019, 0.0008], [0, 0, 0]).position.set(
    lensX - 0.012,
    under - 0.0004,
    -G.h / 2 + 0.018
  );

  k.add("galaxy", galaxy, {
    collect: false,
    hit: [0.12, 0.05, 0.22],
    hitAt: [0, 0.015, 0],
    top: 0.12,
    zoom: 1.6,
    dur: 1.3,
    cue: "galaxy",
    react: (p) => {
      // Picked up, rolled over once to show its back, and held face up
      // with the screen awake before it is put down again
      handset.position.y = REST + arc(p) * 0.16;
      handset.rotation.z =
        p < 1 ? easeInOutCubic(part(p, 0, 0.55)) * Math.PI * 2 : 0;
      screens.galaxy.draw(p);
    },
  });
}
