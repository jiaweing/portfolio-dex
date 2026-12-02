import { Matrix4, type Object3D, Vector2, Vector3 } from "three";
import { type BookLayout, LINES, pageOf } from "../../book-pages";
import { BOOK } from "../builders/guest-book";
import { type GuestBook, lineBox, toPad } from "../screens/guest";
import { pageLeft } from "./book-pose";
import type { Core } from "./context";
import { pageToCamera } from "./projection";

/* The pointer on the open guestbook: a tap on a page turns it, a swipe
   drags it over, and with the pen in hand a stroke on the free line is
   ink. Everything the book knows is read through `book`, so this keeps no
   copy of it. */

export interface BookState {
  spread: () => number;
  layout: () => BookLayout;
  turning: () => boolean;
  signing: () => boolean;
  narrow: () => boolean;
  isOpen: () => boolean;
  flip: (by: 1 | -1) => void;
  sign: (on: boolean) => void;
  /** The free line has new ink on it: draw it, and say so */
  inked: () => void;
}

export function createBookPointer(
  c: Core,
  node: Object3D,
  pen: GuestBook["pen"],
  book: BookState
) {
  const { canvas, camera, dir, wake } = c;

  const ndc = new Vector2();
  const from = new Vector3();
  const along = new Vector3();
  const local = new Matrix4();

  /** Where a point on the screen falls on the open pages */
  const onBook = (clientX: number, clientY: number) => {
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
    const page = book.spread() * 2 + (x < 0 ? 0 : 1);
    const u = (x - pageLeft(page)) / BOOK.pageW;
    const v = (z + BOOK.pageH / 2) / BOOK.pageH;
    // On the free line, or near enough to it to be meant for it
    const { free } = book.layout();
    let line = false;
    if (free >= 0 && pageOf(free) === page && !book.turning()) {
      const b = lineBox(page, free % LINES);
      line =
        u > b.x - 0.04 &&
        u < b.x + b.w + 0.04 &&
        v > b.y - 0.01 &&
        v < b.y + b.full;
    }
    return { inside, x, page, u, v, line };
  };

  const padPoint = (e: PointerEvent, since: number) => {
    const at = onBook(e.clientX, e.clientY);
    const pad = toPad(at.page, book.layout().free % LINES, at.u, at.v);
    const pressed = e.pointerType === "pen" && e.pressure > 0;
    return {
      x: pad.x,
      y: pad.y,
      p: pressed ? e.pressure : -1,
      t: Math.max(0, e.timeStamp - since),
    };
  };

  let strokeNo = 0;
  let hold: {
    id: number;
    x: number;
    y: number;
    how: "ink" | "turn" | "none";
    line: boolean;
    right: boolean;
  } | null = null;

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
    const signing = book.signing();
    hold = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      how: signing ? "none" : "turn",
      line: at.line,
      right: book.narrow() ? at.u > 0.5 : at.x > 0,
    };
    if (signing && at.line) {
      hold.how = "ink";
      strokeNo += 1;
      pen.live = {
        id: `room-${strokeNo}`,
        color: pen.color,
        width: "medium",
        at: e.timeStamp,
        points: [padPoint(e, e.timeStamp)],
      };
      book.inked();
    }
    wake();
    return true;
  };

  const move = (e: PointerEvent) => {
    if (!hold || hold.id !== e.pointerId) {
      return false;
    }
    const live = pen.live;
    if (hold.how === "ink" && live) {
      const more =
        typeof e.getCoalescedEvents === "function"
          ? e.getCoalescedEvents()
          : [];
      for (const sample of more.length > 0 ? more : [e]) {
        const point = padPoint(sample, live.at);
        const last = live.points.at(-1);
        point.t = Math.max(last?.t ?? 0, point.t);
        live.points.push(point);
      }
      book.inked();
      wake();
    }
    return true;
  };

  const up = (e: PointerEvent) => {
    if (!hold || hold.id !== e.pointerId) {
      return false;
    }
    const was = hold;
    hold = null;
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    if (was.how === "ink" && pen.live) {
      pen.strokes = [...pen.strokes, pen.live];
      pen.live = null;
      book.inked();
    } else if (was.how === "turn" && e.type !== "pointercancel") {
      const dx = e.clientX - was.x;
      const dy = e.clientY - was.y;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
        // A swipe drags the page the way it goes
        book.flip(dx < 0 ? 1 : -1);
      } else if (Math.hypot(dx, dy) < 10) {
        if (was.line) {
          book.sign(true);
        } else {
          book.flip(was.right ? 1 : -1);
        }
      }
    }
    wake();
    return true;
  };

  const hover = (x: number, y: number) => {
    if (!book.isOpen()) {
      return false;
    }
    const at = onBook(x, y);
    if (!at.inside) {
      return false;
    }
    canvas.style.cursor = book.signing() && at.line ? "crosshair" : "pointer";
    return true;
  };

  return { down, move, up, hover };
}
