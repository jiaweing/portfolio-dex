import { type Object3D, Raycaster, Vector2, Vector3 } from "three";
import type { Figure } from "../figures/hides";
import type { Core } from "./context";
import { cameraToPage, pageToCamera } from "./projection";

/** Finding the hidden figures: what can be seen, and what a press lands on */
export function createFinding(
  c: Core
): Pick<
  Core,
  "spot" | "aim" | "inSight" | "sightOnPage" | "figureAt" | "pickFigure"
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

  /** True when one of a figure's points is in plain sight from the camera */
  const inSight = (f: Figure) => {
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

  return { spot, aim, inSight, sightOnPage, figureAt, pickFigure };
}
