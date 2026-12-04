import {
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  type InstancedMesh,
  type Mesh,
  type Object3D,
  OrthographicCamera,
  Raycaster,
  Scene,
  Sphere,
  Vector2,
  WebGLRenderer,
} from "three";
import { clamp, DEG } from "../lib/math";
import { createMats, type Mats, oklch } from "../scene/kit";
import { disposeTree } from "./dispose";

/* A stage for one model out of the room: lit the way the room is by day,
   seen from the same corner, turning slowly on its own, and turned by hand
   with a drag. With `still` set, for people who turn motion off, nothing
   turns by itself and a frame is only drawn when something changed. */

export interface Model {
  object: Object3D;
  /** Moves it on its own, every frame. `dt` is 0 when motion is off. */
  idle?: (time: number, dt: number) => void;
  /** Whether the pointer is on a part of it that can be pressed: `ray`
      runs from the pointer into the picture, and is null once the pointer
      has left */
  hover?: (ray: Raycaster | null) => boolean;
  /** It was pressed: sets it off, and says for how many seconds it moves.
      With `still`, it jumps straight to where it ends. */
  press?: (time: number, still: boolean, ray: Raycaster) => number;
  dispose?: () => void;
}

export interface StageOptions {
  canvas: HTMLCanvasElement;
  still: boolean;
  /** Turns a second while nobody is dragging it; 0 holds it still */
  spin: number;
  /** Makes the model, given the room's paints, the box it is shown in
      and whether motion is off */
  build: (
    mats: Mats,
    box: HTMLElement,
    still: boolean
  ) => Model | Promise<Model>;
}

export interface Stage {
  /** Off while it is scrolled out of sight: nothing is drawn */
  setAwake: (on: boolean) => void;
  setSpin: (rate: number) => void;
  dispose: () => void;
}

/** The room's home view: a little left of the window wall, looking down */
const AZ = -26 * DEG;
const EL = 24 * DEG;
/** How far a drag turns it, a pixel */
const TURN_PX = 0.012;
const TILT_PX = 0.008;
/** A press moves less than this, in pixels; more is a drag */
const PRESS_PX = 6;

/** The box round everything of a model that can be seen: what is hidden,
    or only there to be pressed, does not count */
function boundsOf(root: Object3D) {
  root.updateMatrixWorld(true);
  const all = new Box3();
  const one = new Box3();
  const visit = (node: Object3D) => {
    if (!node.visible) {
      return;
    }
    const mesh = node as Mesh;
    if (mesh.isMesh && mesh.layers.isEnabled(0)) {
      const crowd = node as InstancedMesh;
      if (crowd.isInstancedMesh) {
        crowd.computeBoundingBox();
        one.copy(crowd.boundingBox as Box3);
      } else {
        mesh.geometry.computeBoundingBox();
        one.copy(mesh.geometry.boundingBox as Box3);
      }
      all.union(one.applyMatrix4(mesh.matrixWorld));
    }
    for (const child of node.children) {
      visit(child);
    }
  };
  visit(root);
  return all;
}

