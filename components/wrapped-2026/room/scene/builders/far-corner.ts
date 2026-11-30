import { easeInOutCubic } from "@/lib/math";
import { box, type V3 } from "../kit";
import { arc } from "../motion";
import { elephant, nibble } from "../plushies";
import { C, CHEST, type Kit, TURN, W } from "./base";
import { envelope, fan, motor } from "./props";
import { part, picture, turned } from "./util";

/* The wardrobe, all white with sliding doors, along the right-hand wall just
   past the end of the second desk. Then comes the bed. */
export function buildWardrobe(k: Kit) {
  const { root, screens } = k;
  const face = W - 0.61;
  // How far along the wall it starts: just clear of the desk
  const z0 = 0.82;

  box(root, C.white, [0.6, 2.1, 1.0], [W - 0.3, 0, z0 + 0.5], CHEST);
  // Two white sliding doors on their tracks, the front one overlapping the
  // back one, each with a long recessed pull
  box(root, C.trim, [0.035, 0.03, 0.96], [face - 0.012, 2.02, z0 + 0.5]);
  box(root, C.trim, [0.035, 0.03, 0.96], [face - 0.012, 0.06, z0 + 0.5]);
  const doors: [number, number][] = [
    [z0 + 0.27, 0],
    [z0 + 0.73, -0.022],
  ];
  for (const [z, out] of doors) {
    box(root, C.white, [0.02, 1.92, 0.5], [face + out, 0.09, z], {
      r: 0.008,
      corner: 0.02,
    });
  }
  box(root, C.cream, [0.008, 0.7, 0.025], [face - 0.012, 0.7, z0 + 0.045]);
  box(root, C.cream, [0.008, 0.7, 0.025], [face - 0.034, 0.7, z0 + 0.955]);
  // On top: the neon and two more toys
  const dream = picture(
    root,
    screens.dream.tex,
    0.62,
    0.27,
    [W - 0.56, 2.245, z0 + 0.5],
    -TURN,
    true
  );
  elephant(root, [W - 0.2, 2.1, z0 + 0.12], 0.085, -TURN + 0.5);
  nibble(root, [W - 0.2, 2.1, z0 + 0.9], 0.08, -0.6);
  return dream;
}

/* The far end of the second desk, in the corner: the stack of mail and the
   big fan. The wardrobe comes straight after it. */
export function buildDeskEnd(k: Kit) {
  const { root, add, rand } = k;

  // The mail: a neat stack in a tray, at the front right corner of the
  // second desk, clear of the MacBook beside it
  const mail = turned(root, [W - 0.155, 0.77, 0.585], TURN);
  box(mail, C.grey, [0.34, 0.03, 0.25], [0, 0, 0]);
  let top = 0.03;
  for (let i = 0; i < 13; i++) {
    envelope(
      mail,
      [(rand() - 0.5) * 0.02, top, (rand() - 0.5) * 0.02],
      [0, (rand() - 0.5) * 0.16, 0]
    );
    top += 0.016;
  }
  const flyers = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    const home: V3 = [0, top + i * 0.016, 0];
    const turn = (rand() - 0.5) * 0.16;
    return {
      node: envelope(mail, home, [0, turn, 0], true),
      home,
      turn,
      a,
      reach: 0.3 + rand() * 0.3,
      high: 0.5 + rand() * 0.5,
    };
  });
  add("mail", mail, {
    hit: [0.4, 0.46, 0.32],
    hitAt: [0, 0.2, 0],
    top: 0.5,
    zoom: 2.4,
    dur: 1.7,
    react: (p) => {
      flyers.forEach((f, i) => {
        const q = part(p, i * 0.03, 0.72 + i * 0.03);
        const out = arc(q) * f.reach;
        f.node.position.set(
          f.home[0] + Math.cos(f.a) * out,
          f.home[1] + arc(q) * f.high,
          f.home[2] + Math.sin(f.a) * out
        );
        f.node.rotation.set(
          easeInOutCubic(q) * Math.PI * 2,
          f.turn + easeInOutCubic(q) * Math.PI * 2,
          0
        );
      });
    },
  });

  // The big fan, in the corner, blowing into the room
  const tall = fan(
    turned(root, [W - 0.17, 0.77, 0.2], -(Math.PI - 0.7)),
    [0, 0, 0],
    0.2,
    0.17
  );
  const tallMotor = motor(k, tall.blades, 1.6, 18);
  add("bigFan", tall.g, {
    collect: false,
    hit: [0.3, 0.6, 0.4],
    hitAt: [0.02, 0.28, 0],
    top: 0.66,
    zoom: 2.2,
    dur: 0.7,
    react: (p) => {
      tall.g.rotation.y = Math.sin(p * Math.PI * 2) * 0.35;
    },
    tap: tallMotor.toggle,
    cue: () => (tallMotor.on() ? "bigFanOn" : "bigFanOff"),
  });
}
