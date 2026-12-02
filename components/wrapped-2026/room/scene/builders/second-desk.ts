import { CylinderGeometry } from "three";
import { easeInOutCubic, easeOutCubic, lerp } from "@/lib/math";
import { ball, box, cyl, INK_LIST, oklch } from "../kit";
import { arc } from "../motion";
import { C, type Kit, TURN, W } from "./base";
import { ALEX, alexDrawers } from "./cabinets";
import { flowers } from "./flowers";
import { keyboard, ROWS_60, standingDesk } from "./gear";
import { mxMaster } from "./mouse";
import { chair, clampArm, fan, switchedFan } from "./props";
import { swinger, toy } from "./toys";
import { group, part, picture, spun, turned } from "./util";
import { breathe, wash } from "./wash";

/* The second desk (window wall, right, in front of the curtain). It runs all
   the way into the corner, and the wardrobe stands just past its end. */
export function buildSecondDesk(k: Kit) {
  const { root, screens, add, foil } = k;
  const right = W - 0.015;

  const legs: [number, number] = [2.63, right - 0.08];
  standingDesk(
    k,
    "desk2",
    [right - 2.52, 0.05, 0.72],
    [(right + 2.52) / 2, 0.72, 0.43],
    legs
  );
  // An ALEX drawer unit under the right end, between the legs, turned so its
  // drawers face the main desk and can be pulled open from the room. Drawn a
  // little short so it fits under the top.
  const under = turned(root, [legs[1] - 0.06, 0, 0.43], Math.PI);
  under.scale.y = 0.66 / ALEX.h;
  alexDrawers(k, "alexDesk", under, 0);

  // The second PC, a smaller tower under the left end, one fan lit, stood
  // clear of the leg so the column can slide past it
  const tower = group(root, [2.8, 0.03, 0.36]);
  box(tower, C.black, [0.2, 0.42, 0.42], [0, 0, 0], {
    r: 0.025,
    corner: 0.04,
  });
  foil(
    tower,
    new CylinderGeometry(0.055, 0.055, 0.01, 20),
    [0, 0.27, 0.215],
    0.55,
    0.8,
    [TURN, 0, 0]
  );
  toy(k, "pc2", tower, {
    hit: [0.24, 0.46, 0.46],
    hitAt: [0, 0.21, 0],
    move: "rock",
    much: 0.25,
    cue: "pc2",
    zoom: 2,
  });

  // The Dell S2721DS, the second desk's main screen: a flat silver foot, a
  // slim silver column and a silver back. It shows the posts on the blog.
  const silver = oklch(0.86, 0.006, 250);
  const dell = turned(root, [3.07, 0.77, 0.28], 0.06);
  box(dell, silver, [0.26, 0.012, 0.17], [0, 0, -0.03], {
    r: 0.005,
    corner: 0.03,
  });
  box(dell, silver, [0.05, 0.2, 0.024], [0, 0.012, -0.075], { r: 0.008 });
  const dellHead = group(dell, [0, 0.11, 0], true);
  box(dellHead, silver, [0.6, 0.35, 0.026], [0, 0.005, -0.016], {
    corner: 0.02,
  });
  box(dellHead, C.black, [0.61, 0.36, 0.012], [0, 0, 0.002], { corner: 0.012 });
  picture(
    dellHead,
    screens.posts.tex,
    0.594,
    0.334,
    [0, 0.18, 0.0085],
    0,
    false,
    0.008
  );
  // Its light bar, like the ones on the main desk: a black rod clipped over
  // the top edge with its counterweight down the back, lit underneath, and
  // the warm light it throws on the desk below
  cyl(dellHead, C.black, [0.012, 0.012, 0.44], [0, 0, 0], {
    rot: [0, 0, Math.PI / 2],
    r: 0.004,
  }).position.set(0, 0.375, 0.014);
  box(dellHead, C.black, [0.07, 0.012, 0.05], [0, 0.361, -0.02], {
    r: 0.004,
  });
  box(dellHead, C.black, [0.05, 0.05, 0.016], [0, 0.31, -0.05], { r: 0.006 });
  box(
    dellHead,
    oklch(0.97, 0.03, 85),
    [0.4, 0.003, 0.008],
    [0, 0.3615, 0.022],
    {
      glow: true,
    }
  );
  const warm = wash(
    root,
    0.74,
    0.5,
    [3.09, 0.7728, 0.5],
    [-TURN, 0, 0],
    "lamp"
  );
  warm.color.copy(oklch(0.9, 0.09, 80));
  k.idles.push((time) => {
    warm.opacity = 0.3 + 0.03 * breathe(time, 0.5, 2.3);
  });
  add("posts", dell, {
    hit: [0.66, 0.56, 0.2],
    hitAt: [0, 0.3, 0],
    top: 0.62,
    zoom: 2.3,
    dur: 1.5,
    cue: "dell",
    react: (p) => {
      screens.posts.draw(easeOutCubic(p));
      dellHead.scale.setScalar(1 + 0.07 * arc(part(p, 0, 0.3)));
    },
  });

  // The Acer KG251Q, on its end to the right of the Dell and turned in a
  // little: black, with the deeper bezel along what is now its side. It has
  // no stand: like the screens on the main desk it hangs on a clamp-on arm,
  // clear of the desk.
  const ACER = { w: 0.33, h: 0.575, lift: 0.14 };
  const acer = turned(root, [3.6, 0.77, 0.3], -0.22);
  clampArm(acer, ACER.lift, ACER.h);
  const acerHead = group(acer, [0, ACER.lift, 0], true);
  box(acerHead, C.black, [ACER.w, ACER.h, 0.03], [0, 0, 0], { corner: 0.012 });
  box(acerHead, C.black, [0.03, 0.575, 0.034], [-0.165, 0, 0], {
    corner: 0.01,
  });
  picture(
    acerHead,
    screens.hills.tex,
    0.31,
    0.55,
    [0.006, 0.0125, 0.0158],
    0,
    false,
    0.008
  );
  // It shows the hills from its bottom edge up
  acerHead.children.at(-1)?.position.setY(0.0125 + 0.275);
  add("acer", acer, {
    collect: false,
    hit: [0.38, 0.7, 0.2],
    hitAt: [0, 0.42, 0],
    top: 0.84,
    zoom: 2,
    dur: 0.6,
    cue: "acer",
    react: (p) => {
      acerHead.scale.setScalar(1 + 0.07 * arc(part(p, 0, 0.4)));
    },
  });

  // The M2 MacBook Air in Midnight, open on the right of the screens, with
  // the desk clear all round it: the mail tray stands past its right edge
  const midnight = oklch(0.3, 0.025, 265);
  const mac = spun(root, [3.93, 0.77, 0.55], -0.38);
  box(mac, midnight, [0.304, 0.011, 0.215], [0, 0, 0], {
    r: 0.004,
    corner: 0.015,
  });
  box(mac, C.black, [0.27, 0.002, 0.1], [0, 0.011, -0.03]);
  box(mac, oklch(0.26, 0.02, 265), [0.11, 0.001, 0.065], [0, 0.011, 0.065]);
  const lid = group(mac, [0, 0.011, -0.104], true);
  lid.rotation.x = -0.26;
  box(lid, midnight, [0.304, 0.2, 0.006], [0, 0, 0], {
    r: 0.003,
    corner: 0.015,
  });
  box(lid, oklch(0.42, 0.13, 290), [0.284, 0.182, 0.001], [0, 0.01, 0.0035], {
    glow: "screen",
  });
  box(lid, C.black, [0.03, 0.008, 0.001], [0, 0.183, 0.0042]);
  // A press shuts the lid, and the next opens it again
  mac.userData.own = true;
  add("macbook", mac, {
    collect: false,
    hit: [0.32, 0.22, 0.24],
    hitAt: [0, 0.1, 0],
    top: 0.3,
    zoom: 1.7,
    dur: 0.55,
    ...swinger(
      (shut) => {
        lid.rotation.x = lerp(-0.26, TURN - 0.03, shut);
      },
      "chime",
      "lidShut"
    ),
  });

  // The Ducky One 2 Mini, white on white with its lights showing between the
  // keys, on its wooden rest, and the MX Master 3 beside it
  box(root, C.woodDark, [0.46, 0.015, 0.2], [3.1, 0.77, 0.64]);
  const ducky = keyboard(k, root, [3.1, 0.785, 0.64], 0, {
    w: 0.302,
    d: 0.108,
    h: 0.024,
    body: C.white,
    cap: C.trim,
    rows: ROWS_60,
    glow: true,
  });
  toy(k, "ducky", ducky, {
    hit: [0.32, 0.07, 0.13],
    hitAt: [0, 0.02, 0],
    move: "press",
    much: 0.6,
    cue: "keysThock",
  });
  toy(k, "mouse2", mxMaster(root, [3.42, 0.77, 0.66], -0.15), {
    hit: [0.1, 0.09, 0.15],
    hitAt: [0, 0.025, 0],
    move: "scoot",
    cue: "scrollWheel",
  });
  // A row of small toys, one in each ink of the year. A press sends a wave
  // along the row.
  box(root, C.woodDark, [0.52, 0.035, 0.08], [3.1, 0.77, 0.48]);
  const row = group(root, [3.1, 0.835, 0.48], true);
  const beads = INK_LIST.map((ink, i) => {
    const bead = group(row, [-0.22 + i * 0.073, 0, 0], true);
    ball(bead, ink, 0.03, [0, 0, 0]);
    return bead;
  });
  add("toys", row, {
    collect: false,
    hit: [0.54, 0.1, 0.1],
    hitAt: [0, 0, 0],
    top: 0.14,
    zoom: 1.6,
    dur: 1,
    cue: "beads",
    react: (p) => {
      beads.forEach((bead, i) => {
        bead.position.y = 0.09 * arc(part(p, i * 0.09, i * 0.09 + 0.4));
      });
    },
  });
  toy(k, "flowers2", flowers(root, [2.64, 0.77, 0.2]), {
    hit: [0.26, 0.5, 0.26],
    hitAt: [0, 0.28, 0],
    move: "sway",
    cue: "vase",
    dur: 0.9,
    zoom: 1.8,
  });
  // The small fan, switched on and off with a press like the others. It
  // stands at the front left corner, blowing along the desk at the chair.
  const small = fan(
    turned(root, [2.6, 0.77, 0.72], -0.93),
    [0, 0, 0],
    0.05,
    0.08
  );
  switchedFan(k, "smallFan", small, {
    speed: 3.2,
    rush: 30,
    hit: [0.16, 0.26, 0.2],
    hitAt: [0.02, 0.12, 0],
    top: 0.3,
    zoom: 1.8,
    dur: 0.5,
    shake: 0.4,
    on: "smallFanOn",
    off: "smallFanOff",
  });
  // The Mac mini, on the left of the desk beside the screen: a small silver
  // square with round corners, its dark foot, the white power light, and
  // the Apple mark in the middle of its lid
  const mini = turned(root, [2.7, 0.77, 0.5], -TURN + 0.15);
  box(mini, C.coal, [0.14, 0.008, 0.14], [0, 0, 0], { corner: 0.03 });
  box(mini, oklch(0.88, 0.006, 250), [0.17, 0.055, 0.17], [0, 0.008, 0], {
    r: 0.012,
    corner: 0.035,
  });
  box(mini, oklch(0.8, 0.008, 250), [0.004, 0.014, 0.05], [0.086, 0.025, 0.03]);
  ball(mini, C.white, 0.0045, [0.087, 0.03, -0.055], { glow: true });
  if (k.logos.apple) {
    // Flat on the lid, a hair above it, its top to the back of the machine
    // so it reads the right way up from the front
    const mark = picture(
      mini,
      k.logos.apple,
      0.055,
      0.055,
      [0, 0.0638, 0],
      0,
      true
    );
    mark.rotation.set(-TURN, 0, TURN);
  }
  toy(k, "macmini", mini, {
    hit: [0.2, 0.1, 0.2],
    hitAt: [0, 0.035, 0],
    move: "hop",
    much: 0.7,
    cue: "macmini",
  });

  // The white chair, turned to the desk, with its blanket and blue cushion
  const spin = Math.PI + 0.6;
  const guest = chair(root, [3.2, 0, 1.44], spin, C.white, C.cream, {
    back: screens.secretlabInk.tex,
    pillow: screens.secretlab.tex,
  });
  ball(guest.top, oklch(0.87, 0.04, 75), 0.25, [0, 0.42, 0.06], {
    squash: [1, 0.5, 1.05],
  });
  ball(guest.top, C.sky, 0.17, [0, 0.6, 0.04], { squash: [1.1, 0.8, 1] });
  for (const side of [-1, 1]) {
    ball(guest.top, C.sky, 0.05, [side * 0.12, 0.74, 0.04]);
  }
  add("guest", guest.g, {
    collect: false,
    cue: "swivel",
    hit: [0.66, 1.2, 0.66],
    hitAt: [0, 0.6, 0],
    top: 1.3,
    zoom: 2.8,
    dur: 1.4,
    react: (p) => {
      guest.top.rotation.y = spin + easeInOutCubic(p) * Math.PI * 2;
    },
  });
}
