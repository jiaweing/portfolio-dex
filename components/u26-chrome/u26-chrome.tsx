"use client";

import { useLayoutEffect } from "react";
import { body, display, hand } from "@/components/wrapped-2026/fonts";
import "./u26-chrome.css";

// The header controls, the search dialog and the egg menu live in the root
// layout and portal to <body>, outside the page's .u26 root. While the 2026
// page is open, <body> carries a class and the page fonts, so u26-chrome.css
// can dress them in the same print. Leaving the page takes both off again,
// so every other page keeps the normal site look.
const CLASSES = ["u26-chrome", display.variable, body.variable, hand.variable];

export function U26Chrome() {
  useLayoutEffect(() => {
    document.body.classList.add(...CLASSES);
    return () => document.body.classList.remove(...CLASSES);
  }, []);
  return null;
}
