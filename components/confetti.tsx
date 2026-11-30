"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Full-window confetti, shared by the seasonal effect, the easter egg
// celebrations and the memory game win screen.

/** react-confetti, loaded on the client only */
export const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

export const CONFETTI_COLORS = [
  "#a864fd",
  "#29cdff",
  "#78ff44",
  "#ff718d",
  "#fdff6a",
];

/** The window's inner size, kept up to date on resize; 0 by 0 before mount */
export function useWindowSize() {
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const handleResize = () =>
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return windowSize;
}
