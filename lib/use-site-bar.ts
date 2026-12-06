"use client";

import { type RefObject, useEffect } from "react";

/* Bars at the top of the page (the Wrapped announcement, the Platinum sponsor)
   sit in the page flow, while the header controls are fixed. Each bar
   registers here, and the page publishes how far down the lowest bar still
   reaches on screen as --site-bar, so the fixed controls move down by that
   and never cover a bar. */

const bars = new Set<HTMLElement>();
let frame = 0;

function update() {
  frame = 0;
  const root = document.documentElement;
  if (bars.size === 0) {
    root.style.removeProperty("--site-bar");
    return;
  }
  let bottom = 0;
  for (const bar of bars) {
    bottom = Math.max(bottom, bar.getBoundingClientRect().bottom);
  }
  // No bar on screen is the same as no bar: every reader falls back to 0px.
  // Writing 0px over nothing would still restyle the whole page.
  if (bottom <= 0) {
    root.style.removeProperty("--site-bar");
    return;
  }
  root.style.setProperty("--site-bar", `${Math.round(bottom)}px`);
}

function queue() {
  if (!frame) {
    frame = requestAnimationFrame(update);
  }
}

/** Counts the element in `ref` as a bar at the top of the page while it is
    mounted */
export function useSiteBar(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    bars.add(el);
    update();
    const observer = new ResizeObserver(queue);
    observer.observe(el);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      bars.delete(el);
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      update();
    };
  }, [ref]);
}
