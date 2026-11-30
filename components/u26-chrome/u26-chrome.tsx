"use client";

import { useEffect, useLayoutEffect } from "react";
import { body, display, hand } from "@/components/wrapped-2026/fonts";
import { isFestive } from "@/components/wrapped-2026/room/season";
import {
  triggerSeasonalEffect,
  useSeasonalEffect,
} from "@/hooks/use-seasonal-effect";
import { currentSeason, SEASON_EFFECT } from "@/lib/seasons";
// The chrome styles, one sheet per piece. The order here is the cascade
// order, so keep it, and keep u26-xmas.css after them.
import "./styles/palette.css";
import "./styles/header.css";
import "./styles/panels.css";
import "./styles/paper-strip.css";
import "./styles/footer.css";
import "./styles/bottom-bar.css";
import "./styles/no-drag.css";
import "./styles/toasts.css";
import "./u26-xmas.css";

// The header controls, the search dialog and the egg menu live in the root
// layout and portal to <body>, outside the page's .u26 root. While the 2026
// page is open, <body> carries a class and the page fonts, so the sheets in
// styles/ can dress them in the same print. Leaving the page takes both off again,
// so every other page keeps the normal site look.
const CLASSES = ["u26-chrome", display.variable, body.variable, hand.variable];

// The Christmas print: on while the site's own snow mode is on in December
// (the room's isFestive() is the date rule, so there is one December check),
// or any day with ?xmas=1 in the address. ?xmas=0 keeps it off.
const XMAS = "u26-xmas";

const previewing = () =>
  new URLSearchParams(window.location.search).has("xmas") && isFestive();

export function U26Chrome() {
  const effect = useSeasonalEffect();

  useLayoutEffect(() => {
    document.body.classList.add(...CLASSES);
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
      document.body.classList.remove(...CLASSES);
      document.removeEventListener("dragstart", blockDrag);
    };
  }, []);

  // Follows the snow mode: picking another effect or clearing effects in the
  // header takes the Christmas print off again
  useEffect(() => {
    document.body.classList.toggle(XMAS, effect === "snow" && isFestive());
    return () => document.body.classList.remove(XMAS);
  }, [effect]);

  // The ?xmas=1 preview turns on the site's own snow, after every seasonal
  // listener has mounted, and hands back the date's effect on leaving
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
