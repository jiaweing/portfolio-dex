"use client";

import { useEffect, useSyncExternalStore } from "react";
import { isFestive } from "@/components/wrapped-2026/room/season";
import { useSeasonalEffect } from "@/hooks/use-seasonal-effect";
import {
  CHROME_EVENT,
  isChromePrinted,
  STYLE_EVENT,
  syncChrome,
} from "@/lib/site-style";

// The Christmas print: on while the chrome is printed and the site's own
// snow mode is on in December (the room's isFestive() is the date rule, so
// there is one December check), or any day with ?xmas=1 in the address.
// ?xmas=0 keeps it off. Its sheet is u26-xmas.css.
const XMAS = "u26-xmas";

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHROME_EVENT, onChange);
  return () => window.removeEventListener(CHROME_EVENT, onChange);
};

/** Lives in the root layout. Keeps the printed chrome in step with the site
    style on every page, and dresses it for Christmas with the snow. */
export function PrintChrome() {
  const effect = useSeasonalEffect();
  const printed = useSyncExternalStore(subscribe, isChromePrinted, () => false);

  // The body script has already set the class before paint; this covers a
  // style changed in another tab's storage, a page restored from cache, or
  // a style set by another toggle, such as the registry's StyleToggle
  useEffect(() => {
    syncChrome();
    window.addEventListener("pageshow", syncChrome);
    window.addEventListener(STYLE_EVENT, syncChrome);
    return () => {
      window.removeEventListener("pageshow", syncChrome);
      window.removeEventListener(STYLE_EVENT, syncChrome);
    };
  }, []);

  // Follows the snow mode: picking another effect or clearing effects in the
  // header takes the Christmas print off again
  useEffect(() => {
    document.body.classList.toggle(
      XMAS,
      printed && effect === "snow" && isFestive()
    );
    return () => document.body.classList.remove(XMAS);
  }, [effect, printed]);

  return null;
}
