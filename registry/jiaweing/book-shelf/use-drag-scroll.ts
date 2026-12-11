"use client";

import { type RefObject, useEffect } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
// A press that travels less than this is a click, not a drag
const DRAG_SLOP = 4;
const FRICTION = 0.93;
const MIN_SPEED = 0.3;
// How long after a drag a click still counts as the end of that drag
const CLICK_GUARD_MS = 120;

/**
 * Lets a mouse drag a row that scrolls sideways, with a little glide on
 * release. Touch and trackpads are left alone: they scroll the row natively.
 */
function useDragScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const scroller = ref.current;
    if (!scroller) {
      return;
    }
    let active = false;
    let moved = false;
    let startX = 0;
    let lastX = 0;
    let velocity = 0;
    let frame = 0;
    let blockClicksUntil = 0;

    const glide = () => {
      velocity *= FRICTION;
      if (Math.abs(velocity) < MIN_SPEED) {
        frame = 0;
        return;
      }
      scroller.scrollLeft -= velocity;
      frame = requestAnimationFrame(glide);
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) {
        return;
      }
      cancelAnimationFrame(frame);
      active = true;
      moved = false;
      startX = event.clientX;
      lastX = event.clientX;
      velocity = 0;
    };
    const onUp = (event: PointerEvent) => {
      if (!active) {
        return;
      }
      active = false;
      if (!moved) {
        return;
      }
      if (scroller.hasPointerCapture(event.pointerId)) {
        scroller.releasePointerCapture(event.pointerId);
      }
      // The click that ends a drag must not open what is under the pointer
      blockClicksUntil = Date.now() + CLICK_GUARD_MS;
      if (!window.matchMedia(REDUCED_MOTION).matches) {
        frame = requestAnimationFrame(glide);
      }
    };
    const onMove = (event: PointerEvent) => {
      if (!active) {
        return;
      }
      // The button was let go outside the window: no pointerup reached us
      if (event.buttons === 0) {
        onUp(event);
        return;
      }
      if (!moved) {
        if (Math.abs(event.clientX - startX) < DRAG_SLOP) {
          return;
        }
        moved = true;
        scroller.setPointerCapture(event.pointerId);
      }
      const delta = event.clientX - lastX;
      scroller.scrollLeft -= delta;
      velocity = delta * 0.8 + velocity * 0.2;
      lastX = event.clientX;
    };
    const onClick = (event: MouseEvent) => {
      if (Date.now() < blockClicksUntil) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    scroller.addEventListener("pointerdown", onDown);
    scroller.addEventListener("pointermove", onMove);
    scroller.addEventListener("pointerup", onUp);
    scroller.addEventListener("pointercancel", onUp);
    scroller.addEventListener("click", onClick, true);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener("pointerdown", onDown);
      scroller.removeEventListener("pointermove", onMove);
      scroller.removeEventListener("pointerup", onUp);
      scroller.removeEventListener("pointercancel", onUp);
      scroller.removeEventListener("click", onClick, true);
    };
  }, [ref]);
}

export { useDragScroll };
