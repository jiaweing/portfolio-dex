import type { Object3D } from "three";
import { box, foilSlice, type V3 } from "../kit";
import { partOf } from "../lights-out";
import { type SoftBox, softBox } from "../soft";
import {
  C,
  CORNER,
  D,
  DOOR_X,
  DOORWAY,
  EDGE,
  H,
  type Kit,
  T,
  W,
  type WallId,
} from "./base";
import { lightPress } from "./fixtures";
import { group, plain } from "./util";

/** Whole turns of the gradient in one lap of the ceiling strip */
const STRIP_TURNS = 4;
/** The ceiling strip on each wall, as a press knows it: one light */
const STRIP_IDS: Record<WallId, string> = {
  n: "ceiling",
  e: "ceilingE",
  s: "ceilingS",
  w: "ceilingW",
};
/** How far the head of a wall over the doorway reaches into the wall on
    either side, so the two read as one */
const LAP = 0.06;

interface Gap {
  /** The middle of the hole along the wall */
  x: number;
  w: number;
  h: number;
}

/** The door wall's slab with the doorway cut right through it: a piece
    either side of the hole, each keeping its own outside corners (going
    round from +x +z), and the head over it */
function slabWithDoorway(
  g: Object3D,
  gap: Gap,
  z: number,
  slab: SoftBox,
  ends: [number, number, number, number]
) {
  const x0 = gap.x - gap.w / 2;
  const x1 = gap.x + gap.w / 2;
  box(g, C.wall, [x0 + T, H, T], [(x0 - T) / 2, 0, z], {
    ...slab,
    corner: [EDGE, ends[1], ends[2], EDGE],
  });
  box(g, C.wall, [W + T - x1, H, T], [(x1 + W + T) / 2, 0, z], {
    ...slab,
    corner: [ends[0], EDGE, EDGE, ends[3]],
  });
  box(g, C.wall, [gap.w + LAP * 2, H - gap.h, T], [gap.x, gap.h, z], {
    ...slab,
    corner: EDGE,
  });
}

/** Where a wall's skirting runs: broken by a doorway */
const skirtingSpans = (run: number, gap?: Gap): [number, number][] =>
  gap
    ? [
        [0, gap.x - gap.w / 2],
        [gap.x + gap.w / 2, run],
      ]
    : [[0, run]];

/* The shell: a floor and four walls. Each wall carries its own cove, light
   strip and skirting, so it can drop out of the camera's way in one piece.
   The door wall has the doorway cut right through it: an open hole with
   nothing in it, so what is beyond the room shows through. */
