import { CircleGeometry, MeshBasicMaterial } from "three";
import { easeInOutCubic, easeOutCubic } from "@/lib/math";
import { box, cyl, INK, INK_LIST } from "../kit";
import { arc, easeBack } from "../motion";
import { C, HOME_AZ, type Kit } from "./base";
import { chair } from "./props";
import { group, part, picture, plain, turned } from "./util";

/* The boss chair, at the main desk */
export function buildBossChair(k: Kit) {
  const { root, add } = k;
  const spin = -2.0;

  const boss = chair(root, [1.5, 0, 1.52], spin, C.black, C.coal, {
    back: k.screens.secretlab.tex,
    pillow: k.screens.secretlab.tex,
  });
  const crown = group(boss.top, [0, 1.42, -0.39], true);
  cyl(crown, INK.amber, [0.11, 0.1, 0.06], [0, 0, 0]);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    cyl(
      crown,
      INK.amber,
      [0, 0.035, 0.085],
      [Math.cos(a) * 0.085, 0.055, Math.sin(a) * 0.085]
    );
  }
  crown.visible = false;
  add("chair", boss.g, {
    cue: "chairSpin",
    hit: [0.7, 1.3, 0.7],
    hitAt: [0, 0.65, 0],
    top: 1.42,
    zoom: 2.9,
    dur: 1.7,
    // The crown stays on while the chair is the thing in hand
    holds: true,
    react: (p) => {
      boss.top.rotation.y =
        spin + easeInOutCubic(part(p, 0, 0.8)) * Math.PI * 4;
      crown.visible = p > 0.25;
      const q = part(p, 0.25, 1);
      crown.position.y =
        2.04 - 0.62 * easeOutCubic(q) + 0.06 * arc(part(q, 0.6, 1));
      crown.rotation.y = q * Math.PI * 2;
    },
  });
}

/** How tall the part of the crate you press is: shut, and with the prize
    floating over it */
const PRESS = { h: 0.62, open: 1.6 };

/* The supply crate, the one thing on the floor */
export function buildSupplyCrate(k: Kit) {
  const { root, logos, add, foil, idles } = k;

  const crate = turned(root, [1.12, 0, 2.62], -0.3);
  const band = { axis: "x" as const, r: 0.02, corner: 0.05 };
  box(crate, INK.amber, [0.74, 0.5, 0.74], [0, 0, 0], {
    r: 0.045,
    corner: 0.1,
  });
  for (const x of [-0.2, 0.2]) {
    box(crate, C.trim, [0.11, 0.51, 0.76], [x, 0, 0], band);
  }
  box(crate, C.black, [0.16, 0.14, 0.03], [0, 0.26, 0.38]);
  const lid = group(crate, [0, 0.5, -0.39], true);
  box(lid, INK.amber, [0.8, 0.12, 0.8], [0, 0, 0.39], {
    r: 0.05,
    corner: 0.12,
  });
  for (const x of [-0.2, 0.2]) {
    box(lid, C.trim, [0.11, 0.13, 0.82], [x, 0, 0.39], band);
  }
  const prize = turned(crate, [0, 0.3, 0], HOME_AZ + 0.3);
  foil(prize, new CircleGeometry(0.32, 28), [0, 0, -0.01], 0.05, 0.5);
  // Paper, not a light: with the lights off it is as bright as the room
  const card = new MeshBasicMaterial({ color: INK.paper3 });
  card.userData.light = "print";
  plain(prize, new CircleGeometry(0.27, 28), card, [0, 0, 0]);
  if (logos.ryu) {
    picture(prize, logos.ryu, 0.38, 0.38, [0, 0, 0.01], 0, true);
  }
  prize.visible = false;
  const cubes = INK_LIST.concat(INK.paper3, INK.pink).map((ink, i) => {
    const cube = group(crate, [0, 0.3, 0], true);
    box(cube, ink, [0.1, 0.1, 0.1], [0, -0.05, 0]);
    cube.visible = false;
    return { cube, a: (i / 9) * Math.PI * 2 };
  });
  let crateOpen = 0;
  idles.push((time) => {
    if (crateOpen <= 0) {
      return;
    }
    cubes.forEach(({ cube, a }, i) => {
      const turn = a + time * 0.35;
      cube.position.set(
        Math.cos(turn) * 0.62 * crateOpen,
        0.3 + (0.72 + Math.sin(time * 1.6 + i) * 0.07) * crateOpen,
        Math.sin(turn) * 0.62 * crateOpen
      );
      cube.rotation.set(time * 0.7 + i, time * 0.5 + i, 0);
    });
    prize.position.y = 0.3 + 0.95 * crateOpen + Math.sin(time * 1.3) * 0.03;
  });
  add("crate", crate, {
    cue: "lidCreak",
    // Shut, the part to press is the crate and no more, so it does not
    // cover the drawers behind it
    hit: [0.84, PRESS.h, 0.84],
    hitAt: [0, 0.42, 0],
    top: 1.02,
    zoom: 3,
    dur: 1.5,
    // The lid stays up while the crate is the thing in hand, and comes
    // down with a thud
    holds: "thud",
    react: (p) => {
      lid.rotation.x = -1.95 * easeBack(part(p, 0, 0.45));
      crateOpen = easeOutCubic(part(p, 0.2, 1));
      // Open, it reaches up to what floats over it, so a press there shuts it
      reach(crateOpen);
      prize.visible = p > 0.2;
      prize.scale.setScalar(Math.max(0.01, easeBack(part(p, 0.2, 0.75))));
      for (const { cube } of cubes) {
        cube.visible = p > 0.2;
        cube.scale.setScalar(Math.max(0.01, crateOpen));
      }
    },
  });
  const press = k.actors.at(-1)?.hit;
  /** The part to press: the crate when shut, and up to `PRESS.open` high
      as it opens */
  const reach = (open: number) => {
    const tall = PRESS.h + (PRESS.open - PRESS.h) * open;
    press?.scale.setY(tall / PRESS.h);
    press?.position.setY(tall / 2 - 0.01);
  };
  reach(0);
}
