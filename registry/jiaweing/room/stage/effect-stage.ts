import { OrthographicCamera, Scene, Vector3, WebGLRenderer } from "three";
import { disposeTree } from "./dispose";

/* A stage for one of the room's effects, laid over a box on the page: a
   see-through picture looked at straight on, measured in the room's own
   metres, with the middle of the box's bottom edge at nought. It only
   draws while the effect has something moving. With `still` set, for
   people who turn motion off, it draws one frame and rests. */

/** What an effect is told about the box it plays over */
export interface EffectView {
  /** The size of the box, in metres */
  w: number;
  h: number;
  /** The camera's right, up and toward-it */
  right: Vector3;
  up: Vector3;
  dir: Vector3;
}

export interface EffectKit {
  scene: Scene;
  camera: OrthographicCamera;
  /** Kept up to date as the box changes size */
  view: EffectView;
  still: boolean;
}

export interface Effect {
  /** Places everything for this moment. False once nothing is left to
      draw: the stage rests until it is woken again. */
  frame: (time: number) => boolean;
  /** The box changed size */
  resized?: () => void;
  dispose?: () => void;
}

export interface EffectOptions<E extends Effect> {
  canvas: HTMLCanvasElement;
  still: boolean;
  /** Pixels to a metre */
  unit: number;
  make: (kit: EffectKit) => E | Promise<E>;
}

export interface EffectStage<E extends Effect> {
  effect: E;
  /** The effect's own clock, in seconds: it stops while nothing is drawn */
  time: () => number;
  /** Something was set off: draw until the effect says it is done */
  wake: () => void;
  /** Off while it is scrolled out of sight: nothing is drawn */
  setAwake: (on: boolean) => void;
  dispose: () => void;
}

export async function createEffectStage<E extends Effect>(
  o: EffectOptions<E>
): Promise<EffectStage<E>> {
  const { canvas, still } = o;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x00_00_00, 0);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  camera.position.set(0, 0, 100);
  const view: EffectView = {
    w: 1,
    h: 1,
    right: new Vector3(1, 0, 0),
    up: new Vector3(0, 1, 0),
    dir: new Vector3(0, 0, 1),
  };

  const measure = () => {
    const holder = canvas.parentElement ?? canvas;
    const width = Math.max(1, holder.clientWidth);
    const height = Math.max(1, holder.clientHeight);
    renderer.setSize(width, height, false);
    view.w = width / o.unit;
    view.h = height / o.unit;
    camera.left = -view.w / 2;
    camera.right = view.w / 2;
    camera.top = view.h;
    camera.bottom = 0;
    camera.updateProjectionMatrix();
  };
  measure();

  const effect = await o.make({ scene, camera, view, still });

  let awake = true;
  let dead = false;
  let raf = 0;
  let last = 0;
  let time = 0;

  const frame = (now: number) => {
    raf = 0;
    time += Math.min(0.05, (now - last) / 1000);
    last = now;
    const going = effect.frame(time);
    renderer.render(scene, camera);
    if (going && awake && !dead) {
      raf = requestAnimationFrame(frame);
    }
  };

  const wake = () => {
    if (dead || !awake || raf) {
      return;
    }
    if (still) {
      effect.frame(time);
      renderer.render(scene, camera);
      return;
    }
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const sized = new ResizeObserver(() => {
    measure();
    effect.resized?.();
    if (!raf) {
      effect.frame(time);
      renderer.render(scene, camera);
    }
  });
  sized.observe(canvas.parentElement ?? canvas);

  wake();

  return {
    effect,
    time: () => time,
    wake,
    setAwake(on) {
      awake = on;
      if (on) {
        wake();
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      sized.disconnect();
      effect.dispose?.();
      disposeTree(scene);
      renderer.dispose();
    },
  };
}