export async function createModelStage(o: StageOptions): Promise<Stage> {
  const { canvas, still } = o;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x00_00_00, 0);

  const scene = new Scene();
  // The room's daylight: sky from above, warm bounce from below, and the
  // sun over the viewer's shoulder
  scene.add(new HemisphereLight(oklch(1, 0.01, 90), oklch(0.9, 0.05, 80), 1.3));
  const sun = new DirectionalLight(oklch(0.98, 0.03, 85), 1.75);
  const lit = AZ - 0.12;
  sun.position.set(Math.sin(lit) * 6.5, 9, Math.cos(lit) * 6.5);
  scene.add(sun);

  const mats = createMats();
  const model = await o.build(mats, canvas.parentElement ?? canvas, still);
  const turn = new Group();
  scene.add(turn);
  // Stood in the middle of the stage, however it was built
  const ball = boundsOf(model.object).getBoundingSphere(new Sphere());
  model.object.position.sub(ball.center);
  turn.add(model.object);

  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
  const view = { yaw: 0, el: EL };
  let width = 1;
  let height = 1;

  const place = () => {
    const r = Math.max(ball.radius, 0.001);
    const aspect = width / height;
    const half = (r * 1.08) / Math.min(1, aspect);
    camera.left = -half * aspect;
    camera.right = half * aspect;
    camera.top = half;
    camera.bottom = -half;
    camera.near = r * 0.01;
    camera.far = r * 8;
    camera.position.set(
      Math.cos(view.el) * Math.sin(AZ),
      Math.sin(view.el),
      Math.cos(view.el) * Math.cos(AZ)
    );
    camera.position.multiplyScalar(r * 4);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    turn.rotation.y = view.yaw;
  };

  const resize = () => {
    const holder = canvas.parentElement ?? canvas;
    width = Math.max(1, holder.clientWidth);
    height = Math.max(1, holder.clientHeight);
    renderer.setSize(width, height, false);
    place();
  };
  resize();

  let spin = o.spin;
  let awake = true;
  let dead = false;
  let raf = 0;
  let last = 0;
  let time = 0;
  /** It keeps drawing until then, for a reaction to play out */
  let busyTill = 0;
  /** The turntable waits after a drag, then picks up again */
  let resumeAt = 0;
  const drag = { on: false, x: 0, y: 0, moved: 0, id: -1 };
  const ray = new Raycaster();
  const point = new Vector2();

  /** The line from the pointer into the picture */
  const aim = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    point.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((e.clientY - rect.top) / rect.height) * 2
    );
    camera.updateMatrixWorld();
    scene.updateMatrixWorld();
    ray.setFromCamera(point, camera);
    return ray;
  };
  const setCursor = (over: boolean) => {
    canvas.style.cursor = over ? "pointer" : "grab";
  };
  setCursor(false);

  const moving = () =>
    drag.on || (!still && (spin !== 0 || model.idle || time < busyTill));

  const draw = () => {
    model.idle?.(time, 0);
    place();
    renderer.render(scene, camera);
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!still) {
      time += dt;
      if (!drag.on && time >= resumeAt) {
        view.yaw += spin * dt;
      }
      model.idle?.(time, dt);
    }
    place();
    renderer.render(scene, camera);
    if (awake && !dead && moving()) {
      raf = requestAnimationFrame(frame);
    }
  };

  const wake = () => {
    if (dead || !awake) {
      return;
    }
    if (!moving()) {
      draw();
      return;
    }
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  const onDown = (e: PointerEvent) => {
    drag.on = true;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.moved = 0;
    drag.id = e.pointerId;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
    wake();
  };
  const onMove = (e: PointerEvent) => {
    if (!drag.on && model.hover) {
      setCursor(model.hover(aim(e)));
      wake();
      return;
    }
    if (!drag.on || e.pointerId !== drag.id) {
      return;
    }
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    view.yaw += dx * TURN_PX;
    view.el = clamp(view.el + dy * TILT_PX, -0.1, 1.25);
    if (still) {
      draw();
    }
  };
  const onUp = (e: PointerEvent) => {
    if (!drag.on || e.pointerId !== drag.id) {
      return;
    }
    drag.on = false;
    resumeAt = time + 1.5;
    if (drag.moved < PRESS_PX && model.press) {
      busyTill = time + model.press(time, still, aim(e));
    }
    setCursor(model.hover?.(aim(e)) ?? false);
    wake();
  };
  const onCancel = () => {
    drag.on = false;
    resumeAt = time + 1.5;
    setCursor(false);
  };
  const onLeave = () => {
    if (!drag.on && model.hover) {
      model.hover(null);
      wake();
    }
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onCancel);
  canvas.addEventListener("pointerleave", onLeave);

  const sized = new ResizeObserver(() => {
    resize();
    if (!raf) {
      draw();
    }
  });
  sized.observe(canvas.parentElement ?? canvas);

  wake();

  return {
    setAwake(on) {
      awake = on;
      if (on) {
        wake();
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    setSpin(rate) {
      spin = rate;
      wake();
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      sized.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("pointerleave", onLeave);
      model.dispose?.();
      disposeTree(scene);
      mats.steps.dispose();
      mats.foil.map?.dispose();
      for (const mat of [mats.solid, mats.hot, mats.glow, mats.foil]) {
        mat.dispose();
      }
      renderer.dispose();
    },
  };
}
