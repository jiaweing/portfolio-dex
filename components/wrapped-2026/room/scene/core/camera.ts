import { OrthographicCamera, Vector3 } from "three";
import { clamp, lerp } from "@/lib/math";
import { HOME_AZ, HOME_EL, ROOM } from "../builders/base";
import type { Core } from "./context";
import type { Pose } from "./types";

/** The camera, where it is heading, and how it frames the room */
export function createCamera(
  c: Core
): Pick<
  Core,
  | "camera"
  | "centre"
  | "view"
  | "goal"
  | "ext"
  | "insets"
  | "right"
  | "up"
  | "dir"
  | "axes"
  | "measure"
  | "posed"
  | "frame"
  | "placeCamera"
  | "snap"
> {
  const { mini, byId, st } = c;

  /* ---------- Camera ---------- */

  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const centre = new Vector3(ROOM.w / 2, (ROOM.h - 0.44) / 2, ROOM.d / 2);
  const view = { az: HOME_AZ, el: HOME_EL, size: 8, target: centre.clone() };
  const goal = { az: HOME_AZ, el: HOME_EL, size: 8, target: centre.clone() };
  /** Half the room's widest reach across and up the screen, any way round */
  const ext = { w: 4, h: 4 };
  const insets = { left: 0, bottom: 0 };
  const right = new Vector3();
  const up = new Vector3();
  const dir = new Vector3();

  const axes = (az: number, el: number) => {
    dir.set(
      Math.cos(el) * Math.sin(az),
      Math.sin(el),
      Math.cos(el) * Math.cos(az)
    );
    right.set(Math.cos(az), 0, -Math.sin(az));
    up.crossVectors(dir, right).normalize();
  };

  /** How tall the view must be to hold the room, whichever way it is turned */
  const measure = () => {
    let w = 0;
    let h = 0;
    const p = new Vector3();
    for (let turn = 0; turn < 12; turn++) {
      axes(HOME_AZ + (turn * Math.PI) / 12, HOME_EL);
      for (const x of [-0.16, ROOM.w + 0.16]) {
        for (const y of [-0.44, ROOM.h]) {
          for (const z of [-0.16, ROOM.d + 0.16]) {
            p.set(x, y, z).sub(centre);
            w = Math.max(w, Math.abs(p.dot(right)));
            h = Math.max(h, Math.abs(p.dot(up)));
          }
        }
      }
    }
    ext.w = w;
    ext.h = h;
    const aspect = st.width / st.height;
    // Leave room for the bar at the top and the tray at the bottom
    const clear = Math.max(0.3, 1 - 150 / st.height);
    st.fit = Math.max((h * 2) / clear, (w * 2 * 1.06) / aspect);
  };

  /** How far along `up` the home view looks from the room's middle: a little
      below it, so the room sits between the bar at the top and the tray at
      the bottom */
  const homeDrop = () => {
    const lift = (st.width < 900 ? 150 : 96) / 2 - 34;
    return (-lift * st.fit) / st.height;
  };

  /* The miniature: the whole room fitted inside a box on the canvas, with a
     little air round it, and turned `spin` away from home. Part way through
     the flight it is a blend of that and the room's own home view. */
  const posed = (p: Pose) => {
    const box = p.box ?? { x: 0, y: 0, w: st.width, h: st.height };
    const e = clamp(p.t, 0, 1);
    goal.az = HOME_AZ + p.spin * (1 - e);
    goal.el = HOME_EL;
    axes(goal.az, goal.el);
    const perPx =
      Math.max((ext.h * 2) / box.h, (ext.w * 2 * 1.06) / box.w) * 0.94;
    const dx = box.x + box.w / 2 - st.width / 2;
    const dy = box.y + box.h / 2 - st.height / 2;
    const small = perPx * st.height;
    goal.size = lerp(small, st.fit, e);
    goal.target
      .copy(centre)
      .addScaledVector(right, -dx * perPx * (1 - e))
      .addScaledVector(up, dy * perPx * (1 - e) + homeDrop() * e);
  };

  const frame = () => {
    if (mini) {
      posed(st.pose);
      return;
    }
    const actor = st.selected ? byId.get(st.selected) : undefined;
    if (!actor) {
      // Sit the room between the bar at the top and the tray at the bottom
      goal.size = st.fit;
      axes(goal.az, goal.el);
      goal.target.copy(centre).addScaledVector(up, homeDrop());
      return;
    }
    const freeW = Math.max(200, st.width - insets.left);
    const freeH = Math.max(200, st.height - insets.bottom);
    // A little air round the thing, so its reaction stays in the picture
    const want = actor.zoom * 1.3;
    const size = Math.min(
      st.fit,
      Math.max(want * (st.height / freeH), (want * 0.85 * st.height) / freeW)
    );
    goal.size = size;
    axes(goal.az, goal.el);
    const perPx = size / st.height;
    goal.target
      .copy(actor.focus)
      .addScaledVector(right, (-insets.left / 2) * perPx)
      .addScaledVector(up, (-insets.bottom / 2) * perPx);
  };

  const placeCamera = () => {
    axes(view.az, view.el);
    const aspect = st.width / st.height;
    camera.left = (-view.size * aspect) / 2;
    camera.right = (view.size * aspect) / 2;
    camera.top = view.size / 2;
    camera.bottom = -view.size / 2;
    camera.position.copy(view.target).addScaledVector(dir, 40);
    camera.up.set(0, 1, 0);
    camera.lookAt(view.target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };

  const snap = () => {
    view.az = goal.az;
    view.el = goal.el;
    view.size = goal.size;
    view.target.copy(goal.target);
  };

  return {
    camera,
    centre,
    view,
    goal,
    ext,
    insets,
    right,
    up,
    dir,
    axes,
    measure,
    posed,
    frame,
    placeCamera,
    snap,
  };
}
