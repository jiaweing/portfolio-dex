import { box } from "../kit";
import { softBox } from "../soft";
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
  const long = (
    id: WallId,
    z: number,
    inward: number,
    from: number,
    to: number
  ) => {
    const g = walls[id].node;
    box(g, C.wall, [W + T * 2, H, T], [W / 2, 0, z - (inward * T) / 2], {
      axis: "y",
      r: EDGE,
      flush: true,
      corner:
        inward > 0
          ? [EDGE, EDGE, CORNER, CORNER]
          : [CORNER, CORNER, EDGE, EDGE],
    });
    box(g, C.trim, [W, 0.09, 0.07], [W / 2, H - 0.12, z + inward * 0.035]);
    foil(
      g,
      softBox([W - 0.08, 0.035, 0.03]),
      [W / 2, H - 0.15, z + inward * 0.05],
      from,
      to
    );
    box(g, C.trim, [W, 0.09, 0.03], [W / 2, 0, z + inward * 0.015]);
  };
  const short = (
    id: WallId,
    x: number,
    inward: number,
    from: number,
    to: number
  ) => {
    const g = walls[id].node;
    box(g, C.wall, [T, H, D], [x - (inward * T) / 2, 0, D / 2], {
      axis: "y",
      r: EDGE,
      flush: true,
    });
    box(g, C.trim, [0.07, 0.09, D], [x + inward * 0.035, H - 0.12, D / 2]);
    foil(
      g,
      softBox([0.03, 0.035, D - 0.08]),
      [x + inward * 0.05, H - 0.15, D / 2],
      from,
      to
    );
    box(g, C.trim, [0.03, 0.09, D], [x + inward * 0.015, 0, D / 2]);
  };
  // Four whole turns of the gradient in one lap, so the end meets the start
  const lap = STRIP_TURNS / (2 * W + 2 * D);
  const corner = [0, W, W + D, 2 * W + D, 2 * W + 2 * D].map((m) => m * lap);
  long("n", 0, 1, corner[0], corner[1]);
  short("e", W, -1, corner[1], corner[2]);
  long("s", D, -1, corner[3], corner[2]);
  short("w", 0, 1, corner[4], corner[3]);
}
