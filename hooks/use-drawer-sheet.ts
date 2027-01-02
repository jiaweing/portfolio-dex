"use client";

import {
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/* How a bottom drawer moves on a phone. It opens at about half the screen,
   pulls up to nearly all of it, back down to half, and then closes. One whose
   content fits in half a screen keeps its own height and only closes. Vaul
   does the dragging; this tells it where to stop, which drawer is which, and
   when a finger scrolls the content instead. */

/** Under this width a bottom drawer is a sheet that changes height */
const PHONE = 768;
/** How far up the screen the card's place at half height reaches. The card
    ends a little under the top of the screen, so its top edge is then at
    half the screen. */
const HALF = 0.56;
/* The last one must be 1. Under it vaul takes every finger for a drag and
   the content could never scroll. */
const STOPS = [HALF, 1];
const ONE_STOP = [1];
/** A pull past this much of what shows closes the drawer, however slow */
const CLOSE_AT = 0.25;
/** A keyboard covers at least this much. Less is the browser's own bar. */
const KEYBOARD = 60;

const FIELD =
  "textarea, select, [contenteditable=true], [contenteditable=''], input:not([type=button], [type=checkbox], [type=color], [type=file], [type=radio], [type=range], [type=reset], [type=submit])";
const SCROLLS = /auto|scroll/;
/* Parts that do something of their own with a finger */
const OWN_TOUCH =
  "[data-vaul-no-drag], [role=slider], input[type=range], canvas";

const isField = (el: EventTarget | null): el is HTMLElement =>
  el instanceof HTMLElement && el.matches(FIELD);

/** How much shorter the card is at half height */
const hiddenAtHalf = () => window.innerHeight * (1 - HALF);

/** How far down vaul has put the card */
const shiftOf = (card: HTMLElement) =>
  new DOMMatrixReadOnly(card.style.transform).m42;

export interface DrawerSheet {
  /** More content than half a screen holds, so it has two heights */
  tall: boolean;
  full: boolean;
  setTall: (tall: boolean) => void;
  setFull: (full: boolean) => void;
  card: RefObject<HTMLElement | null>;
  /** Where the finger went down */
  pressed: RefObject<number>;
}

/** The drawer's open state and heights, and what vaul needs to know of them.
    `sheet` is null on a wide screen and for a drawer on another side. */
export function useDrawerSheet({
  open,
  defaultOpen,
  onOpenChange,
  direction = "bottom",
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  direction?: "top" | "bottom" | "left" | "right";
}) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen ?? false);
  const isOpen = open ?? ownOpen;
  // Latched while open, so turning the phone never swaps the kind mid-way
  const [latch, setLatch] = useState({ open: false, phone: false });
  if (latch.open !== isOpen) {
    setLatch({
      open: isOpen,
      phone: isOpen
        ? direction === "bottom" &&
          typeof window !== "undefined" &&
          window.innerWidth < PHONE
        : latch.phone,
    });
  }
  const [tall, setTall] = useState(true);
  const [full, setFull] = useState(false);
  const card = useRef<HTMLElement>(null);
  const pressed = useRef(0);
  // Vaul and a slow pull may both ask to close: the caller hears it once
  const closing = useRef(false);

  const change = (next: boolean) => {
    if (!next) {
      if (closing.current) {
        return;
      }
      closing.current = true;
      setTimeout(() => {
        closing.current = false;
      }, 600);
    }
    if (open === undefined) {
      setOwnOpen(next);
    }
    onOpenChange?.(next);
  };

  /** Vaul closes on a flick. A slow pull far enough down closes too. */
  const onRelease = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = card.current;
    if (!(el && latch.phone)) {
      return;
    }
    const lowest = tall ? hiddenAtHalf() : 0;
    const from = tall && !full ? lowest : 0;
    const past = from + event.clientY - pressed.current - lowest;
    if (past > (el.offsetHeight - lowest) * CLOSE_AT) {
      change(false);
    }
  };

  const sheet: DrawerSheet | null = latch.phone
    ? { tall, full, setTall, setFull, card, pressed }
    : null;
  const stops = sheet
    ? {
        activeSnapPoint: tall && !full ? HALF : 1,
        fadeFromIndex: 0,
        setActiveSnapPoint: (stop: number | string | null) => {
          if (tall) {
            setFull(stop === 1);
          }
        },
        snapPoints: tall ? STOPS : ONE_STOP,
        snapToSequentialPoint: true as const,
      }
    : undefined;

  return { change, isOpen, onRelease, sheet, stops };
}

