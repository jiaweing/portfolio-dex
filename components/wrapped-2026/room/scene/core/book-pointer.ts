import { Matrix4, type Object3D, Vector2, Vector3 } from "three";
import { clampSpot } from "@/lib/guestbook-layout";
import type { BookLayout, PageSpot } from "../../book-pages";
import { guestFeed } from "../../guest-feed";
import { BOOK } from "../builders/guest-book";
import type { GuestBook } from "../screens/guest";
import { inkArea, sigArea, toPad } from "../screens/guest-sig";
import { pageLeft } from "./book-pose";
import type { Core } from "./context";
import { pageToCamera } from "./projection";

/* The pointer on the open guestbook. A tap on a page turns it and a swipe
   drags it over. With the pen in hand, a tap on any page picks the spot to
   sign on, and then a stroke there is ink. Your own signature can be picked
   up and put down somewhere else on its page. A spot is a fraction of the
   page, clamped the way the guestbook page clamps it, so a signature lands
   in the same place in both books. Everything the book knows is read
   through `book`, so this keeps no copy of it. */

export interface BookState {
  spread: () => number;
  layout: () => BookLayout;
  turning: () => boolean;
  /** The pen is out to pick a spot, or signing at the one picked */
  mode: () => "off" | "place" | "sign";
  narrow: () => boolean;
  /** On a narrow screen, which page of the spread is in view */
  side: () => 0 | 1;
  isOpen: () => boolean;
  flip: (by: 1 | -1) => void;
  /** A spot picked to sign on */
  place: (spot: PageSpot) => void;
  /** Your own signature put down at another spot on its page */
  move: (id: string, spot: PageSpot) => void;
  /** Something on a page changed under the pointer: draw it again */
  redraw: (page: number) => void;
  /** The ink on the spot changed: draw it, and say so */
  inked: () => void;
}

/** How far a press may wander and still be a tap */
const TAP = 10;

