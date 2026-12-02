import {
  BoxGeometry,
  CylinderGeometry,
  type Mesh,
  MeshBasicMaterial,
} from "three";
import { ball, box, cyl, FOIL_SPEED, foilAt, type V3 } from "../kit";
import { arc } from "../motion";
import { C, DESK_LEFT, type Kit, TURN } from "./base";
import { bar, group, part, plain } from "./util";
import { breathe, wash } from "./wash";

/* The PC under the main desk */
export function buildPC(k: Kit) {
  const { root, add, foil, idles } = k;

  const pc = group(root, [2.04, 0.03, 0.5], true);
  box(pc, C.black, [0.24, 0.5, 0.5], [0, 0, 0], { r: 0.03, corner: 0.05 });
  box(pc, C.coal, [0.18, 0.42, 0.03], [0, 0.04, 0.245]);
  const fans: Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    fans.push(
      foil(
        pc,
        new CylinderGeometry(0.058, 0.058, 0.012, 20),
        [0, 0.11 + i * 0.14, 0.262],
        i * 0.3,
        i * 0.3 + 0.25,
        [TURN, 0, 0]
      )
    );
  }
  // Two light strips down the front edges, in a slow rainbow wave, and the
  // colour they throw on the floor in front
  const strips = [-1, 1].map((side) => {
    const mat = new MeshBasicMaterial();
    plain(pc, new BoxGeometry(0.008, 0.44, 0.006), mat, [
      side * 0.104,
      0.26,
      0.252,
    ]);
    return mat;
  });
  const floorGlow = wash(
    root,
    0.62,
    0.42,
    [2.04, 0.004, 0.86],
    [-TURN, 0, 0],
    "lamp"
  );
  idles.push((time) => {
    const b = breathe(time, 0.8, 1.1);
    strips.forEach((mat, i) => {
      mat.color
        .copy(foilAt(time * FOIL_SPEED * 1.5 + i * 0.18))
        .multiplyScalar(0.7 + 0.3 * b);
    });
    floorGlow.color.copy(foilAt(time * FOIL_SPEED * 1.5 + 0.09));
    floorGlow.opacity = 0.16 + 0.14 * b;
  });
  let pcSpin = 1.4;
  idles.push((_time, dt) => {
    pcSpin += (1.4 - pcSpin) * Math.min(1, dt * 0.8);
    for (const blade of fans) {
      blade.rotation.y += dt * pcSpin;
    }
  });
  add("pc", pc, {
    collect: false,
    hit: [0.3, 0.54, 0.56],
    hitAt: [0, 0.26, 0.02],
    top: 0.62,
    zoom: 2.4,
    dur: 0.9,
    cue: "pc",
    react: (p, t) => {
      pcSpin = 26;
      pc.rotation.x = Math.sin(t * 46) * 0.03 * (1 - p);
    },
  });
}

/* The Shure SM7B on a low-profile arm, the flat kind that stays low: it is
   clamped to the left edge of the main desk, rises a hand's width, then
   runs out in two flat sections just over the desk and under the monitors,
   and holds the mic up in front of the chair. The SM7B as it really looks:
   a black tube in a yoke, with two big side knobs, a fat rounded foam
   windscreen on the front, and the switch plate on the back. It carries the
   find that used to sit on the stream light: going live. */
export function buildMic(k: Kit) {
  const { root, add } = k;
  const clamp: V3 = [DESK_LEFT + 0.04, 0.77, 0.48];
  const post: V3 = [clamp[0], 0.86, clamp[2]];
  const elbow: V3 = [0.5, 0.87, 0.5];
  const tip: V3 = [0.86, 0.88, 0.6];

  // The clamp over the left edge, and the short post
  box(root, C.black, [0.07, 0.06, 0.08], [clamp[0], 0.72 - 0.07, clamp[2]], {
    r: 0.012,
  });
  box(root, C.black, [0.08, 0.02, 0.09], [clamp[0], clamp[1], clamp[2]], {
    r: 0.008,
  });
  cyl(
    root,
    C.black,
    [0.016, 0.018, post[1] - clamp[1]],
    [clamp[0], clamp[1], clamp[2]]
  );
  ball(root, C.coal, 0.024, post);
  // The two flat sections, with a round joint between them
  bar(root, C.black, post, elbow, 0.036);
  bar(root, C.black, elbow, tip, 0.032);
  ball(root, C.coal, 0.022, elbow);
  ball(root, C.coal, 0.02, tip);

  // The mic stands up off the end of the arm, pointed at the chair. Its yoke
  // sits under it here, so the whole mic is turned over inside its group.
  const mic = group(root, tip, true);
  mic.rotation.set(-0.18, 0.62, 0);
  const held = group(mic, [0, 0.06, 0], true);
  held.rotation.z = Math.PI;
  // The yoke: a short stem, a bar over the top, plates down both sides,
  // and the two big knobs where it holds the body
  box(held, C.black, [0.02, 0.04, 0.02], [0, 0.01, 0]);
  box(held, C.black, [0.13, 0.016, 0.03], [0, 0, 0], { r: 0.006 });
  const body = group(held, [0, -0.08, 0], true);
  for (const side of [-1, 1]) {
    box(held, C.black, [0.012, 0.09, 0.034], [side * 0.058, -0.088, 0], {
      r: 0.005,
    });
    cyl(held, C.coal, [0.024, 0.024, 0.02], [0, 0, 0], {
      rot: [0, 0, side * (Math.PI / 2)],
    }).position.set(side * 0.07, -0.08, 0);
  }
  // The body: a black tube along +z, ribbed at the back, with the switch
  // plate on its tail
  const tube = cyl(body, C.black, [0.042, 0.042, 0.15], [0, 0, 0], {
    rot: [Math.PI / 2, 0, 0],
    r: 0.01,
  });
  tube.position.set(0, 0, -0.01);
  for (const z of [-0.06, -0.035]) {
    cyl(body, C.coal, [0.044, 0.044, 0.01], [0, 0, 0], {
      rot: [Math.PI / 2, 0, 0],
    }).position.set(0, 0, z);
  }
  box(body, C.grey, [0.05, 0.03, 0.008], [0, -0.015, -0.088], { r: 0.004 });
  // The foam windscreen: a fat soft dome a little wider than the body
  cyl(body, C.coal, [0.05, 0.05, 0.05], [0, 0, 0], {
    rot: [Math.PI / 2, 0, 0],
    r: 0.02,
  }).position.set(0, 0, 0.085);
  ball(body, C.coal, 0.05, [0, 0, 0.11], { squash: [1, 1, 0.8] });

  add("light", mic, {
    hit: [0.24, 0.26, 0.32],
    hitAt: [0, 0.14, 0.03],
    top: 0.3,
    zoom: 2.2,
    dur: 1.1,
    cue: "mic",
    react: (p, t) => {
      body.rotation.x = Math.sin(t * 16) * 0.12 * (1 - p);
      body.scale.setScalar(1 + 0.12 * arc(part(p, 0, 0.4)));
    },
  });
}
