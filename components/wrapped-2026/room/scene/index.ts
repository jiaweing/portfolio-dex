import {
  type Material,
  type Mesh,
  Scene,
  VSMShadowMap,
  WebGLRenderer,
} from "three";
import { DEG, nearestAngle } from "@/lib/math";
import { FIGURE_COUNT } from "../figure-ids";
import { buildRoom } from "./build";
import {
  type Actor,
  DOORWAY,
  HOME_AZ,
  HOME_EL,
  type Logos,
  WINDOW,
} from "./builders/base";
import { createBook } from "./core/book";
import { createCamera } from "./core/camera";
import { createChecking } from "./core/checking";
import { createConfetti } from "./core/confetti";
import type { Core } from "./core/context";
import { createFigures } from "./core/figures";
import { createFinding } from "./core/finding";
import { createLight } from "./core/light";
import { createLiveLoader } from "./core/live";
import { loadLogo } from "./core/logo";
import { createLoop } from "./core/loop";
import { createPointer } from "./core/pointer";
import { createState } from "./core/state";
import type { RoomHandle, RoomOptions } from "./core/types";
import { createMats } from "./kit";
import { buildOutside } from "./outside";
import { buildDoorway } from "./outside/doorway";
import { setAll } from "./power";
import { createScreens } from "./screens";

/* Runs the room: the camera you can drag all the way round, pinch and
   scroll, the walls that drop out of its way, the pointer that finds things,
   the day and night lighting, and the loop that keeps it all moving. With
   `still` set (for people who turn motion off) nothing moves on its own: the
   camera cuts, reactions jump to their end, and a frame is only drawn when
   something changed. */

