import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import { foilSlice, type V3 } from "../kit";
import { partOf } from "../lights-out";
import { D, type Kit, W, type WallId } from "./base";
import { lightPress } from "./fixtures";
import { group, plain } from "./util";

/* The wavy LED strips: a neon tube bent into waves and stuck to the wall,
   running the rainbow like the ceiling strip. One over the hello neon on
   the wall at the head of the bed, one over the TV on the door wall, and
   one over the main desk under the high shelf. They are one light: a press
   on any of them turns all three off, or back on. */

interface Run {
  id: string;
  wall: WallId;
  /** Where the tube starts and ends, at its middle height */
  from: V3;
  to: V3;
  /** Whole waves along its length */
  waves: number;
  /** How far it swings up and down */
  swing: number;
  /** How far the middle of the run rises over its ends, as an arch */
  arch?: number;
  /** The slice of the gradient it shows, start to end */
  slice: [number, number];
}

/** A tube this thick, a little proud of the wall */
const TUBE = 0.014;
const OFF_WALL = 0.026;

const RUNS: Run[] = [
  // An arch over the hello, from beside the wardrobe to the corner: level
  // with the sign at each end, clear over its top in the middle
  {
    id: "waveE",
    wall: "e",
    from: [W - OFF_WALL, 1.96, 1.98],
    to: [W - OFF_WALL, 1.96, D - 0.08],
    waves: 3,
    swing: 0.04,
    arch: 0.34,
    slice: [0, 0.9],
  },
  // Over the TV and on along the wall over the foot of the bed
  {
    id: "waveS",
    wall: "s",
    from: [1.86, 1.76, D - OFF_WALL],
    to: [W - 0.14, 1.76, D - OFF_WALL],
    waves: 3.5,
    swing: 0.07,
    slice: [0.2, 1.1],
  },
  // Over the main desk, between the monitors and the shelf
  {
    id: "waveN",
    wall: "n",
    from: [0.42, 1.64, OFF_WALL],
    to: [2.36, 1.64, OFF_WALL],
    waves: 3,
    swing: 0.06,
    slice: [0.45, 1.35],
  },
];

/** The tube's path: a sine along the wall, eased in at both ends so it
    starts and finishes level, like a strip pressed flat at its clips */
function path(run: Run) {
  const [x0, y0, z0] = run.from;
  const [x1, y1, z1] = run.to;
  const steps = Math.round(run.waves * 10) + 1;
  const points = Array.from({ length: steps }, (_, i) => {
    const t = i / (steps - 1);
    const ends = Math.min(1, t * 6, (1 - t) * 6);
    const lift =
      Math.sin(t * run.waves * Math.PI * 2) * run.swing * ends +
      Math.sin(t * Math.PI) * (run.arch ?? 0);
    return new Vector3(
      x0 + (x1 - x0) * t,
      y0 + (y1 - y0) * t + lift,
      z0 + (z1 - z0) * t
    );
  });
  return new CatmullRomCurve3(points);
}

export function buildWaves(k: Kit) {
  const { walls, add } = k;
  const tube = k.mats.foil.clone();
  partOf(tube, "waves");
  const { tap, cue } = lightPress(k, "waves", 0.08);

  for (const run of RUNS) {
    const curve = path(run);
    const length = curve.getLength();
    const light = group(walls[run.wall].node, [0, 0, 0], true);
    plain(
      light,
      foilSlice(
        new TubeGeometry(curve, Math.round(length * 90), TUBE, 8),
        run.slice[0],
        run.slice[1]
      ),
      tube,
      [0, 0, 0]
    );
    // A box round the whole run, a little deeper than the tube
    const mid = curve.getPoint(0.5);
    const alongX = run.wall === "n" || run.wall === "s";
    const span = alongX
      ? Math.abs(run.to[0] - run.from[0])
      : Math.abs(run.to[2] - run.from[2]);
    // Shallow, so a sign under an arch still takes its own press
    const rise = run.arch ?? 0;
    const tall = run.swing * 2 + rise + 0.1;
    add(run.id, light, {
      collect: false,
      fixed: true,
      wall: run.wall,
      hit: alongX ? [span, tall, 0.06] : [0.06, tall, span],
      hitAt: [mid.x, run.from[1] + rise / 2, mid.z],
      top: run.from[1] + rise + run.swing + 0.12,
      zoom: 2.4,
      dur: 0.3,
      tap,
      cue,
    });
  }
}
