"use client";

import { useEffect, useState } from "react";

/** True when the visitor asks for less motion, and null until the page is
    in the browser and it is known */
export function useReducedMotion() {
  const [still, setStill] = useState<boolean | null>(null);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);
  return still;
}
