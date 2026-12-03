"use client";

import { useEffect, useLayoutEffect } from "react";
import { isFestive } from "@/components/wrapped-2026/room/season";
import { triggerSeasonalEffect } from "@/hooks/use-seasonal-effect";
import { currentSeason, SEASON_EFFECT } from "@/lib/seasons";
import { PRINT_PAGE_CLASS, syncChrome } from "@/lib/site-style";

// The header controls, the search dialog and the egg menu live in the root
// layout and portal to <body>, outside the page's .u26 root. The sheets in
// styles/ dress them in the page's print whenever <body> carries the chrome
// class: on every page in the Wrapped style, and on this page whatever the
// style, since 2026 Wrapped is always printed. This marks the body as such a
// page while it is open (lib/site-style.ts turns that into the chrome class),
// and leaving hands the chrome back to the visitor's style. The sheets load
// from app/globals.css and the page fonts sit on <html>.

const previewing = () =>
  new URLSearchParams(window.location.search).has("xmas") && isFestive();

export function U26Chrome() {
  useLayoutEffect(() => {
    document.body.classList.add(PRINT_PAGE_CLASS);
    syncChrome();
    // Nothing on the page can be picked up and dragged: text, pictures and
    // links. Typed fields keep their own drag so editing works as usual. The
    // room looks around with pointer events, which never fire dragstart.
    const blockDrag = (event: DragEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("input, textarea, [contenteditable='true']")
      ) {
        return;
      }
      event.preventDefault();
    };
    document.addEventListener("dragstart", blockDrag);
    return () => {
      document.body.classList.remove(PRINT_PAGE_CLASS);
      syncChrome();
      document.removeEventListener("dragstart", blockDrag);
    };
  }, []);

  // The ?xmas=1 preview turns on the site's own snow, after every seasonal
  // listener has mounted, and hands back the date's effect on leaving. The
  // Christmas print itself follows the snow in print-chrome.tsx.
  useEffect(() => {
    if (!previewing()) {
      return;
    }
    const id = window.setTimeout(() => triggerSeasonalEffect("snow"), 0);
    return () => {
      window.clearTimeout(id);
      const season = currentSeason();
      triggerSeasonalEffect(season ? SEASON_EFFECT[season] : null);
    };
  }, []);

  return null;
}
