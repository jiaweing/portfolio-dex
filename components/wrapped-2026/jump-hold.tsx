"use client";

import { useEffect } from "react";

/* Keeps a chapter jump on its chapter. Chapters further down the page hold
   a stand-in height until they are drawn, and some pieces rise into place
   as they appear, so a jump from the trail or a chapter link can land and
   then get pushed off its mark. After a jump this watches the target for a
   short while and, once the page has stopped moving, puts it back at the
   top of the screen if it has drifted. Any input from the reader ends the
   watch at once, so it never fights a scroll. */

const WATCH_MS = 3000;
const STILL_FRAMES = 3;
const DRIFT_PX = 2;
const INPUTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

let endWatch: (() => void) | null = null;

export function holdJump(target: HTMLElement) {
  endWatch?.();
  const until = performance.now() + WATCH_MS;
  let lastY = window.scrollY;
  let lastTop = target.getBoundingClientRect().top;
  let still = 0;
  let frame = 0;

  const end = () => {
    window.cancelAnimationFrame(frame);
    for (const name of INPUTS) {
      window.removeEventListener(name, end);
    }
    if (endWatch === end) {
      endWatch = null;
    }
  };

  const tick = () => {
    if (performance.now() > until) {
      end();
      return;
    }
    frame = window.requestAnimationFrame(tick);
    const y = window.scrollY;
    const top = target.getBoundingClientRect().top;
    still = y === lastY && top === lastTop ? still + 1 : 0;
    lastY = y;
    lastTop = top;
    if (still < STILL_FRAMES) {
      return;
    }
    const want =
      Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const drift = top - want;
    const atEnd =
      y + window.innerHeight >= document.documentElement.scrollHeight - 1;
    // Past the last screenful the page cannot bring the target any higher
    if (Math.abs(drift) > DRIFT_PX && !(drift > 0 && atEnd)) {
      target.scrollIntoView({ block: "start" });
      still = 0;
    }
  };

  for (const name of INPUTS) {
    window.addEventListener(name, end, { passive: true });
  }
  frame = window.requestAnimationFrame(tick);
  endWatch = end;
}

/** The chapter a hash points at, when it is one inside the Wrapped. */
function chapterFor(hash: string) {
  const id = hash.startsWith("#") ? hash.slice(1) : "";
  const target = id ? document.getElementById(id) : null;
  return target?.closest(".u26 main") ? target : null;
}

/** A plain left click, the only kind that jumps in this tab. */
function isPlainClick(event: MouseEvent) {
  return !(
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
}

export function JumpHold() {
  useEffect(() => {
    const hold = (hash: string) => {
      const target = chapterFor(hash);
      if (target) {
        holdJump(target);
      }
    };
    const onClick = (event: MouseEvent) => {
      if (!(isPlainClick(event) && event.target instanceof Element)) {
        return;
      }
      const link = event.target.closest("a[href^='#']");
      if (link) {
        hold(link.getAttribute("href") ?? "");
      }
    };
    // A fresh visit to a link with a chapter in it; a reload or a step back
    // keeps the place the browser restores instead
    const [nav] = performance.getEntriesByType("navigation");
    if (nav instanceof PerformanceNavigationTiming && nav.type === "navigate") {
      hold(window.location.hash);
    }
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      endWatch?.();
    };
  }, []);

  return null;
}