/** Whether the card, at its own height, fills all that half a screen gives */
function fillsHalf(card: HTMLElement) {
  const marked = card.hasAttribute("data-tall");
  card.removeAttribute("data-tall");
  const most = Number.parseFloat(getComputedStyle(card).maxHeight);
  const fills = card.offsetHeight >= most - 1;
  if (marked) {
    card.setAttribute("data-tall", "");
  }
  return fills;
}

/** What scrolls up and down under a finger */
function scrollerAt(target: Element, card: HTMLElement) {
  for (
    let el: Element | null = target;
    el;
    el = el === card ? null : el.parentElement
  ) {
    if (
      el instanceof HTMLElement &&
      el.scrollHeight > el.clientHeight &&
      SCROLLS.test(getComputedStyle(el).overflowY)
    ) {
      return el;
    }
  }
  return null;
}

/** Decides, finger by finger, whether the content scrolls or the drawer
    moves. Off its first line the content scrolls. On it, the drawer moves at
    half height, and at full height when the finger goes down. Returns the
    clean up. */
function shareTouches(card: HTMLElement, atHalf: () => boolean) {
  let finger: {
    x: number;
    y: number;
    moves?: "drawer" | "content";
  } | null = null;
  let held: HTMLElement | null = null;

  const end = () => {
    held?.removeAttribute("data-vaul-no-drag");
    held = null;
    finger = null;
  };
  const start = (event: TouchEvent) => {
    end();
    const [touch] = event.touches;
    const target = event.target;
    if (
      event.touches.length > 1 ||
      !(target instanceof Element) ||
      target.closest(OWN_TOUCH)
    ) {
      return;
    }
    const scroller = scrollerAt(target, card);
    if (!scroller) {
      return;
    }
    if (scroller.scrollTop > 0) {
      // Mid-list: the browser scrolls and vaul leaves it alone
      held = scroller;
      held.setAttribute("data-vaul-no-drag", "");
      return;
    }
    finger = { x: touch.clientX, y: touch.clientY };
  };
  const move = (event: TouchEvent) => {
    if (!finger) {
      return;
    }
    const [touch] = event.touches;
    const x = touch.clientX - finger.x;
    const y = touch.clientY - finger.y;
    let { moves } = finger;
    if (!moves) {
      const upOrDown = Math.abs(y) >= Math.abs(x);
      moves = upOrDown && (atHalf() || y > 0) ? "drawer" : "content";
      if (Math.hypot(x, y) > 8) {
        finger.moves = moves;
      }
    }
    if (moves === "drawer" && event.cancelable) {
      event.preventDefault();
    }
  };

  card.addEventListener("touchstart", start, { passive: true });
  card.addEventListener("touchmove", move, { passive: false });
  card.addEventListener("touchend", end);
  card.addEventListener("touchcancel", end);
  return () => {
    end();
    card.removeEventListener("touchstart", start);
    card.removeEventListener("touchmove", move);
    card.removeEventListener("touchend", end);
    card.removeEventListener("touchcancel", end);
  };
}

/** Keeps the card's end where it is while a finger moves its top.
    --drawer-moved is how far down the top is from full height, and the card
    is that much shorter. Without it the card goes by vaul's resting place. */
