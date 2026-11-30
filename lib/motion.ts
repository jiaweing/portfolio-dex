/** True when the visitor has asked the system for less motion. Read it at
    the moment an animation would start; it touches window, so only call it
    in the browser. */
export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
