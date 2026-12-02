import type { InkColor, InkStroke } from "@/components/arc/signature-pad/ink";
import { clamp, easeInOutCubic } from "@/lib/math";
import {
  type BookLayout,
  type BookNow,
  LINES,
  layOut,
  pageOf,
} from "../../book-pages";
import { guestFeed } from "../../guest-feed";
import { BOOK } from "../builders/guest-book";
import { createBookPointer } from "./book-pointer";
import { aimAt, createBookPose, type Focus } from "./book-pose";
import type { Core } from "./context";
import type { Ease } from "./loop";

/* The guestbook in hand. Pressed, it comes up off its lectern and turns to
   face the visitor, big enough to read, with the room dimmed behind it. Its
   pages turn under the pointer, and the next free line can be signed right
   on the page. Put down, it goes back to the lectern, open where it was
   left. Where it is in the air is book-pose.ts, the pointer book-pointer.ts. */

/** Seconds the book takes to come up, and a page to go over */
const LIFT = 0.75;
const TURN = 0.62;
/** Narrower than this, and the book shows one page at a time */
const NARROW = 720;

export interface Book {
  /** Moves the book along: called every frame, after the camera is placed */
  step: (dt: number, ease: Ease) => void;
  /** Up off the lectern, far enough to take the pointer */
  isOpen: () => boolean;
  /** The pointer over the room: true if the book took it */
  down: (e: PointerEvent) => boolean;
  move: (e: PointerEvent) => boolean;
  up: (e: PointerEvent) => boolean;
  /** The mouse resting over the book: sets the cursor, and says so */
  hover: (x: number, y: number) => boolean;
  /** Turns on by a page (or a spread, where two show) */
  flip: (by: 1 | -1) => void;
  /** Hands the visitor the pen, or takes it back and wipes the line */
  sign: (on: boolean) => void;
  ink: (color: InkColor) => void;
  /** Takes back the last stroke */
  undo: () => void;
  /** The name under the line, as it is typed */
  name: (text: string) => void;
  strokes: () => InkStroke[];
  /** Pixels the interface takes at the bottom of the room */
  setClear: (bottom: number) => void;
}

