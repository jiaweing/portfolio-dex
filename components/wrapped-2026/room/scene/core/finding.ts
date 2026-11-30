import { type Object3D, Raycaster, Vector2, Vector3 } from "three";
import { WINDOW } from "../builders/base";
import type { Figure } from "../figures/hides";
import { OPENING_OUT, type Slide, slideFor } from "../outside/common";
import type { Core } from "./context";
import { cameraToPage, pageToCamera } from "./projection";

/** Finding the hidden figures: what can be seen, and what a press lands on */
export function createFinding(
  c: Core
): Pick<
  Core,
  | "spot"
  | "aim"
  | "inSight"
  | "sightOnPage"
  | "figureAt"
  | "pickFigure"
  | "placeOutdoors"
> {
  const {
    o,
    canvas,
    still,
    room,
    figs,
    popping,
    solids,
    sparkFrom,
    showFigures,
    camera,
    view,
    wake,
    st,
  } = c;

  /* ---------- Finding figures ---------- */

  const look = new Raycaster();
  const figRay = new Raycaster();
  figRay.layers.set(2);
  const at2 = new Vector2();
  const spot = new Vector3();
  const aim = new Vector3();

  /* ---------- The one outdoors ---------- */

  const slide: Slide = { a: 0, k: 0, aSoft: 0, kSoft: 0 };
  const GLASS_Z = 0.052;
  const EDGE = 0.004;
  const left = WINDOW.x - WINDOW.w / 2 + EDGE;
  const right = WINDOW.x + WINDOW.w / 2 - EDGE;
  const sill = WINDOW.y - WINDOW.h / 2 + EDGE;
  const head = WINDOW.y + WINDOW.h / 2 - EDGE;
  const inOpening = (x: number, y: number) =>
    x >= left && x <= right && y >= sill && y <= head;

  /** Everything outdoors is drawn slid over by how the camera looks through
      the window (outside.ts). The figure out there slides with it, every
      frame, so it stays sat on its ledge. */
  const placeOutdoors = () => {
    for (const f of figs.figures) {
      const wall = f.node.parent;
      if (!(f.outside && wall)) {
        continue;
      }
      const { a, k, aSoft, kSoft } = slideFor(camera, wall, slide);
      f.node.position.set(
        f.outside.x + (aSoft - a) * f.outside.z,
        f.outside.y + (k - kSoft) * f.outside.z,
        f.outside.z
      );
    }
  };

  /** The figure outdoors is in sight when the line to it runs clean through
      the opening in the wall, from its outdoor end to the glass, and nothing
      in the room stands between the glass and the camera */
  const seenThroughWindow = (f: Figure, home: Vector3) => {
    const wall = f.node.parent;
    if (!wall) {
      return false;
    }
    const { a, k, aSoft, kSoft } = slideFor(camera, wall, slide);
    for (const sight of f.sights) {
      // Where the point really is, on the wall's own measure: undo the slide
      aim.copy(sight);
      wall.worldToLocal(f.node.localToWorld(aim));
      const x = aim.x - (aSoft - a) * home.z;
      const y = aim.y - (k - kSoft) * home.z;
      const z = aim.z;
      const across = (to: number) => x - aSoft * (to - z);
      const up = (to: number) => y + kSoft * (to - z);
      if (
        !(
          inOpening(across(OPENING_OUT), up(OPENING_OUT)) &&
          inOpening(across(GLASS_Z), up(GLASS_Z))
        )
      ) {
        continue;
      }
      // From the glass in, the room is what it is: curtains, screens, a chair
      aim.set(across(GLASS_Z), up(GLASS_Z), GLASS_Z);
      wall.localToWorld(aim);
      spot.copy(aim).project(camera);
      at2.set(spot.x, spot.y);
      look.setFromCamera(at2, camera);
      const hit = look.intersectObjects(solids, false)[0];
      if (!hit || hit.distance >= look.ray.origin.distanceTo(aim) - 0.03) {
        return true;
      }
    }
    return false;
  };

  /** True when one of a figure's points is in plain sight from the camera */
  const seenIndoors = (f: Figure) => {
    for (const sight of f.sights) {
      aim.copy(sight);
      f.node.localToWorld(aim);
      spot.copy(aim).project(camera);
      at2.set(spot.x, spot.y);
      look.setFromCamera(at2, camera);
      const hit = look.intersectObjects(solids, false)[0];
      if (!hit) {
        continue;
      }
      let node: Object3D | null = hit.object;
      while (node) {
        if (node === f.node) {
          return true;
        }
        node = node.parent;
      }
      if (hit.distance >= look.ray.origin.distanceTo(aim) - 0.02) {
        return true;
      }
    }
    return false;
  };

  const inSight = (f: Figure) =>
    f.outside ? seenThroughWindow(f, f.outside) : seenIndoors(f);

  /** Where a figure's face is on the page. `box` is the canvas. */
  const sightOnPage = (f: Figure, box: DOMRect) => {
    spot.copy(f.sights[0]);
    return cameraToPage(f.node.localToWorld(spot).project(camera), box);
  };

  /** A wall a figure is on must be standing for it to count */
  const standing = (f: Figure) => {
    const wall = room.walls.find((w) => w.node === f.node.parent);
    return !wall || wall.up > 0.6;
  };

  const openFigures = () =>
    figs.figures.filter(
      (f) => !st.figFound.has(f.id) && f.node.visible && standing(f)
    );

  /** The hidden figure at a point on screen, if it can be seen. `reach` is
      how near, in pixels, a press has to land: more for a finger. */
  const figureAt = (x: number, y: number, reach: number) => {
    const box = canvas.getBoundingClientRect();
    const tall = (0.13 * box.height) / view.size;
    const open = openFigures();
    let best: Figure | undefined;
    let bestD = Math.max(reach, tall * 0.55);
    for (const f of open) {
      const on = sightOnPage(f, box);
      const d = Math.hypot(on.x - x, on.y - y);
      if (d < bestD) {
        best = f;
        bestD = d;
      }
    }
    if (!best) {
      figRay.setFromCamera(pageToCamera(at2, box, x, y), camera);
      const hit = figRay.intersectObjects(
        open.map((f) => f.hit),
        false
      )[0];
      best = open.find((f) => f.hit === hit?.object);
    }
    return best && inSight(best) ? best : undefined;
  };

  const pickFigure = (f: Figure) => {
    st.figFound.add(f.id);
    if (!still) {
      popping.set(f.id, st.time);
      f.node.localToWorld(sparkFrom.copy(f.sights[0]));
      st.sparkAt = st.time;
    }
    showFigures();
    o.onFigure?.(f.id);
    wake();
  };

  return {
    spot,
    aim,
    inSight,
    sightOnPage,
    figureAt,
    pickFigure,
    placeOutdoors,
  };
}
