import { easeInOutCubic } from "@/lib/math";
import { box, type V3 } from "../kit";
import { arc } from "../motion";
import { elephant, nibble } from "../plushies";
import { buildWoods } from "../secrets/woods";
import { C, CHEST, type Kit, TURN, W } from "./base";
import { neonPress } from "./fixtures";
import { envelope, fan, switchedFan } from "./props";
import { swinger, toy } from "./toys";
import { group, part, picture, turned } from "./util";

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
  // What hangs inside, behind the near door: a rail of shirts, and what is
  // behind those
  const reach = buildWoods(k, face, z0);
  // The doors are one thing to press. The near one slides along over the
  // far one and back.
  const robe = group(root, [0, 0, 0], true);
  const near = group(robe, [face, 0.09, z0 + 0.27], true);
  box(near, C.white, [0.02, 1.92, 0.5], [0, 0, 0], { r: 0.008, corner: 0.02 });
  box(near, C.cream, [0.008, 0.7, 0.025], [-0.012, 0.61, -0.225]);
  box(robe, C.white, [0.02, 1.92, 0.5], [face - 0.022, 0.09, z0 + 0.73], {
    r: 0.008,
    corner: 0.02,
  });
  box(robe, C.cream, [0.008, 0.7, 0.025], [face - 0.034, 0.7, z0 + 0.955]);
  k.add("wardrobe", robe, {
    collect: false,
    hit: [0.1, 1.95, 1],
    hitAt: [face, 1.06, z0 + 0.5],
    top: 2.2,
    zoom: 3,
    dur: 0.7,
    ...swinger(
      (open) => {
        near.position.z = z0 + 0.27 + 0.44 * open;
        reach(open);
      },
      "wardrobeShut",
      "wardrobeOpen"
    ),
  });
  // On top: the neon and two more toys. A press turns the neon off, or on
  // again with a flicker as it catches.
  const sign = turned(root, [W - 0.56, 2.245, z0 + 0.5], -TURN);
  const dream = picture(
    sign,
    screens.dream.tex,
    0.62,
    0.27,
    [0, 0, 0],
    0,
    true
  );
  k.add("dream", sign, {
    collect: false,
    hit: [0.64, 0.3, 0.08],
    hitAt: [0, 0, 0.02],
    top: 0.2,
    zoom: 2.4,
    dur: 0.9,
    ...neonPress(k, "dream", dream, "dreamNeon", 0.07),
  });
  toy(
    k,
    "elephant",
    elephant(root, [W - 0.22, 2.1, z0 + 0.22], 0.085, -TURN + 0.5),
    {
      hit: [0.22, 0.24, 0.22],
      hitAt: [0, 0.1, 0],
      move: "hop",
      cue: "boing",
    }
  );
  toy(k, "nibble", nibble(root, [W - 0.2, 2.1, z0 + 0.9], 0.08, -0.6), {
    hit: [0.22, 0.24, 0.22],
    hitAt: [0, 0.1, 0],
    move: "hop",
    cue: "squish",
  });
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
    cue: "letters",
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
  switchedFan(k, "bigFan", tall, {
    speed: 1.6,
    rush: 18,
    hit: [0.3, 0.6, 0.4],
    hitAt: [0.02, 0.28, 0],
    top: 0.66,
    zoom: 2.2,
    dur: 0.7,
    shake: 0.35,
    on: "bigFanOn",
    off: "bigFanOff",
  });
}