export function createBookPointer(
  c: Core,
  node: Object3D,
  pages: GuestBook,
  book: BookState
) {
  const { canvas, camera, dir, wake } = c;
  const { pen, held } = pages;

  const ndc = new Vector2();
  const from = new Vector3();
  const along = new Vector3();
  const local = new Matrix4();

  /** Where a point on the screen falls on the open pages. `on` keeps it to
      one page, for a signature that is being carried. */
  const onBook = (clientX: number, clientY: number, on?: number) => {
    const box = canvas.getBoundingClientRect();
    pageToCamera(ndc, box, clientX, clientY);
    from.set(ndc.x, ndc.y, -1).unproject(camera);
    along.copy(dir).negate();
    node.updateWorldMatrix(true, false);
    local.copy(node.matrixWorld).invert();
    from.applyMatrix4(local);
    along.transformDirection(local);
    const t = (BOOK.top - from.y) / along.y;
    const x = from.x + along.x * t;
    const z = from.z + along.z * t;
    const inside = Math.abs(x) <= BOOK.w / 2 && Math.abs(z) <= BOOK.d / 2;
    const page = on ?? book.spread() * 2 + (x < 0 ? 0 : 1);
    const u = (x - pageLeft(page)) / BOOK.pageW;
    const v = (z + BOOK.pageH / 2) / BOOK.pageH;
    return { inside, x, page, u, v };
  };

  /** A page that can be signed on and is in view: not the title, and on a
      narrow screen the one page showing */
  const signable = (page: number) =>
    page > 0 &&
    !book.turning() &&
    (!book.narrow() || page === book.spread() * 2 + book.side());

  /** Over the spot being signed, or near enough to it to be meant for it */
  const onInk = (page: number, u: number, v: number) => {
    const spot = pen.spot;
    if (!spot || spot.page !== page || book.turning()) {
      return false;
    }
    const b = inkArea(spot);
    return (
      u > b.x - 0.04 &&
      u < b.x + b.w + 0.04 &&
      v > b.y - 0.03 &&
      v < b.y + b.h + 0.03
    );
  };

  /** Your own signature under the pointer, if there is one */
  const mineAt = (page: number, u: number, v: number) => {
    if (book.turning()) {
      return null;
    }
    const here = book
      .layout()
      .placed.filter((p) => p.page === page && guestFeed.mine.has(p.entry.id));
    // The last drawn is on top
    for (const p of here.reverse()) {
      const a = sigArea(p, true);
      if (u > a.x && u < a.x + a.w && v > a.y && v < a.y + a.h) {
        return p;
      }
    }
    return null;
  };

  const padPoint = (e: PointerEvent, since: number) => {
    const spot = pen.spot as PageSpot;
    const at = onBook(e.clientX, e.clientY, spot.page);
    const pad = toPad(spot, at.u, at.v);
    const pressed = e.pointerType === "pen" && e.pressure > 0;
    return {
      x: pad.x,
      y: pad.y,
      p: pressed ? e.pressure : -1,
      t: Math.max(0, e.timeStamp - since),
    };
  };

  /** Shows where the spot would go, under a mouse choosing one */
  const setHover = (next: PageSpot | null) => {
    const was = pen.hover;
    if (was?.page === next?.page && was?.x === next?.x && was?.y === next?.y) {
      return;
    }
    pen.hover = next;
    if (was) {
      book.redraw(was.page);
    }
    if (next && next.page !== was?.page) {
      book.redraw(next.page);
    }
    wake();
  };

  let strokeNo = 0;
  let hold: {
    id: number;
    x: number;
    y: number;
    how: "ink" | "turn" | "place" | "carry" | "none";
    page: number;
    right: boolean;
    /** For a signature being carried: how far off its middle it was held */
    dx: number;
    dy: number;
  } | null = null;

  /** Picks up your own signature, if the press is on one */
  const pickUp = (
    h: NonNullable<typeof hold>,
    at: { page: number; u: number; v: number }
  ) => {
    const mine = mineAt(at.page, at.u, at.v);
    if (!mine) {
      return;
    }
    h.how = "carry";
    h.dx = at.u - mine.x;
    h.dy = at.v - mine.y;
    held.carry = { id: mine.entry.id, page: mine.page, x: mine.x, y: mine.y };
    canvas.style.cursor = "grabbing";
    book.redraw(mine.page);
  };

  /** What a press does with the pen out */
  const penAt = (
    mode: "place" | "sign",
    at: { page: number; u: number; v: number }
  ) => {
    if (mode === "place") {
      return "place";
    }
    return onInk(at.page, at.u, at.v) ? "ink" : "none";
  };

  const startStroke = (e: PointerEvent) => {
    strokeNo += 1;
    pen.live = {
      id: `room-${strokeNo}`,
      color: pen.color,
      width: "medium",
      at: e.timeStamp,
      points: [padPoint(e, e.timeStamp)],
    };
    book.inked();
  };

  const down = (e: PointerEvent) => {
    if (!book.isOpen()) {
      return false;
    }
    const at = onBook(e.clientX, e.clientY);
    if (!at.inside) {
      return false;
    }
    if (hold || (e.pointerType === "mouse" && e.button !== 0)) {
      // A second finger, or the wrong button: the book keeps it from the room
      return true;
    }
    canvas.setPointerCapture(e.pointerId);
    const mode = book.mode();
    hold = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      how: "turn",
      page: at.page,
      right: book.narrow() ? at.u > 0.5 : at.x > 0,
      dx: 0,
      dy: 0,
    };
    if (mode === "off") {
      pickUp(hold, at);
    } else {
      hold.how = penAt(mode, at);
    }
    if (hold.how === "ink") {
      startStroke(e);
    }
    wake();
    return true;
  };

  const addInk = (e: PointerEvent, live: NonNullable<typeof pen.live>) => {
    const more =
      typeof e.getCoalescedEvents === "function" ? e.getCoalescedEvents() : [];
    for (const sample of more.length > 0 ? more : [e]) {
      const point = padPoint(sample, live.at);
      const last = live.points.at(-1);
      point.t = Math.max(last?.t ?? 0, point.t);
      live.points.push(point);
    }
  };

  const move = (e: PointerEvent) => {
    if (!hold || hold.id !== e.pointerId) {
      return false;
    }
    if (hold.how === "ink" && pen.live) {
      addInk(e, pen.live);
      book.inked();
      wake();
    } else if (hold.how === "carry" && held.carry) {
      const at = onBook(e.clientX, e.clientY, held.carry.page);
      held.carry = {
        ...held.carry,
        ...clampSpot(at.u - hold.dx, at.v - hold.dy),
      };
      book.redraw(held.carry.page);
      wake();
    }
    return true;
  };

  /** Puts a carried signature down where the pointer let go of it */
  const putDown = (
    e: PointerEvent,
    cancelled: boolean,
    by: { dx: number; dy: number }
  ) => {
    const carry = held.carry;
    held.carry = null;
    if (!carry) {
      return;
    }
    const was = book.layout().placed.find((p) => p.entry.id === carry.id);
    if (!(cancelled || !was)) {
      // Read from the release itself: the last move may not be drawn yet
      const at = onBook(e.clientX, e.clientY, carry.page);
      const spot = clampSpot(at.u - by.dx, at.v - by.dy);
      if (spot.x !== was.x || spot.y !== was.y) {
        book.move(carry.id, { page: carry.page, ...spot });
      }
    }
    book.redraw(carry.page);
  };

  /** A tap on a page picks a spot there, with the pen out, or turns it */
  const tapped = (e: PointerEvent, was: NonNullable<typeof hold>) => {
    if (was.how === "place" && signable(was.page)) {
      const at = onBook(e.clientX, e.clientY, was.page);
      setHover(null);
      book.place({ page: was.page, ...clampSpot(at.u, at.v) });
    } else if (was.how === "turn" || was.page !== 0) {
      book.flip(was.right ? 1 : -1);
    }
  };

  /** A press on a page let go: a swipe turns it, and a tap picks a spot or
      turns it */
  const letGo = (e: PointerEvent, was: NonNullable<typeof hold>) => {
    const dx = e.clientX - was.x;
    const dy = e.clientY - was.y;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      // A swipe drags the page the way it goes
      book.flip(dx < 0 ? 1 : -1);
      return;
    }
    if (Math.hypot(dx, dy) < TAP) {
      tapped(e, was);
    }
  };

  const up = (e: PointerEvent) => {
    if (!hold || hold.id !== e.pointerId) {
      return false;
    }
    const was = hold;
    const cancelled = e.type === "pointercancel";
    if (was.how === "carry") {
      putDown(e, cancelled, was);
      canvas.style.cursor = "grab";
    }
    hold = null;
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    if (was.how === "ink" && pen.live) {
      pen.strokes = [...pen.strokes, pen.live];
      pen.live = null;
      book.inked();
    } else if ((was.how === "turn" || was.how === "place") && !cancelled) {
      letGo(e, was);
    }
    wake();
    return true;
  };

  const cursorAt = (
    mode: "off" | "place" | "sign",
    at: { page: number; u: number; v: number }
  ) => {
    if (mode === "sign") {
      return onInk(at.page, at.u, at.v) ? "crosshair" : "default";
    }
    return mode === "off" && mineAt(at.page, at.u, at.v) ? "grab" : "pointer";
  };

  const hover = (x: number, y: number) => {
    if (!book.isOpen()) {
      setHover(null);
      return false;
    }
    const at = onBook(x, y);
    if (!at.inside) {
      setHover(null);
      return false;
    }
    const mode = book.mode();
    if (mode === "place" && signable(at.page)) {
      setHover({ page: at.page, ...clampSpot(at.u, at.v) });
      canvas.style.cursor = "crosshair";
      return true;
    }
    setHover(null);
    canvas.style.cursor = cursorAt(mode, at);
    return true;
  };

  /** The pointer went off the room: the spot it was showing goes */
  const leave = () => setHover(null);

  return { down, move, up, hover, leave };
}
