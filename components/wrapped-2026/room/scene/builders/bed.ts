import {
  CatmullRomCurve3,
  type Mesh,
  type MeshBasicMaterial,
  TubeGeometry,
  Vector3,
} from "three";
import { easeInOutCubic } from "@/lib/math";
import { box, cyl, INK, oklch } from "../kit";
import { arc, easeBack, squash } from "../motion";
import { dozy, elephant, nibble, rabbit, redPanda } from "../plushies";
import { C, D, HOME_AZ, type Kit, TURN, W } from "./base";
import { toy } from "./toys";
import { group, part, picture, spun, turned, turnedPart } from "./util";

/* The bed along the far wall, head to the wardrobe side, with its row of
   plush toys and the lights on the wall over its head */
export function buildBed(k: Kit, dream: Mesh) {
  const { root, screens, add } = k;
  // A queen: a Singapore queen mattress is 152 by 190. The padded base is a
  // little bigger and runs under the headboard. Flush into the corner,
  // against both walls.
  const base = { l: 2.08, w: 1.58 };
  const bx = W - base.l / 2;
  const bz = D - base.w / 2;

  // A padded base, a fat mattress, a headboard with round shoulders, and
  // bedding that looks filled
  box(root, C.coal, [base.l, 0.26, base.w], [bx, 0, bz], {
    r: 0.05,
    corner: 0.12,
  });
  box(root, C.sheet, [1.9, 0.2, 1.52], [W - 0.14 - 0.95, 0.26, bz], {
    r: 0.08,
    corner: 0.14,
  });
  box(root, C.grey, [0.14, 0.98, base.w], [W - 0.07, 0, bz], {
    r: 0.055,
    corner: 0.18,
  });
  const bed = group(root, [bx, 0.46, bz], true);
  const pillow = group(bed, [0.7, -0.02, -0.28]);
  box(pillow, C.white, [0.38, 0.14, 0.64], [0, 0, 0], {
    r: 0.066,
    corner: 0.15,
  });
  // The Kindle Paperwhite, put down between the duvet and the pillow
  const kindle = spun(bed, [0.445, 0, -0.34], 0.25);
  box(kindle, C.black, [0.125, 0.008, 0.175], [0, 0, 0], {
    r: 0.003,
    corner: 0.012,
  });
  box(kindle, oklch(0.9, 0.006, 90), [0.1, 0.001, 0.135], [0, 0.008, -0.01], {
    glow: true,
  });
  // The duvet is pulled to the room side, and leaves a strip of bare
  // mattress along the wall for the plush toys to sit on
  const duvet = group(bed, [-0.34, 0, -0.25], true);
  box(duvet, C.duvet, [1.42, 0.13, 1.06], [0, -0.01, 0], {
    r: 0.06,
    corner: 0.16,
  });
  box(duvet, C.duvet2, [0.28, 0.07, 1.06], [0.57, 0.105, 0], {
    r: 0.034,
    corner: 0.13,
  });
  const zeds: Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const z = picture(
      bed,
      screens.zed.tex,
      0.26,
      0.26,
      [0.72, 0.5, -0.28],
      HOME_AZ,
      true
    );
    z.visible = false;
    zeds.push(z);
  }
  add("bed", bed, {
    hit: [2.0, 0.5, 1.55],
    hitAt: [0, 0.05, 0],
    top: 0.75,
    markAt: [-0.2, 0.62, -0.3],
    zoom: 3.4,
    dur: 2.2,
    react: (p) => {
      duvet.scale.y = 1 + 0.7 * arc(part(p, 0, 0.35));
      zeds.forEach((z, i) => {
        const q = part(p, 0.1 + i * 0.16, 0.62 + i * 0.16);
        z.visible = q > 0 && q < 1;
        z.position.set(0.72 - q * 0.3 - i * 0.05, 0.4 + q * 1.0, -0.28);
        z.scale.setScalar((0.55 + i * 0.28) * easeBack(Math.min(1, q * 3)));
        (z.material as MeshBasicMaterial).opacity = 1 - part(q, 0.7, 1);
      });
    },
  });
  // The pillow and the Kindle are their own toys, named after the bed so
  // the glow under the pointer is theirs
  toy(k, "pillow", pillow, {
    hit: [0.42, 0.2, 0.68],
    hitAt: [0, 0.07, 0],
    move: "press",
    much: 1.3,
    cue: "puff",
    zoom: 2,
  });
  toy(k, "kindle", kindle, {
    hit: [0.15, 0.06, 0.2],
    hitAt: [0, 0.01, 0],
    move: "spin",
    much: 0.7,
    cue: "page",
    dur: 0.7,
  });

  // The plush toys along the wall side of the bed, each sat on the bare
  // mattress between the duvet and the wall with room to itself: uneven
  // gaps, some forward, some back, each looking somewhere else and a few
  // leaning. None of them touches another, the duvet, the pillow, the
  // headboard or the wall.
  const pile = group(root, [bx, 0.46, D - 0.24], true);
  const look = -1.9;
  // Dozy, the big sleepy one, at the foot end, then a rabbit, the elephant,
  // Nibble with its biscuit, the red panda and a little flop eared rabbit
  const toys = [
    dozy(pile, [-0.72, 0, -0.01], 0.18, look + 0.4),
    rabbit(pile, [-0.33, 0, 0.08], 0.11, look - 0.5),
    elephant(pile, [-0.02, 0, -0.05], 0.12, look + 0.7),
    nibble(pile, [0.28, 0, 0.08], 0.1, look - 0.4),
    redPanda(pile, [0.57, 0, -0.04], 0.11, look + 0.9),
    rabbit(pile, [0.78, 0, 0.1], 0.085, look - 0.2, true),
  ];
  // Leans, as [forward, sideways]
  const leans: [number, number][] = [
    [0.04, -0.06],
    [0, 0.12],
    [-0.08, 0],
    [0.08, 0.1],
    [0, -0.14],
    [-0.05, -0.1],
  ];
  toys.forEach((toy, i) => {
    toy.rotation.x = leans[i][0];
    toy.rotation.z = leans[i][1];
  });
  k.refs.bigPlush = toys[0];
  add("plush", pile, {
    collect: false,
    hit: [2.0, 0.6, 0.5],
    hitAt: [0, 0.28, 0],
    top: 0.82,
    zoom: 2.8,
    dur: 1.1,
    react: (p) => {
      toys.forEach((toy, i) => {
        const q = arc(part(p, i * 0.07, 0.5 + i * 0.07));
        squash(toy, q, 0.16, 0.2);
        toy.position.y =
          Math.sin(part(p, i * 0.07 + 0.2, 0.7 + i * 0.07) * Math.PI) * 0.14;
      });
    },
  });

  buildOverTheBed(k, dream, bz);
}

