"use client";

import { useEffect } from "react";
import { holdJump } from "../jump-hold";

/** On a chapter's own page (/2026/tokens), open at that chapter. A link with
    the chapter's hash already lands there, so only scroll when it has none. */
export function ShareLanding({ anchor }: { anchor: string }) {
  useEffect(() => {
    if (window.location.hash) {
      return;
    }
    const target = document.getElementById(anchor);
    if (!target) {
      return;
    }
    const id = window.requestAnimationFrame(() => {
      target.scrollIntoView({ block: "start" });
      holdJump(target);
    });
    return () => window.cancelAnimationFrame(id);
  }, [anchor]);
  return null;
}
