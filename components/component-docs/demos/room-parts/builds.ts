import { Group } from "three";
import {
  ball,
  box,
  cyl,
  INK,
  type Mats,
  weld,
} from "@/registry/jiaweing/room/scene/kit";

/* Three small things made with nothing but the room kit: soft boxes,
   cylinders and balls in flat ink, welded into one mesh each. */

export type BuildName = "rocket" | "cake" | "robot";

export const BUILDS: Record<BuildName, { make: (root: Group) => void }> = {
  rocket: {
    make: (root) => {
      cyl(root, INK.ink2, [0.07, 0.1, 0.1], [0, 0.04, 0]);
      cyl(root, INK.amber, [0.06, 0.015, 0.1], [0, -0.07, 0], { glow: true });
      cyl(root, INK.paper3, [0.15, 0.17, 0.46], [0, 0.13, 0]);
      cyl(root, INK.pink, [0.15, 0.15, 0.06], [0, 0.4, 0]);
      cyl(root, INK.pink, [0.02, 0.15, 0.26], [0, 0.59, 0]);
      ball(root, INK.cyan, 0.065, [0, 0.33, 0.135], { squash: [1, 1, 0.5] });
      ball(root, INK.amber, 0.03, [0, 0.86, 0]);
      for (let i = 0; i < 3; i++) {
        const turn = (i / 3) * Math.PI * 2 + Math.PI / 3;
        box(
          root,
          INK.indigo,
          [0.04, 0.2, 0.2],
          [Math.sin(turn) * 0.2, 0, Math.cos(turn) * 0.2],
          { rot: [0, turn, 0] }
        );
      }
    },
  },
  cake: {
    make: (root) => {
      cyl(root, INK.paper3, [0.44, 0.44, 0.03], [0, 0, 0]);
      cyl(root, INK.pink, [0.34, 0.34, 0.2], [0, 0.03, 0]);
      cyl(root, INK.paper3, [0.355, 0.355, 0.05], [0, 0.22, 0]);
      cyl(root, INK.magenta, [0.21, 0.21, 0.16], [0, 0.27, 0]);
      cyl(root, INK.paper3, [0.225, 0.225, 0.045], [0, 0.42, 0]);
      cyl(root, INK.cyan, [0.02, 0.02, 0.15], [0, 0.465, 0]);
      ball(root, INK.amber, 0.032, [0, 0.655, 0], {
        glow: true,
        squash: [0.8, 1.3, 0.8],
      });
      for (let i = 0; i < 8; i++) {
        const turn = (i / 8) * Math.PI * 2;
        ball(root, i % 2 ? INK.lime : INK.amber, 0.04, [
          Math.sin(turn) * 0.285,
          0.3,
          Math.cos(turn) * 0.285,
        ]);
      }
    },
  },
  robot: {
    make: (root) => {
      box(root, INK.ink2, [0.11, 0.14, 0.14], [-0.1, 0, 0]);
      box(root, INK.ink2, [0.11, 0.14, 0.14], [0.1, 0, 0]);
      box(root, INK.cyan, [0.4, 0.34, 0.28], [0, 0.14, 0]);
      box(root, INK.amber, [0.2, 0.12, 0.02], [0, 0.24, 0.14]);
      cyl(root, INK.indigo, [0.05, 0.05, 0.26], [-0.26, 0.17, 0]);
      cyl(root, INK.indigo, [0.05, 0.05, 0.26], [0.26, 0.17, 0]);
      ball(root, INK.pink, 0.06, [-0.26, 0.15, 0]);
      ball(root, INK.pink, 0.06, [0.26, 0.15, 0]);
      cyl(root, INK.ink2, [0.07, 0.07, 0.04], [0, 0.48, 0]);
      box(root, INK.paper3, [0.34, 0.26, 0.26], [0, 0.52, 0]);
      ball(root, INK.lime, 0.04, [-0.075, 0.67, 0.125], { glow: true });
      ball(root, INK.lime, 0.04, [0.075, 0.67, 0.125], { glow: true });
      cyl(root, INK.ink2, [0.012, 0.012, 0.12], [0, 0.78, 0]);
      ball(root, INK.pink, 0.035, [0, 0.92, 0], { glow: true });
    },
  },
};

/** Builds one of them for a ModelStage */
export function build(name: BuildName, mats: Mats) {
  const root = new Group();
  BUILDS[name].make(root);
  weld(root, mats);
  return { object: root };
}