export async function createRoom(o: RoomOptions): Promise<RoomHandle> {
  const { canvas, label, still } = o;
  const mini = Boolean(o.mini);

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    // The window marks its own pixels, so the estate outside shows only
    // through the glass (outside.ts)
    stencil: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x00_00_00, 0);
  renderer.shadowMap.enabled = true;
  // Blurred shadows: every one lands with a soft rim
  renderer.shadowMap.type = VSMShadowMap;

  const [ryu, claude, apple] = await Promise.all([
    loadLogo("/logos/ryu-ghost.png"),
    loadLogo("/logos/claude.svg"),
    loadLogo("/logos/apple.svg"),
  ]);
  const logos: Logos = { ryu, claude, apple };

  const mats = createMats();
  const screens = createScreens(o.data, o.fonts, o.name);
  // The decorations are only fetched when they are wanted
  const decorate = o.festive ? (await import("./festive")).decorate : undefined;
  const room = buildRoom(mats, screens, logos, decorate, o.secrets);
  const scene = new Scene();
  scene.add(room.root);

  const st = createState(o);
  const c = {
    o,
    canvas,
    label,
    still,
    mini,
    renderer,
    mats,
    screens,
    room,
    scene,
    st,
  } as Core;

  Object.assign(c, createFigures(c));
  const { figs, showFigures } = c;

  const byId = new Map<string, Actor>(room.actors.map((a) => [a.id, a]));
  const paint = new Map<string, Mesh[]>();
  for (const actor of room.actors) {
    const list: Mesh[] = [];
    actor.root.traverse((node) => {
      if ((node as Mesh).isMesh && (node as Mesh).material === mats.solid) {
        list.push(node as Mesh);
      }
    });
    paint.set(actor.id, list);
  }
  c.byId = byId;
  c.paint = paint;

  Object.assign(c, createLight(c));
  Object.assign(c, createConfetti(c));
  Object.assign(c, createCamera(c));
  const { view, goal, insets, frame, snap } = c;

  /* ---------- Outside the window ---------- */

  const outside = {
    festive: o.festive,
    lite: mini || window.matchMedia("(max-width: 760px)").matches,
    phase: () => st.sky,
    time: () => st.time,
  };
  buildOutside(room.glass, { ...outside, window: WINDOW });
  // And outside the doorway, in its holder turned to face into the room
  buildDoorway(room.doorway, {
    ...outside,
    doorway: { x: 0, y: DOORWAY.h / 2, w: DOORWAY.w, h: DOORWAY.h },
  });

  Object.assign(c, createLoop(c));
  const { moveWalls, step, wake, resize } = c;

  /* ---------- Size ---------- */

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  resize();
  snap();
  // Start with the near walls already out of the way
  moveWalls(() => 1);

  /* ---------- Checking, and finding figures ---------- */

  Object.assign(c, createFinding(c));
  Object.assign(c, createChecking(c));
  const { aim } = c;

  /* ---------- Live events ---------- */

  Object.assign(c, createLiveLoader(c));
  const { loadLive, showSouvenirs } = c;
  showSouvenirs(o.souvenirs ?? []);

  /* ---------- Secrets ---------- */

  // Nothing plays itself out in the miniature, or with motion turned off
  room.secrets.still = Boolean(still) || mini;
  room.secrets.tell = {
    found: (id) => o.onSecret?.(id),
    cue: (cue) => o.onCue?.(cue),
    look: (at, azDeg, size) => {
      // Not while a card is open: the camera is holding its find in view
      if (st.selected) {
        return;
      }
      goal.az = nearestAngle(azDeg * DEG, view.az);
      goal.el = HOME_EL;
      goal.size = Math.min(st.fit, size);
      goal.target.set(...at);
      wake();
    },
  };

  /* ---------- The guestbook ---------- */

  Object.assign(c, createBook(c));
  const { book } = c;

  /* ---------- Pointer ---------- */

  Object.assign(c, createPointer(c));
  const {
    setHover,
    select,
    drop,
    pointers,
    onDown,
    onMove,
    onUp,
    onLeave,
    onWheel,
    onMenu,
    onShow,
  } = c;

  // The miniature is one big button on the page: the page handles the press
  if (!mini) {
    canvas.style.cursor = "grab";
    canvas.style.touchAction = "none";
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("contextmenu", onMenu);
  }
  document.addEventListener("visibilitychange", onShow);
  // The switch on the wall tells the lights button over the room
  room.power.told = (on) => o.onLights?.(on);

  // Let the first frame settle before the room is shown
  if (still) {
    step(0);
  }
  wake();

  return {
    select,
    home() {
      drop();
      st.backAz = HOME_AZ;
      goal.az = nearestAngle(HOME_AZ, view.az);
      goal.el = HOME_EL;
      frame();
      wake();
    },
    setPose(next) {
      st.pose = next;
      frame();
      wake();
    },
    refit() {
      resize();
      step(0);
    },
    setAwake(awake) {
      st.asleep = !awake;
      if (awake) {
        wake();
      }
    },
    setDark(value) {
      st.dark = value;
      if (still) {
        st.night = value ? 1 : 0;
      }
      wake();
    },
    setLights(on) {
      // The button over the room turns every light on or off. Told back
      // the way the room already is (one light pressed on out of lights
      // out), it leaves the others as they are.
      if (on !== room.power.on) {
        setAll(room.power, on);
      }
      wake();
    },
    redraw() {
      // Nothing floats over the things that can be found: spotting them is
      // the game, and the only cue is the glow when the pointer is already
      // on one. So a new list of finds only needs a fresh frame.
      wake();
    },
    setFigures(ids, fresh = false) {
      const had = st.goldOut;
      st.figFound = new Set(ids);
      const all = st.figFound.size >= FIGURE_COUNT;
      st.goldOut = all;
      showFigures();
      if (all && !had && fresh) {
        // Out comes the gold one, and the camera goes to have a look
        st.goldAt = still ? -1 : st.time;
        if (!still) {
          figs.gold.scale.setScalar(0.001);
        }
        figs.gold.getWorldPosition(aim);
        drop();
        goal.az = nearestAngle(HOME_AZ + 0.5, view.az);
        goal.el = HOME_EL;
        goal.size = Math.min(st.fit, 1.6);
        goal.target.copy(aim).setY(aim.y + 0.12);
      }
      wake();
    },
    playLive(name, when) {
      if (mini || still) {
        return;
      }
      loadLive()
        .then((l) => {
          if (st.dead || l.active()) {
            return;
          }
          drop();
          setHover(null);
          pointers.clear();
          l.start(name, st.time, when);
          wake();
        })
        .catch(() => o.onLive?.("end", name));
    },
    stopLive() {
      st.live?.stop(st.time);
      wake();
    },
    setSouvenirs: showSouvenirs,
    setInsets(left, bottom) {
      if (insets.left === left && insets.bottom === bottom) {
        return;
      }
      insets.left = left;
      insets.bottom = bottom;
      frame();
      wake();
    },
    celebrate() {
      if (still) {
        return;
      }
      st.partyAt = st.time;
      wake();
    },
    book,
    dispose() {
      st.dead = true;
      cancelAnimationFrame(st.raf);
      sizes.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("contextmenu", onMenu);
      document.removeEventListener("visibilitychange", onShow);
      const seen = new Set<Material>();
      scene.traverse((node) => {
        const mesh = node as Mesh;
        mesh.geometry?.dispose();
        const list = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        for (const mat of list) {
          if (mat && !seen.has(mat)) {
            seen.add(mat);
            mat.dispose();
          }
        }
      });
      mats.hot.dispose();
      mats.steps.dispose();
      mats.foil.map?.dispose();
      screens.dispose();
      ryu?.dispose();
      claude?.dispose();
      renderer.dispose();
    },
  };
}
