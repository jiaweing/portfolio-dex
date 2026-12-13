"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { isFestive } from "@/components/wrapped-2026/room/season";
import { useSeasonalEffect } from "@/hooks/use-seasonal-effect";
import { onPageRestore } from "@/lib/page-restore";
import {
  CHROME_EVENT,
  isChromePrinted,
  restoreSiteStyle,
  STYLE_EVENT,
  syncChrome,
  XMAS_CLASS,
} from "@/lib/site-style";

// The Christmas print: on while the chrome is printed and the site's own
// snow mode is on in December (the room's isFestive() is the date rule, so
// there is one December check), or any day with ?xmas=1 in the address.
// ?xmas=0 keeps it off. Its sheet is u26-xmas.css. The body script in
// lib/site-style.ts puts the class on before first paint by the same rule.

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
  // style set by another toggle, such as the registry's StyleToggle, and a
  // page restored from the back-forward cache, which reads the saved style
  // again because another page may have changed it meanwhile
  useEffect(() => {
    syncChrome();
    const stopRestore = onPageRestore(() => {
      restoreSiteStyle();
      syncChrome();
    });
    window.addEventListener(STYLE_EVENT, syncChrome);
    return () => {
      stopRestore();
      window.removeEventListener(STYLE_EVENT, syncChrome);
    };
  }, []);

  // Follows the snow mode: picking another effect or clearing effects in the
  // header takes the Christmas print off again. The effect is unknown for
  // the first render after load; the class the body script set stays until
  // it is known, so the page is not restyled twice.
  const known = useRef(false);
  useEffect(() => {
    if (effect === null && !known.current) {
      return;
    }
    known.current = true;
    const on = printed && effect === "snow" && isFestive();
    if (on !== document.body.classList.contains(XMAS_CLASS)) {
      document.body.classList.toggle(XMAS_CLASS, on);
    }
  }, [effect, printed]);

  useEffect(() => () => document.body.classList.remove(XMAS_CLASS), []);

  return null;
}
