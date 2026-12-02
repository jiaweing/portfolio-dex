import { Matrix4, Object3D, Quaternion, Vector3 } from "three";
import { clamp, easeOutCubic } from "@/lib/math";
import { type Actor, ROOM } from "../builders/base";
import { moveAlong } from "../holding";
import { FOIL_SPEED } from "../kit";
import { easeBack } from "../motion";
import type { Core } from "./context";

/** How far to close a gap this frame, for a rate of closing: all of it when
    motion is turned off */
export type Ease = (rate: number) => number;

/** The gap between frames of the miniature at rest on the page */
const MINI_MS = 30;
/** Frames averaged before deciding the device is struggling */
const ADAPT_FRAMES = 90;
/** Slower than this on average (under about 22 frames a second), and the
    room draws at a lower pixel ratio, never below 1 */
const SLOW_FRAME_MS = 45;

/** The loop: everything that moves each frame, and the frame itself */
export function createLoop(
  c: Core
): Pick<Core, "moveWalls" | "shown" | "step" | "wake" | "resize"> {
  const {
    canvas,
    label,
    still,
    mini,
    renderer,
    scene,
    room,
    mats,
    screens,
    figs,
    popping,
    sparks,
    sparkFrom,
    sparkWays,
    paint,
    byId,
    hemi,
    sun,
    strip,
    desk,
    windowLight,
    applyLight,
    confetti,
    bits,
    camera,
    view,
    goal,
    placeCamera,
    right,
    up,
    measure,
    frame,
    snap,
    st,
  } = c;

  /* ---------- The loop ---------- */

  const north = room.walls.find((w) => w.id === "n");

  let last = 0;
  let slowSum = 0;
  let slowCount = 0;
  let dirty = true;
  let snowAt = 0;
  const projected = new Vector3();
  const matrix = new Matrix4();
  const quat = new Quaternion();
  const scl = new Vector3(1, 1, 1);
  const pos = new Vector3();
  const tilt = new Object3D();

  const moveActor = (actor: Actor, ease: Ease) => {
    const want = actor.id === st.hovered || actor.id === st.selected ? 1 : 0;
    actor.hover += (want - actor.hover) * ease(12);
    actor.root.position.y = actor.baseY + actor.hover * actor.lift + actor.bump;
    const hot = actor.id === st.hovered ? mats.hot : mats.solid;
    for (const mesh of paint.get(actor.id) ?? []) {
      mesh.material = hot;
    }
    moveAlong(actor, st.time, still);
  };

  const moveConfetti = () => {
    if (st.partyAt < 0) {
      return;
    }
    const t = st.time - st.partyAt;
    confetti.visible = t < 7;
    if (t >= 7) {
      st.partyAt = -1;
    }
    bits.forEach((b, i) => {
      const y = b.y - t * b.fall;
      tilt.rotation.set(t * b.spin, t * b.spin * 0.7 + i, b.sway);
      quat.copy(tilt.quaternion);
      pos.set(b.x + Math.sin(t * 1.3 + b.sway) * 0.18, y, b.z);
      scl.setScalar(y < 0.02 ? 0.001 : 1);
      confetti.setMatrixAt(i, matrix.compose(pos, quat, scl));
    });
    confetti.instanceMatrix.needsUpdate = true;
  };

  /** A found figure swells a little, then is gone */
  const movePops = () => {
    for (const [id, at] of popping) {
      const f = figs.figures.find((x) => x.id === id);
      const p = clamp((st.time - at) / 0.42, 0, 1);
      if (f && p < 1) {
        const s = p < 0.3 ? 1 + 0.45 * (p / 0.3) : 1.45 * (1 - (p - 0.3) / 0.7);
        f.node.scale.setScalar(Math.max(0.001, s));
        continue;
      }
      popping.delete(id);
      if (f) {
        f.node.visible = false;
        f.node.scale.setScalar(1);
      }
    }
  };

  const moveSparks = () => {
    if (st.sparkAt < 0) {
      return;
    }
    const p = clamp((st.time - st.sparkAt) / 0.75, 0, 1);
    sparks.visible = p < 1;
    if (p >= 1) {
      st.sparkAt = -1;
    }
    const reach = 0.2 * easeOutCubic(p);
    sparkWays.forEach((way, i) => {
      pos.copy(sparkFrom).addScaledVector(way, reach);
      pos.y -= 0.12 * p * p;
      tilt.rotation.set(st.time * 6 + i, st.time * 4, 0);
      quat.copy(tilt.quaternion);
      scl.setScalar(Math.max(0.0005, 0.014 * (1 - p)));
      sparks.setMatrixAt(i, matrix.compose(pos, quat, scl));
    });
    sparks.instanceMatrix.needsUpdate = true;
    scl.setScalar(1);
  };

  const moveFigures = () => {
    c.placeOutdoors?.();
    movePops();
    moveSparks();
    if (st.goldAt >= 0) {
      const p = clamp((st.time - st.goldAt) / 0.7, 0, 1);
      figs.gold.scale.setScalar(Math.max(0.001, easeBack(p)));
      if (p >= 1) {
        st.goldAt = -1;
      }
    }
  };

  /** A wall drops once the camera comes round behind it, and the sun follows
      the camera, so the room is always lit from the open side */
  const moveWalls = (ease: Ease) => {
    const sx = Math.sin(view.az);
    const cz = Math.cos(view.az);
    for (const wall of room.walls) {
      const behind = wall.nx * sx + wall.nz * cz;
      wall.stand = behind < (wall.stand ? 0.22 : 0.08);
      wall.up += ((wall.stand ? 1 : 0) - wall.up) * ease(9);
      wall.node.visible = wall.up > 0.015;
      wall.node.scale.y = Math.max(0.001, wall.up);
    }
    const lit = view.az - 0.12;
    sun.position.set(
      ROOM.w / 2 + Math.sin(lit) * 6.5,
      9,
      ROOM.d / 2 + Math.cos(lit) * 6.5
    );
  };
  const wallOf = new Map(room.walls.map((wall) => [wall.id, wall]));
  /** False while the wall a thing hangs on is out of the way */
  const shown = (actor: Actor) =>
    !actor.wall || (wallOf.get(actor.wall)?.up ?? 1) > 0.6;

  const moveLabel = () => {
    const actor = st.hovered ? byId.get(st.hovered) : undefined;
    if (!(actor && label)) {
      return;
    }
    projected.copy(actor.anchor).project(camera);
    const x = (projected.x * 0.5 + 0.5) * st.width;
    const y = (-projected.y * 0.5 + 0.5) * st.height;
    label.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  };

  // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: the frame, moved here as it was
  const step = (dt: number) => {
    st.time += dt;
    const ease: Ease = (rate) => (still ? 1 : 1 - Math.exp(-dt * rate));

    // A live event may take the light and the camera for a while
    const fx = st.live?.update(st.time) ?? null;
    st.liveOn = fx !== null;
    // And so may a secret, more gently
    const mood = room.secrets.mood;
    const night = fx?.night ?? mood.night ?? (st.dark ? 1 : 0);
    st.night += (night - st.night) * ease(3);
    applyLight(st.time);
    const light = (fx?.light ?? 1) * mood.light;
    hemi.intensity *= light;
    sun.intensity *= light;
    // The window light goes with the window wall when it drops out of the way
    windowLight.dim(light * (north?.up ?? 1));
    const glow = (fx?.glow ?? 0) + mood.glow;
    strip.intensity += glow;
    desk.intensity += glow * 0.7;

    // The miniature goes exactly where it is put, and a live event can cut
    // straight to a new shot
    const k = mini || fx?.cut ? 1 : ease(fx ? fx.pace : 5.5);
    view.az += (goal.az - view.az) * k;
    view.el += (goal.el - view.el) * k;
    view.size += (goal.size - view.size) * k;
    view.target.lerp(goal.target, k);
    placeCamera();
    if (fx?.shake) {
      // A blast shakes the picture, not the room
      const by = fx.shake * view.size;
      camera.position
        .addScaledVector(right, Math.sin(st.time * 97) * by)
        .addScaledVector(up, Math.sin(st.time * 131 + 1.3) * by);
      camera.updateMatrixWorld();
    }
    moveWalls(fx?.cut ? () => 1 : ease);

    const map = mats.foil.map;
    if (map && !still) {
      map.offset.x = st.time * FOIL_SPEED + mood.rush;
    }

    for (const actor of room.actors) {
      moveActor(actor, ease);
    }
    st.live?.late();
    st.live?.idle(st.time);
    room.idle(st.time, still ? 0 : dt);
    if (st.time - snowAt > 0.045) {
      snowAt = st.time;
      screens.snow(st.time, st.sky);
    }
    moveFigures();
    moveConfetti();
    c.claimHandles();
    // After the camera is placed: the book in hand is held up to it
    c.book?.step(still ? 0 : dt, ease);
    moveLabel();

    renderer.render(scene, camera);
  };

  /** A device that keeps missing frames draws fewer pixels instead */
  const adapt = (ms: number) => {
    // One long hitch (a model loading) is not a slow device
    slowSum += Math.min(ms, 250);
    slowCount += 1;
    if (slowCount < ADAPT_FRAMES) {
      return;
    }
    const average = slowSum / slowCount;
    slowSum = 0;
    slowCount = 0;
    const ratio = renderer.getPixelRatio();
    if (average > SLOW_FRAME_MS && ratio > 1) {
      renderer.setPixelRatio(Math.max(1, ratio - 0.25));
    }
  };

  const loop = (now: number) => {
    st.raf = 0;
    if (st.dead || st.asleep) {
      return;
    }
    // The miniature resting on the page moves slowly: about 30 frames a
    // second look the same and cost half as much
    if (mini && !still && st.pose.t === 0 && last && now - last < MINI_MS) {
      st.raf = requestAnimationFrame(loop);
      return;
    }
    if (last && !still) {
      adapt(now - last);
    }
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (still) {
      if (dirty) {
        dirty = false;
        snap();
        step(0);
      }
      return;
    }
    step(dt);
    if (!document.hidden) {
      st.raf = requestAnimationFrame(loop);
    }
  };
  const wake = () => {
    dirty = true;
    if (!(st.raf || st.dead)) {
      last = 0;
      st.raf = requestAnimationFrame(loop);
    }
  };

  /* ---------- Size ---------- */

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    st.width = Math.max(1, box.width);
    st.height = Math.max(1, box.height);
    renderer.setSize(st.width, st.height, false);
    measure();
    frame();
    wake();
  };

  return { moveWalls, shown, step, wake, resize };
}
