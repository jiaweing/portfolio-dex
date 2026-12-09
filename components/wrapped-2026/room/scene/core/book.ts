import type { InkColor, InkStroke } from "@/components/arc/signature-pad/ink";
import { openSpot } from "@/lib/guestbook-layout";
import { clamp, easeInOutCubic } from "@/lib/math";
import {
  type BookLayout,
  type BookNow,
  layOut,
  type PageSpot,
} from "../../book-pages";
import { guestFeed, moveMine } from "../../guest-feed";
import { BOOK } from "../builders/guest-book";
import { createBookPointer } from "./book-pointer";
import { aimAt, createBookPose, type Focus } from "./book-pose";
import type { Core } from "./context";
import type { Ease } from "./loop";

/* The guestbook in hand. Pressed, it comes up off its lectern and turns to
   face the visitor, big enough to read, with the room dimmed behind it. Its
   pages turn under the pointer. With the pen in hand the visitor picks any
   spot on any page and signs right there on the page, and their own
   signature can be picked up and put down somewhere else, the same as on
   /guestbook. Put down, it goes back to the lectern, open where it was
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
  /** The pointer went off the room */
  leave: () => void;
  /** Turns on by a page (or a spread, where two show) */
  flip: (by: 1 | -1) => void;
  /** Hands the visitor the pen to pick a spot with, or takes it back and
      wipes what was signed */
  sign: (on: boolean) => void;
  /** Picks a clear spot to sign on, for anyone who would rather not */
  pickForMe: () => void;
  /** The spot being signed on */
  spot: () => PageSpot | null;
  ink: (color: InkColor) => void;
  /** Takes back the last stroke */
  undo: () => void;
  /** The name under the signature, as it is typed */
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
        leave: () => undefined,
        flip: () => undefined,
        sign: () => undefined,
        pickForMe: () => undefined,
        spot: () => null,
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

  let layout: BookLayout = layOut([]);
  /** The spread lying open, and on a narrow screen which of its pages */
  let spread = 0;
  let side: 0 | 1 = 1;
  /** Still where the book opens by itself: the visitor has not turned it */
  let untouched = true;
  let drawn = -1;
  let told = "";
  let narrow = false;

  const lastSpread = () => layout.spreads - 1;

  const show = () => {
    pages.left.show(spread * 2);
    pages.right.show(spread * 2 + 1);
  };

  /** Draws a page again wherever it is showing */
  const redraw = (page: number) => {
    for (const sheet of [pages.left, pages.right]) {
      if (sheet.page === page) {
        sheet.show(page);
      }
    }
  };

  /** Draws the page being signed on again, as the pen moves */
  const showPen = () => {
    if (pen.spot) {
      redraw(pen.spot.page);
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
      placing: pen.mode === "place",
      signing: pen.mode === "sign",
      strokes: pen.strokes.length + (pen.live ? 1 : 0),
      ready: guestFeed.entries !== null,
      mine: guestFeed.mine.size > 0,
      movable: layout.placed.some((p) => guestFeed.mine.has(p.entry.id)),
    };
    const key = JSON.stringify(now);
    if (key !== told) {
      told = key;
      o.onBook?.(now);
    }
  };

  /** Lies open at a page: the spread it is on, and that side of it */
  const openAt = (page: number) => {
    side = (page % 2) as 0 | 1;
    turnTo(Math.floor(page / 2));
  };

  /** The feed has something new: lay the book out again */
  const sync = () => {
    drawn = guestFeed.version;
    layout = layOut(guestFeed.placed);
    if (untouched && !turn) {
      spread = Math.floor(layout.home / 2);
      side = (layout.home % 2) as 0 | 1;
    }
    spread = Math.min(spread, lastSpread());
    if (pen.mode !== "off" && guestFeed.mine.size > 0) {
      // Signed already, here or somewhere else: the pen goes back
      putPenAway();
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

  const putPenAway = () => {
    pen.mode = "off";
    pen.spot = null;
    pen.hover = null;
    pen.strokes = [];
    pen.live = null;
    pen.name = "";
  };

  /** Hands the visitor the pen to pick a spot with, open at the page people
      last signed on, as the guestbook page does; or takes it back */
  const sign = (on: boolean) => {
    if (on && (guestFeed.entries === null || guestFeed.mine.size > 0)) {
      return;
    }
    if (on) {
      putPenAway();
      pen.mode = "place";
      untouched = false;
      openAt(layout.home);
    } else {
      putPenAway();
    }
    if (!turn) {
      show();
    }
    tell();
    wake();
  };

  /** A spot is picked: the pen comes down there, and it is brought up */
  const place = (spot: PageSpot) => {
    if (pen.mode === "off") {
      return;
    }
    const was = pen.spot;
    pen.mode = "sign";
    pen.spot = spot;
    pen.hover = null;
    pen.strokes = [];
    pen.live = null;
    untouched = false;
    if (Math.floor(spot.page / 2) !== spread) {
      openAt(spot.page);
    } else {
      side = (spot.page % 2) as 0 | 1;
    }
    if (!turn) {
      show();
    }
    if (was && was.page !== spot.page) {
      redraw(was.page);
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

  /** Eases the view toward what is worth looking at on the page now */
  const aim = (k: number) => {
    aimAt(want, {
      signing: pen.mode === "sign" ? pen.spot : null,
      narrow,
      side,
    });
    focus.x += (want.x - focus.x) * k;
    focus.z += (want.z - focus.z) * k;
    focus.w += (want.w - focus.w) * k;
    focus.h += (want.h - focus.h) * k;
    focus.cap += (want.cap - focus.cap) * k;
    focus.tilt += (want.tilt - focus.tilt) * k;
  };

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
    if (!picked && pen.mode !== "off") {
      // Put down with the pen in hand: what was signed is wiped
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
    // Straight to its place when it is first picked up, eased after that
    aim(was <= 0 ? 1 : ease(8));
    pose(easeInOutCubic(open), focus, clear);
    if (was <= 0) {
      castShadows(false);
    }
  };

  /* ---------- The pointer ---------- */

  const isOpen = () => open > 0.6 && st.selected === "guestbook";
  const { down, move, up, hover, leave } = createBookPointer(c, node, pages, {
    spread: () => spread,
    layout: () => layout,
    turning: () => turn !== null,
    mode: () => pen.mode,
    narrow: () => narrow,
    side: () => side,
    isOpen,
    flip,
    place,
    move: (id, spot) => {
      moveMine(id, spot, () => {
        if (!turn) {
          show();
        }
        wake();
      });
    },
    redraw,
    inked: () => {
      showPen();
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
      leave,
      flip,
      sign,
      pickForMe: () => {
        if (pen.mode !== "off") {
          place(openSpot(layout.placed));
        }
      },
      spot: () => (pen.mode === "sign" ? pen.spot : null),
      ink: (color) => {
        pen.color = color;
      },
      undo: () => {
        if (pen.live || pen.strokes.length === 0) {
          return;
        }
        pen.strokes = pen.strokes.slice(0, -1);
        showPen();
        tell();
        wake();
      },
      name: (text) => {
        pen.name = text;
        if (pen.mode === "sign") {
          showPen();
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
