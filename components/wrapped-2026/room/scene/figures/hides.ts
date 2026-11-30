import type { Group, Mesh, Vector3 } from "three";
import { WINDOW } from "../builders/base";
import type { V3 } from "../kit";
import type { Prop, Stance } from "./look";

/* ---------- Hiding them ---------- */

export interface Figure {
  id: string;
  /** Where it hides, in words, for the preview and the report */
  spot: string;
  node: Group;
  hit: Mesh;
  /** Points on it, in its own space, that must be in sight to pick it up */
  sights: Vector3[];
  /** Outdoors, on the far side of the window wall: where it really sits, on
      the wall's own measure. It is seen through the glass or not at all. */
  outside?: Vector3;
}

/** One relaxed way a figure can be at its spot */
export interface Way {
  pose: Stance;
  /** Rolled onto its side, dozing; -1 or 1 picks the side */
  lie?: -1 | 1;
  /** Leaning hard to one side, as if peeking out round something */
  peek?: -1 | 1;
}

export interface Hide {
  id: string;
  spot: string;
  /** A wall's letter hangs it on that wall, so it drops with the wall when
      the camera comes round behind it: n is the window wall, s the door's */
  on: "room" | "n" | "e" | "s" | "w";
  at: V3;
  turn: number;
  /** How far it may turn either way from `turn` and still fit its spot */
  swing: number;
  prop: Prop;
  ways: Way[];
  /** It is outdoors, behind the window wall: `on` must be that wall */
  outside?: true;
}

export const HIDES: Hide[] = [
  {
    id: "monitor",
    spot: "On the main desk, sat behind the gap between the two monitors with a laptop",
    on: "room",
    at: [1.38, 0.77, 0.19],
    turn: 0,
    swing: 0.35,
    prop: "laptop",
    ways: [{ pose: "sit" }],
  },
  {
    id: "tower",
    spot: "On the floor behind the PC tower, with a coffee",
    on: "room",
    at: [1.98, 0, 0.13],
    turn: -0.4,
    swing: 0.5,
    prop: "cup",
    ways: [{ pose: "stand" }, { pose: "sit" }, { pose: "stand", peek: 1 }],
  },
  {
    id: "rod",
    spot: "Sitting on the curtain rod, at its right end",
    on: "n",
    at: [3.84, 2.452, 0.13],
    turn: 0.3,
    swing: 0.3,
    prop: "wave",
    ways: [{ pose: "sit" }],
  },
  {
    id: "corner",
    spot: "Tucked in the corner behind the floor light, holding a tiny light",
    on: "room",
    at: [0.075, 0, 0.06],
    turn: -0.2,
    swing: 0.35,
    prop: "light",
    ways: [{ pose: "stand" }, { pose: "sit" }, { pose: "stand", peek: -1 }],
  },
  {
    id: "chair",
    spot: "Under the gaming chair, behind its gas lift",
    on: "room",
    at: [1.64, 0, 1.42],
    turn: -1.2,
    swing: 0.9,
    prop: "none",
    ways: [
      { pose: "sit" },
      { pose: "stand", lie: 1 },
      { pose: "stand", lie: -1 },
      { pose: "stand", peek: 1 },
    ],
  },
  {
    id: "bed",
    spot: "On the bed, in the gap between the pillow and the plush toys, sat up or dozing",
    on: "room",
    at: [4.12, 0.46, 2.93],
    turn: -Math.PI / 2,
    swing: 0.25,
    prop: "none",
    ways: [
      { pose: "sit" },
      { pose: "stand", lie: 1 },
      { pose: "stand", lie: -1 },
    ],
  },
  {
    id: "door",
    spot: "Perched on the end of the shelf over the door, beside the name, waving",
    on: "s",
    at: [0.7, 2.16, 3.288],
    turn: Math.PI,
    swing: 0.18,
    prop: "wave",
    ways: [{ pose: "perch" }],
  },
  {
    id: "tv",
    spot: "Perched on the drawers under the TV, with a game pad",
    on: "room",
    at: [2.17, 0.76, 2.928],
    turn: Math.PI,
    swing: 0.18,
    prop: "pad",
    ways: [{ pose: "perch" }],
  },
  {
    id: "shelf",
    spot: "Perched on the front edge of the high shelf on the left wall, between the leaning book and the lava lamp, legs dangling",
    on: "w",
    at: [0.272, 2.24, 0.885],
    turn: Math.PI / 2,
    swing: 0.15,
    prop: "none",
    ways: [{ pose: "perch" }],
  },
  // The hard one. Outdoors, on the ledge under the window, a hand's width
  // past the right end of the glass, so the wall hides it from the front.
  // It only comes into view through the window from well round to the left,
  // and only with the curtains open.
  {
    id: "ledge",
    spot: "Outside, sat on the ledge under the window, just past the right end of the glass, with a coffee",
    on: "n",
    at: [WINDOW.x + WINDOW.w / 2 + 0.06, WINDOW.y - WINDOW.h / 2, -0.285],
    turn: 0,
    swing: 0.12,
    prop: "cup",
    ways: [{ pose: "sit" }],
    outside: true,
  },
];