export function buildShell(k: Kit) {
  const { root, walls, add } = k;

  // The slab the room stands on. The floor inside the walls stays put. The
  // strip under each wall belongs to that wall and drops with it, so when a
  // wall is out of the way the floor ends where the wall stood, and the bed
  // and the cabinets that stood against it sit right on the edge.
  const inside = { r: 0.012, corner: 0.012 };
  box(root, C.floor, [W, 0.3, D], [W / 2, -0.3, D / 2], {
    ...inside,
    flush: true,
  });
  box(root, C.plinth, [W, 0.14, D], [W / 2, -0.44, D / 2], inside);
  // A footing: floor over plinth, the same length as its wall. The long ones
  // own the corners, as their walls do, and turn them the same way.
  const footing = (
    id: WallId,
    size: [number, number],
    at: [number, number],
    corner: [number, number, number, number]
  ) => {
    const g = walls[id].node;
    const soft = { r: 0.05, corner, axis: "y" as const };
    box(g, C.floor, [size[0], 0.3, size[1]], [at[0], -0.3, at[1]], {
      ...soft,
      flush: true,
    });
    box(g, C.plinth, [size[0], 0.14, size[1]], [at[0], -0.44, at[1]], soft);
  };
  footing("n", [W + T * 2, T], [W / 2, -T / 2], [EDGE, EDGE, CORNER, CORNER]);
  footing(
    "s",
    [W + T * 2, T],
    [W / 2, D + T / 2],
    [CORNER, CORNER, EDGE, EDGE]
  );
  footing("w", [T, D], [-T / 2, D / 2], [EDGE, EDGE, EDGE, EDGE]);
  footing("e", [T, D], [W + T / 2, D / 2], [EDGE, EDGE, EDGE, EDGE]);

  // The window wall and the door wall run the full width and own the corners
  // A wall is a soft slab: its top is rolled over, and the two long ones
  // turn the outside corners of the room
  // The light strip under the cove is one run right round the room: each
  // wall shows its own stretch of the gradient, and where two walls meet
  // they show the same colour, so the colours travel round the corners
  // without a jump. `from` is the colour at the wall's low end (x or z of
  // 0) and `to` at its far end. It is the ceiling light: a press on any
  // stretch of it turns all of it off, or back on.
  const strip = k.mats.foil.clone();
  partOf(strip, "ceiling");
  const ceiling = lightPress(k, "ceiling", 0.5);
  const wall = (
    id: WallId,
    along: "x" | "z",
    at: number,
    inward: number,
    from: number,
    to: number,
    /** A doorway through it: only ever on a long wall, along x */
    gap?: Gap
  ) => {
    const g = walls[id].node;
    const long = along === "x";
    const run = long ? W : D;
    /** A size: so much along the wall, so tall, so deep into the room */
    const size = (length: number, tall: number, deep: number): V3 =>
      long ? [length, tall, deep] : [deep, tall, length];
    /** A place so far along the wall, so high, so far in from its line */
    const across = (x: number, y: number, inset: number): V3 =>
      long ? [x, y, at + inset] : [at + inset, y, x];
    /** The same, halfway along */
    const spot = (y: number, inset: number) => across(run / 2, y, inset);
    const slab: SoftBox = { axis: "y", r: EDGE, flush: true };
    const ends: [number, number, number, number] =
      inward > 0 ? [EDGE, EDGE, CORNER, CORNER] : [CORNER, CORNER, EDGE, EDGE];
    if (long) {
      slab.corner = ends;
    }
    const inner = -(inward * T) / 2;
    if (gap) {
      slabWithDoorway(g, gap, at + inner, slab, ends);
    } else {
      box(g, C.wall, size(long ? W + T * 2 : D, H, T), spot(0, inner), slab);
    }
    box(g, C.trim, size(run, 0.09, 0.07), spot(H - 0.12, inward * 0.035));
    // Its stretch of the ceiling strip, in a holder of its own so a press
    // on it lights up nothing else
    const light = group(g, [0, 0, 0], true);
    plain(
      light,
      foilSlice(softBox(size(run - 0.08, 0.035, 0.03)), from, to),
      strip,
      spot(H - 0.15, inward * 0.05)
    );
    add(STRIP_IDS[id], light, {
      collect: false,
      fixed: true,
      wall: id,
      hit: size(run - 0.08, 0.12, 0.16),
      hitAt: spot(H - 0.15, inward * 0.08),
      top: H + 0.06,
      zoom: 2.4,
      dur: 0.3,
      tap: ceiling.tap,
      cue: ceiling.cue,
    });
    // The skirting, broken by the doorway
    for (const [x0, x1] of skirtingSpans(run, gap)) {
      box(
        g,
        C.trim,
        size(x1 - x0, 0.09, 0.03),
        across((x0 + x1) / 2, 0, inward * 0.015)
      );
    }
  };
  // Four whole turns of the gradient in one lap, so the end meets the start
  const lap = STRIP_TURNS / (2 * W + 2 * D);
  const corner = [0, W, W + D, 2 * W + D, 2 * W + 2 * D].map((m) => m * lap);
  wall("n", "x", 0, 1, corner[0], corner[1]);
  wall("e", "z", W, -1, corner[1], corner[2]);
  wall("s", "x", D, -1, corner[3], corner[2], { x: DOOR_X, ...DOORWAY });
  wall("w", "z", 0, 1, corner[4], corner[3]);
}
