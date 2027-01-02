"use client";

import { type TouchEvent, useRef } from "react";

/** From this width up, pages have room for buttons alone */
const PHONE = 768;
/** The phone's own back swipe starts this close to the screen's edge */
const EDGE = 24;
const FAR_ENOUGH = 48;
const QUICK_ENOUGH = 700;
const SCROLLS = /auto|scroll/;
const ORDINARY = /auto|manipulation/;

/** Whether something between the finger and the swiped part takes sideways
    fingers itself: a slider, a carousel, a map, a drag area */
function takesSideways(target: Element, part: Element) {
  if (target.closest("input, textarea, select, canvas, [role=slider]")) {
    return true;
  }
  for (let el: Element | null = target; el; el = el.parentElement) {
    const { overflowX, touchAction } = getComputedStyle(el);
    const scrolls = el.scrollWidth > el.clientWidth && SCROLLS.test(overflowX);
    if (scrolls || !ORDINARY.test(touchAction)) {
      return true;
    }
    if (el === part) {
      return false;
    }
  }
  return false;
}

/** A sideways swipe on a phone: left for the next one, right for the one
    before. Always beside buttons that do the same. Spread the result on the
    part that is swiped. */
export function useSwipe(onSwipe: (step: 1 | -1) => void) {
  const from = useRef<{ x: number; y: number; at: number } | null>(null);

  return {
    onTouchStart: (event: TouchEvent<HTMLElement>) => {
      const touch = event.touches[0];
      const wide = window.innerWidth;
      from.current =
        event.touches.length === 1 &&
        wide < PHONE &&
        touch.clientX > EDGE &&
        touch.clientX < wide - EDGE &&
        !takesSideways(event.target as Element, event.currentTarget)
          ? { at: event.timeStamp, x: touch.clientX, y: touch.clientY }
          : null;
    },
    onTouchEnd: (event: TouchEvent<HTMLElement>) => {
      const start = from.current;
      from.current = null;
      const touch = event.changedTouches[0];
      if (!(start && touch) || event.timeStamp - start.at > QUICK_ENOUGH) {
        return;
      }
      const x = touch.clientX - start.x;
      const y = touch.clientY - start.y;
      if (Math.abs(x) > FAR_ENOUGH && Math.abs(x) > Math.abs(y) * 2) {
        onSwipe(x < 0 ? 1 : -1);
      }
    },
    onTouchCancel: () => {
      from.current = null;
    },
  };
}
