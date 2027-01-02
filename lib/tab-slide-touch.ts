/* Reads a finger that moves something to the side, for tab-slide.ts. It says
   nothing while the finger scrolls the page, and leaves alone what moves to
   the side by itself and the edges of the screen. */

/** The sides of the screen belong to the phone's own Back gesture, in px. */
const EDGE = 24;
/** How far a finger moves before its direction is read, in px. */
const SLOP = 8;
/** The speed is measured over the last moves of the finger, in ms. */
const RECENT = 100;
/** A finger that stood still this long before it let go is no flick, in ms. */
const PAUSE = 80;
const SCROLLS = /auto|scroll/;
/** Any other touch-action: the browser or a script uses the sideways moves. */
const ORDINARY = /^(auto|manipulation)$/;
const OWN =
  "input, textarea, select, canvas, iframe, [contenteditable='true'], [role='slider']";

export interface FingerParts {
  /** The finger goes to the side: from now on it moves the content. */
  begin: () => void;
  enabled: () => boolean;
  /** It let go at this speed (px per ms), or the phone took it away. */
  end: (speed: number, letGo: boolean) => void;
  /** How far it is from where its direction was clear, in px. */
  move: (way: number) => void;
}

/** Whether an element scrolls to the side */
export const scrollsSideways = (el: Element) =>
  el.scrollWidth > el.clientWidth + 1 &&
  SCROLLS.test(getComputedStyle(el).overflowX);

/** Whether an element scrolls up and down */
export const scrollsDown = (el: Element) =>
  el.scrollHeight > el.clientHeight + 1 &&
  SCROLLS.test(getComputedStyle(el).overflowY);

/** Whether what is under the finger moves to the side by itself: a list that
    scrolls, a slider, a carousel, or other sliding tabs inside these */
function movesSideways(from: Element, frame: Element) {
  let el: Element | null = from;
  for (; el && el !== frame; el = el.parentElement) {
    if (
      el.matches(OWN) ||
      !ORDINARY.test(getComputedStyle(el).touchAction) ||
      scrollsSideways(el)
    ) {
      return true;
    }
  }
  return false;
}

/** Watches the fingers on `frame`; returns what stops it. */
export function watchFinger(frame: HTMLElement, parts: FingerParts) {
  let stop = new AbortController();
  /** A finger moves the content now */
  let taken = false;

  function onTouchStart(event: TouchEvent) {
    if (event.touches.length === 1) {
      taken = false;
    }
    const [touch] = event.touches;
    const target = event.target as HTMLElement;
    if (
      !(touch && parts.enabled()) ||
      event.touches.length > 1 ||
      touch.clientX <= EDGE ||
      touch.clientX >= innerWidth - EDGE ||
      movesSideways(target, frame)
    ) {
      return;
    }
    const { clientX: x, clientY: y, identifier } = touch;
    let start = x;
    let moving = false;
    let recent = [{ at: event.timeStamp, x }];
    stop.abort();
    const own = new AbortController();
    stop = own;

    const ours = (e: TouchEvent) =>
      [...e.touches].find((each) => each.identifier === identifier);

    /** Reads the direction; true once the finger goes to the side */
    const read = (finger: Touch, fingers: number) => {
      const across = Math.abs(finger.clientX - x);
      const down = Math.abs(finger.clientY - y);
      if (fingers === 1 && Math.max(across, down) < SLOP) {
        return false;
      }
      if (fingers > 1 || down > across) {
        own.abort();
        return false;
      }
      moving = true;
      taken = true;
      // From where its direction was clear: a busy page gets few moves, and
      // the first may already be a whole flick.
      start = x + Math.sign(finger.clientX - x) * SLOP;
      parts.begin();
      return true;
    };

    const move = (e: TouchEvent) => {
      const finger = ours(e);
      if (!finger) {
        return;
      }
      if (!(moving || read(finger, e.touches.length))) {
        return;
      }
      const late = recent.filter(({ at }) => e.timeStamp - at < RECENT);
      recent = [
        ...(late.length > 0 ? late : recent.slice(-1)),
        { at: e.timeStamp, x: finger.clientX },
      ];
      parts.move(finger.clientX - start);
    };

    const end = (e: TouchEvent, letGo: boolean) => {
      // Another finger that lets go ends nothing.
      if (letGo && ours(e)) {
        return;
      }
      own.abort();
      taken = false;
      if (!moving) {
        return;
      }
      const first = recent[0];
      const last = recent.at(-1) ?? first;
      const rested = e.timeStamp - last.at > PAUSE;
      const speed = (last.x - first.x) / Math.max(1, last.at - first.at);
      parts.end(rested ? 0 : speed, letGo);
    };

    // On the touched element: it still gets its events when it is replaced.
    const quiet = { passive: true, signal: own.signal };
    target.addEventListener("touchmove", move, quiet);
    target.addEventListener("touchend", (e) => end(e, true), quiet);
    target.addEventListener("touchcancel", (e) => end(e, false), quiet);
    // A row that opens its menu on a hold takes the finger over this way.
    frame.addEventListener("touchcancel", (e) => end(e, false), quiet);
  }

  /* Something in the content that could scroll to the side but fits does not
     get the frame's touch-action, so the browser may want the finger too. Here
     from the start: one that is added during a touch comes too late. */
  function onTouchMove(event: TouchEvent) {
    if (taken && event.cancelable) {
      event.preventDefault();
    }
  }

  frame.addEventListener("touchstart", onTouchStart, { passive: true });
  frame.addEventListener("touchmove", onTouchMove, { passive: false });
  return () => {
    stop.abort();
    frame.removeEventListener("touchmove", onTouchMove);
    frame.removeEventListener("touchstart", onTouchStart);
  };
}