export function createBook(c: Core): Pick<Core, "book"> {
  const { o, room, wake, st } = c;
  const rig = room.book;

  // No lectern, no book: the handle still answers, and does nothing
  if (!rig) {
    const nothing = () => false;
    return {
      book: {
        step: () => undefined,
        isOpen: nothing,
        down: nothing,
        move: nothing,
        up: nothing,
        hover: nothing,
        flip: () => undefined,
        sign: () => undefined,
        ink: () => undefined,
        undo: () => undefined,
        name: () => undefined,
        strokes: () => [],
        setClear: () => undefined,
      },
    };
  }
  const { node, pages } = rig;
  const { pen } = pages;

  /* ---------- What is in the book, and where it lies open ---------- */

  let layout: BookLayout = layOut(0, false);
  /** The spread lying open, and on a narrow screen which of its pages */
  let spread = 0;
  let side: 0 | 1 = 1;
  /** Still where the book opens by itself: the visitor has not turned it */
  let untouched = true;
  let drawn = -1;
  let told = "";
  let narrow = false;

  const lastSpread = () => layout.spreads - 1;

  /** Asks for the signatures on a spread that have not been fetched */
  const ask = (at: number) => {
    const from = Math.max(0, (at * 2 - 1) * LINES);
    const to = Math.min(layout.total, (at * 2 + 1) * LINES);
    for (let place = from; place < to; place++) {
      if (!guestFeed.entries.has(place)) {
        guestFeed.want?.(from);
        return;
      }
    }
  };

  const show = () => {
    pages.left.show(spread * 2);
    pages.right.show(spread * 2 + 1);
    ask(spread);
  };

  /** Draws the page the free line is on again, as the pen moves */
  const showFree = () => {
    const page = pageOf(layout.free);
    for (const sheet of [pages.left, pages.right]) {
      if (sheet.page === page) {
        sheet.show(page);
      }
    }
  };

  const tell = () => {
    const at = turn ? turn.to : spread;
    const now: BookNow = {
      page: narrow ? at * 2 + side + 1 : at * 2 + 1,
      span: narrow ? 1 : 2,
      pages: layout.pages,
      canPrev: at > 0 || (narrow && side === 1),
      canNext: at < lastSpread() || (narrow && side === 0),
      signing,
      strokes: pen.strokes.length + (pen.live ? 1 : 0),
      free: layout.free >= 0,
      mine: guestFeed.mine.size > 0,
    };
    const key = JSON.stringify(now);
    if (key !== told) {
      told = key;
      o.onBook?.(now);
    }
  };

  /** The feed has something new: lay the book out again */
  const sync = () => {
    drawn = guestFeed.version;
    layout = layOut(guestFeed.total ?? 0, guestFeed.mine.size > 0);
    if (untouched && !turn) {
      spread = Math.floor(layout.home / 2);
      side = (layout.home % 2) as 0 | 1;
    }
    spread = Math.min(spread, lastSpread());
    if (signing && layout.free < 0) {
      stopSigning();
    }
    if (!turn) {
      show();
    }
    tell();
  };

  /* ---------- Turning pages ---------- */

  let turn: { to: number; way: 1 | -1; p: number } | null = null;
  let queued = 0;

  const turnTo = (to: number) => {
    const goal = clamp(to, 0, lastSpread());
    if (goal === spread || turn) {
      return;
    }
    const way = goal > spread ? 1 : -1;
    ask(goal);
    if (c.still) {
      spread = goal;
      show();
      tell();
      wake();
      return;
    }
    // The leaf carries the page that is leaving on one face and the page
    // that is coming on the other; the page under it is already the new one
    const { front, back } = pages.leaf();
    if (way > 0) {
      front.show(spread * 2 + 1);
      back.show(goal * 2);
      pages.right.show(goal * 2 + 1);
    } else {
      back.show(spread * 2);
      front.show(goal * 2 + 1);
      pages.left.show(goal * 2);
    }
    rig.dress(front.tex, back.tex);
    rig.bend(way > 0 ? 0 : Math.PI, way > 0 ? 0 : Math.PI);
    turn = { to: goal, way, p: 0 };
    o.onCue?.("page");
    tell();
    wake();
  };

  const moveTurn = (dt: number) => {
    if (!turn) {
      return;
    }
    turn.p = Math.min(1, turn.p + dt / TURN);
    // The free edge leads and the fold follows, so the leaf curls over
    const spine = easeInOutCubic(turn.p) * Math.PI;
    const edge = easeInOutCubic(Math.min(1, turn.p * 1.28)) * Math.PI;
    if (turn.way > 0) {
      rig.bend(spine, edge);
    } else {
      rig.bend(Math.PI - spine, Math.PI - edge);
    }
    if (turn.p < 1) {
      return;
    }
    spread = turn.to;
    turn = null;
    rig.leaf.visible = false;
    show();
    tell();
    if (queued !== 0) {
      const by = Math.sign(queued) as 1 | -1;
      queued -= by;
      flip(by);
    }
  };

  const flip = (by: 1 | -1) => {
    if (turn) {
      // One more waits its turn; any more than that would only pile up
      queued = by;
      return;
    }
    untouched = false;
    if (!narrow) {
      turnTo(spread + by);
      return;
    }
    // One page in view: step across the spread before turning the leaf
    if (by > 0 && side === 0) {
      side = 1;
    } else if (by < 0 && side === 1) {
      side = 0;
    } else if (spread + by >= 0 && spread + by <= lastSpread()) {
      side = by > 0 ? 0 : 1;
      turnTo(spread + by);
    }
    tell();
    wake();
  };

  /* ---------- Signing ---------- */

  let signing = false;

  const stopSigning = () => {
    signing = false;
    pen.on = false;
    pen.strokes = [];
    pen.live = null;
    pen.name = "";
  };

  const sign = (on: boolean) => {
    if (on && layout.free < 0) {
      return;
    }
    if (on) {
      signing = true;
      pen.on = true;
      const page = pageOf(layout.free);
      side = (page % 2) as 0 | 1;
      turnTo(Math.floor(page / 2));
    } else {
      stopSigning();
    }
    if (!turn) {
      show();
    }
    tell();
    wake();
  };

  /* ---------- Where the book is ---------- */

  /** 0 on the lectern, 1 in the visitor's hands */
  let open = 0;
  let clear = 120;
  const focus: Focus = { x: 0, z: 0, w: BOOK.w, h: BOOK.d, cap: 0, tilt: 0 };
  const want: Focus = { ...focus };
  const { pose, rest, castShadows } = createBookPose(c, node);

  const step: Book["step"] = (dt, ease) => {
    if (guestFeed.version !== drawn) {
      sync();
    }
    const wide = st.width >= NARROW;
    if (narrow === wide) {
      narrow = !wide;
      tell();
    }
    const picked = st.selected === "guestbook";
    const was = open;
    open = c.still
      ? Number(picked)
      : clamp(open + ((picked ? 1 : -1) * dt) / LIFT);
    if (!picked && signing) {
      // Put down with the pen in hand: the line is wiped
      sign(false);
    }
    moveTurn(c.still ? 1 : dt);
    if (open <= 0) {
      if (was > 0) {
        rest();
        castShadows(true);
      }
      return;
    }
    aimAt(want, { signing, narrow, side, layout });
    // Straight to its place when it is first picked up, eased after that
    const k = was <= 0 ? 1 : ease(8);
    focus.x += (want.x - focus.x) * k;
    focus.z += (want.z - focus.z) * k;
    focus.w += (want.w - focus.w) * k;
    focus.h += (want.h - focus.h) * k;
    focus.cap += (want.cap - focus.cap) * k;
    focus.tilt += (want.tilt - focus.tilt) * k;
    pose(easeInOutCubic(open), focus, clear);
    if (was <= 0) {
      castShadows(false);
    }
  };

  /* ---------- The pointer ---------- */

  const isOpen = () => open > 0.6 && st.selected === "guestbook";
  const { down, move, up, hover } = createBookPointer(c, node, pen, {
    spread: () => spread,
    layout: () => layout,
    turning: () => turn !== null,
    signing: () => signing,
    narrow: () => narrow,
    isOpen,
    flip,
    sign,
    inked: () => {
      showFree();
      tell();
    },
  });

  rest();

  return {
    book: {
      step,
      isOpen,
      down,
      move,
      up,
      hover,
      flip,
      sign,
      ink: (color) => {
        pen.color = color;
      },
      undo: () => {
        if (pen.live || pen.strokes.length === 0) {
          return;
        }
        pen.strokes = pen.strokes.slice(0, -1);
        showFree();
        tell();
        wake();
      },
      name: (text) => {
        pen.name = text;
        if (signing) {
          showFree();
          wake();
        }
      },
      strokes: () => pen.strokes,
      setClear: (bottom) => {
        if (clear !== bottom) {
          clear = bottom;
          wake();
        }
      },
    },
  };
}
