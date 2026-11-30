import { box, type V3 } from "../kit";
import { type SoftBox, softBox } from "../soft";
import { C, CORNER, D, EDGE, H, type Kit, T, W, type WallId } from "./base";

/** Whole turns of the gradient in one lap of the ceiling strip */
const STRIP_TURNS = 4;

/* The shell: a floor and four walls. Each wall carries its own cove, light
   strip and skirting, so it can drop out of the camera's way in one piece. */
export function buildShell(k: Kit) {
  const { root, foil, walls } = k;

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
  // 0) and `to` at its far end.
  const wall = (
    id: WallId,
    along: "x" | "z",
    at: number,
    inward: number,
    from: number,
    to: number
  ) => {
    const g = walls[id].node;
    const long = along === "x";
    const run = long ? W : D;
    /** A size: so much along the wall, so tall, so deep into the room */
    const size = (length: number, tall: number, deep: number): V3 =>
      long ? [length, tall, deep] : [deep, tall, length];
    /** A place halfway along the wall, so high, so far in from its line */
    const spot = (y: number, inset: number): V3 =>
      long ? [W / 2, y, at + inset] : [at + inset, y, D / 2];
    const slab: SoftBox = { axis: "y", r: EDGE, flush: true };
    if (long) {
      slab.corner =
        inward > 0
          ? [EDGE, EDGE, CORNER, CORNER]
          : [CORNER, CORNER, EDGE, EDGE];
    }
    box(
      g,
      C.wall,
      size(long ? W + T * 2 : D, H, T),
      spot(0, -(inward * T) / 2),
      slab
    );
    box(g, C.trim, size(run, 0.09, 0.07), spot(H - 0.12, inward * 0.035));
    foil(
      g,
      softBox(size(run - 0.08, 0.035, 0.03)),
      spot(H - 0.15, inward * 0.05),
      from,
      to
    );
    box(g, C.trim, size(run, 0.09, 0.03), spot(0, inward * 0.015));
  };
  // Four whole turns of the gradient in one lap, so the end meets the start
  const lap = STRIP_TURNS / (2 * W + 2 * D);
  const corner = [0, W, W + D, 2 * W + D, 2 * W + 2 * D].map((m) => m * lap);
  wall("n", "x", 0, 1, corner[0], corner[1]);
  wall("e", "z", W, -1, corner[1], corner[2]);
  wall("s", "x", D, -1, corner[3], corner[2]);
  wall("w", "z", 0, 1, corner[4], corner[3]);
}
