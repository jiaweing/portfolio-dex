import { Raycaster, Vector2 } from "three";
import { clamp, DEG, nearestAngle } from "@/lib/math";
import { type Actor, HOME_EL, ROOM } from "../builders/base";
import { isOut, letGo, setOff } from "../holding";
import type { Core } from "./context";
import { pageToCamera } from "./projection";

/** The pointer: hover, press, drag to turn, pinch and scroll */
export function createPointer(
  c: Core
): Pick<
  Core,
  | "setHover"
  | "select"
  | "drop"
  | "pointers"
  | "onDown"
  | "onMove"
  | "onUp"
  | "onLeave"
  | "onWheel"
  | "onMenu"
  | "onShow"
> {
  const {
    o,
    canvas,
    room,
    byId,
    camera,
    view,
    goal,
    right,
    up,
    axes,
    frame,
    shown,
    wake,
    figureAt,
    pickFigure,
    st,
  } = c;

  /* ---------- Pointer ---------- */

  const ray = new Raycaster();
  ray.layers.set(1);
  const ndc = new Vector2();
  const under = (clientX: number, clientY: number) => {
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(pageToCamera(ndc, box, clientX, clientY), camera);
    const hits = room.actors.filter(shown).map((a) => a.hit);
    const hit = ray.intersectObjects(hits, false)[0];
    return (hit?.object.userData.actor as string | undefined) ?? null;
  };

  let overFigure = false;
  /** The mouse is over the open guestbook, which set the cursor itself */
  let overBook = false;
  const setHover = (id: string | null) => {
    if (id === st.hovered) {
      return;
    }
    st.hovered = id;
    canvas.style.cursor = id || overFigure ? "pointer" : "grab";
    o.onHover?.(id);
    wake();
  };

  /** Whatever was opened shuts again when it is put down for something
      else, or for nothing */
  const putDown = (was: string | null) => {
    const actor = was && was !== st.selected ? byId.get(was) : undefined;
    if (actor && letGo(actor, st.time) && actor.shut) {
      o.onCue?.(actor.shut);
    }
  };

  const drop = () => {
    const was = st.selected;
    st.selected = null;
    putDown(was);
  };

  const select = (id: string | null) => {
    const was = st.selected;
    st.selected = id && byId.has(id) ? id : null;
    const actor = st.selected ? byId.get(st.selected) : undefined;
    putDown(was);
    if (actor) {
      // Swing round to the side the thing shows its face from
      if (!was) {
        st.backAz = goal.az;
      }
      setOff(actor, st.time);
      goal.az = nearestAngle(actor.az, goal.az);
    } else {
      goal.az = st.backAz;
    }
    goal.el = HOME_EL;
    frame();
    wake();
  };

  const pointers = new Map<number, { x: number; y: number }>();
  let moved = 0;
  let pinch = 0;
  let downAt = 0;

  const limit = () => {
    // All the way round: the walls get out of the way
    goal.el = clamp(goal.el, 17 * DEG, 50 * DEG);
    goal.size = clamp(goal.size, 1.5, st.fit * 1.15);
    goal.target.x = clamp(goal.target.x, -0.5, ROOM.w + 0.5);
    goal.target.y = clamp(goal.target.y, -1.5, ROOM.h + 0.5);
    goal.target.z = clamp(goal.target.z, -0.5, ROOM.d + 0.5);
  };

  const pan = (dx: number, dy: number) => {
    axes(view.az, view.el);
    const perPx = view.size / st.height;
    goal.target
      .addScaledVector(right, -dx * perPx)
      .addScaledVector(up, dy * perPx);
  };

  /** The mouse resting over something: a find, a toy, or a figure */
  const hoverAt = (x: number, y: number) => {
    if (st.liveOn) {
      return;
    }
    // The open guestbook is in front of everything: nothing under it lights
    if (c.book.hover(x, y)) {
      overBook = true;
      setHover(null);
      return;
    }
    if (overBook) {
      overBook = false;
      canvas.style.cursor = st.hovered || overFigure ? "pointer" : "grab";
    }
    const over = Boolean(figureAt(x, y, 10));
    if (over !== overFigure) {
      overFigure = over;
      canvas.style.cursor = over || st.hovered ? "pointer" : "grab";
    }
    // A figure comes first, as it does for a press: the thing it hides
    // behind stays as it is, and does not light up once the figure is gone
    setHover(over ? null : under(x, y));
  };

  // Shaking the room: dragged hard one way and back again, five turns in
  // well under two seconds. One of the secrets is listening for it.
  let run = 0;
  let turns: number[] = [];
  const shaken = (dx: number) => {
    if (dx === 0 || Math.sign(dx) === Math.sign(run)) {
      run += dx;
      return;
    }
    if (Math.abs(run) > 36) {
      const now = performance.now();
      turns = [...turns.filter((t) => now - t < 1700), now];
      if (turns.length >= 5) {
        turns = [];
        room.secrets.shake();
      }
    }
    run = dx;
  };

  let finger = false;
  const onDown = (e: PointerEvent) => {
    // The room is not the visitor's to turn while an event has the camera
    if (st.liveOn) {
      return;
    }
    // The open guestbook takes what lands on it: a page to turn, or the pen
    if (c.book.down(e)) {
      return;
    }
    finger = e.pointerType !== "mouse";
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      moved = 0;
      downAt = performance.now();
    } else {
      moved = 99;
      const [a, b] = [...pointers.values()];
      pinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
    canvas.style.cursor = "grabbing";
  };

  const twoFingers = (dx: number, dy: number) => {
    const [a, b] = [...pointers.values()];
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinch > 0 && dist > 0) {
      goal.size *= pinch / dist;
    }
    pinch = dist;
    pan(dx / 2, dy / 2);
  };

  const onMove = (e: PointerEvent) => {
    if (c.book.move(e)) {
      return;
    }
    const prev = pointers.get(e.pointerId);
    if (!prev) {
      if (e.pointerType === "mouse") {
        hoverAt(e.clientX, e.clientY);
      }
      return;
    }
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    prev.x = e.clientX;
    prev.y = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    if (pointers.size >= 2) {
      twoFingers(dx, dy);
    } else if (e.shiftKey || e.buttons === 2) {
      pan(dx, dy);
    } else if (moved > 6) {
      goal.az -= dx * 0.006;
      goal.el += dy * 0.004;
      shaken(dx);
    }
    limit();
    wake();
  };

  /** A press on a thing: it switches, the room's secrets hear of it, and
      it is picked up or set off */
  const press = (actor: Actor) => {
    actor.tap?.();
    room.secrets.press(actor.id);
    if (actor.id === st.selected && isOut(actor)) {
      // Open, and the thing in hand: this press shuts it and puts it back
      select(null);
      o.onPutBack?.();
      return;
    }
    if (actor.collect) {
      select(actor.id);
    } else {
      setOff(actor, st.time);
      wake();
    }
    o.onPick?.(actor.id, actor.collect, actor.cue?.());
  };

  /** A press that did not turn into a drag */
  const tap = (x: number, y: number) => {
    if (st.liveOn) {
      return;
    }
    // The figures first: they are small, and often stand in front of things
    const fig = figureAt(x, y, finger ? 34 : 16);
    if (fig) {
      pickFigure(fig);
      return;
    }
    const id = under(x, y);
    const actor = id ? byId.get(id) : undefined;
    if (actor) {
      press(actor);
    } else if (c.book.isOpen()) {
      // A press on nothing, past the edge of the open book, puts it down
      select(null);
      o.onPutBack?.();
    }
  };

  const onUp = (e: PointerEvent) => {
    if (c.book.up(e)) {
      return;
    }
    const had = pointers.delete(e.pointerId);
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    canvas.style.cursor = st.hovered || overFigure ? "pointer" : "grab";
    if (!had || pointers.size > 0) {
      return;
    }
    if (moved < 8 && performance.now() - downAt < 600) {
      tap(e.clientX, e.clientY);
    }
  };

  const onLeave = () => {
    setHover(null);
    c.book.leave();
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    goal.size *= Math.exp(clamp(e.deltaY, -120, 120) * 0.0016);
    limit();
    wake();
  };

  const onMenu = (e: Event) => e.preventDefault();
  const onShow = () => wake();

  return {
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
  };
}