/* On the wall over the head of the bed: the wavy light, the speech bubble
   and the frames */
export function buildOverTheBed(k: Kit, dream: Mesh, bz: number) {
  const { screens, add, foil, walls } = k;
  const e = walls.e.node;

  const wave = new CatmullRomCurve3(
    Array.from(
      { length: 9 },
      (_, i) =>
        new Vector3(
          W - 0.03,
          1.8 + Math.sin(i * 1.5) * 0.14 + i * 0.012,
          bz - 0.66 + i * 0.105
        )
    )
  );
  foil(e, new TubeGeometry(wave, 48, 0.02, 8), [0, 0, 0], 0, 0.9);
  const neon = turned(e, [W - 0.02, 1.9, bz + 0.46], -TURN);
  const bubble = picture(
    neon,
    screens.bubble.tex,
    0.42,
    0.42,
    [0, 0, 0],
    0,
    true
  );
  add("neon", neon, {
    collect: false,
    hit: [0.44, 0.44, 0.1],
    hitAt: [0, 0, 0.03],
    top: 0.3,
    zoom: 2.2,
    az: -52,
    wall: "e",
    dur: 0.9,
    cue: "neon",
    react: (p, t) => {
      bubble.visible = p >= 1 || Math.sin(t * 38) > -0.2;
      dream.visible = bubble.visible;
    },
  });

  // The certificate
  const diploma = turnedPart(e, [W - 0.02, 1.4, bz - 0.2], -TURN);
  box(diploma, C.woodDark, [0.5, 0.39, 0.03], [0, -0.195, 0]);
  picture(
    diploma,
    screens.diploma.tex,
    0.42,
    0.32,
    [0, 0, 0.0165],
    0,
    false,
    0.018
  );
  const cap = group(diploma, [0.2, 0.2, 0.05], true);
  cap.rotation.set(0.2, 0.5, -0.3);
  cyl(cap, C.black, [0.07, 0.075, 0.06], [0, -0.06, 0]);
  box(cap, C.black, [0.24, 0.016, 0.24], [0, 0, 0]);
  box(cap, INK.amber, [0.012, 0.11, 0.012], [0.11, -0.1, 0.11]);
  add("diploma", diploma, {
    hit: [0.6, 0.56, 0.2],
    hitAt: [0, 0.02, 0.04],
    top: 0.42,
    zoom: 2.2,
    az: -52,
    wall: "e",
    dur: 1.4,
    react: (p, t) => {
      diploma.rotation.z = Math.sin(t * 9) * 0.1 * (1 - p);
      const q = part(p, 0, 0.8);
      cap.position.set(0.2, 0.2 + arc(q) * 0.42, 0.05 + arc(q) * 0.2);
      cap.rotation.set(0.2 + easeInOutCubic(q) * Math.PI * 2, 0.5, -0.3);
    },
  });
  // The small frame beside it
  // It hangs from the middle of its top edge, and swings when pressed
  const frame = group(e, [W - 0.02, 1.54, bz + 0.34]);
  box(frame, C.black, [0.025, 0.2, 0.24], [0, -0.2, 0]);
  box(frame, INK.cyan, [0.006, 0.15, 0.19], [-0.015, -0.175, 0]);
  toy(k, "frame", frame, {
    hit: [0.08, 0.24, 0.28],
    hitAt: [-0.01, -0.1, 0],
    move: "swing",
    cue: "knob",
    dur: 0.9,
    wall: "e",
    zoom: 1.7,
  });
}