function followDrag(
  card: HTMLElement,
  pressed: RefObject<number>,
  reachedTop: () => void
) {
  let frame = 0;
  const press = (event: PointerEvent) => {
    pressed.current = event.clientY;
  };
  const follow = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (card.classList.contains("vaul-dragging")) {
        const shift = Math.min(Math.max(shiftOf(card), 0), hiddenAtHalf());
        card.style.setProperty("--drawer-moved", `${shift}px`);
      }
    });
  };
  const release = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      card.style.removeProperty("--drawer-moved");
      // Vaul takes a drag that ends on the very top for no drag at all
      if (card.style.transform && Math.abs(shiftOf(card)) < 0.5) {
        reachedTop();
      }
    });
  };
  card.addEventListener("pointerdown", press);
  card.addEventListener("pointermove", follow);
  card.addEventListener("pointerup", release);
  card.addEventListener("pointercancel", release);
  return () => {
    cancelAnimationFrame(frame);
    card.removeEventListener("pointerdown", press);
    card.removeEventListener("pointermove", follow);
    card.removeEventListener("pointerup", release);
    card.removeEventListener("pointercancel", release);
  };
}

/** Lifts the card over the phone's keyboard, which covers the page's end */
function stayOverKeyboard(card: HTMLElement) {
  const view = window.visualViewport;
  const lift = () => {
    if (!view) {
      return;
    }
    const covered =
      window.innerHeight - view.height * view.scale - view.offsetTop;
    const typing =
      isField(document.activeElement) && card.contains(document.activeElement);
    card.style.setProperty(
      "--drawer-keyboard",
      typing && covered > KEYBOARD ? `${Math.round(covered)}px` : "0px"
    );
  };
  view?.addEventListener("resize", lift);
  return () => view?.removeEventListener("resize", lift);
}

/** Runs inside the open card. `inside` is a direct child of it. */
export function useSheetCard(
  inside: RefObject<HTMLElement | null>,
  { tall, full, setTall, setFull, card: cardRef, pressed }: DrawerSheet
) {
  const now = useRef({ full, tall });
  const wasTall = useRef(tall);

  useLayoutEffect(() => {
    const card = inside.current?.parentElement;
    if (!card) {
      return;
    }
    cardRef.current = card;
    setTall(fillsHalf(card));
    return () => {
      cardRef.current = null;
      setTall(true);
      setFull(false);
    };
  }, [cardRef, inside, setFull, setTall]);

  useLayoutEffect(() => {
    const card = cardRef.current;
    const grew = tall && !wasTall.current;
    const shrank = now.current.full && !full;
    now.current = { full, tall };
    wasTall.current = tall;
    if (card && grew) {
      // More content came in. The top edge is where it was, so no slide.
      card.style.setProperty("transition", "none", "important");
      card.style.transform = `translate3d(0, ${full ? 0 : hiddenAtHalf()}px, 0)`;
      card.getBoundingClientRect();
      card.style.removeProperty("transition");
    }
    // Half a screen has no room for a keyboard, so typing stops there
    if (card && shrank && isField(document.activeElement)) {
      card.focus({ preventScroll: true });
    }
  }, [cardRef, full, tall]);

  // Content that loads later can outgrow half a screen
  useEffect(() => {
    const card = cardRef.current;
    if (!card || tall) {
      return;
    }
    const sizes = new ResizeObserver(() => {
      if (fillsHalf(card)) {
        setTall(true);
      }
    });
    sizes.observe(card);
    return () => sizes.disconnect();
  }, [cardRef, setTall, tall]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) {
      return;
    }
    const typing = (event: FocusEvent) => {
      if (isField(event.target)) {
        setFull(true);
      }
    };
    card.addEventListener("focusin", typing);
    const stops = [
      shareTouches(card, () => now.current.tall && !now.current.full),
      followDrag(card, pressed, () => {
        if (now.current.tall && !now.current.full) {
          setFull(true);
        }
      }),
      stayOverKeyboard(card),
    ];
    return () => {
      card.removeEventListener("focusin", typing);
      for (const stop of stops) {
        stop();
      }
    };
  }, [cardRef, pressed, setFull]);
}
