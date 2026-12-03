"use client";

import { bind, setEnabled, setTheme, type ThemeName, unlock } from "cuelume";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useSiteSounds } from "@/hooks/use-site-sounds";
import { useSiteStyle } from "@/hooks/use-site-style";
import { EGG_FOUND_EVENT } from "@/lib/easter-eggs";
import { readSounds } from "@/lib/site-sounds";
import type { SiteStyle } from "@/lib/site-style";
import { cue, noteCue, sinceCue } from "./cue";
import { cueUnder, stamp } from "./mark";
import { notePress, watchPanels } from "./panels";

/* The site's interface sounds, from cuelume (cuelume.dev): fourteen short
   cues made live in the browser, with no audio files. Mounted once in the
   root layout. It gives every control its cue (mark.ts), plays panels
   opening and closing (panels.ts), a page turn on every route change, and
   a chord when an easter egg is found. The header's sound button and the
   search palette turn it all off (lib/site-sounds). */

/** Each site style has its own material: playful knocks and corks for Y2K,
    glass, wood and air for Classic */
const MATERIAL: Record<SiteStyle, ThemeName> = {
  wrapped: "bubble",
  classic: "default",
};

let warm = false;

/** Builds the audio output on a visitor's first press, ahead of the cue that
    press carries. Left to that cue, the output is built while it is already
    playing, and the cue starts late. */
function warmUp() {
  if (warm || !readSounds()) {
    return;
  }
  unlock().then((ready) => {
    warm ||= ready;
  });
}

/** A page turn heard this recently, from a link, covers the route change */
const TURN_COVERS_MS = 2000;
/** A route change this soon after the browser's back or forward button */
const POP_MS = 1000;

export function SiteSounds() {
  const [on] = useSiteSounds();
  const [style] = useSiteStyle();
  const pathname = usePathname();
  const lastPath = useRef(pathname);
  const poppedAt = useRef(Number.NEGATIVE_INFINITY);

  useEffect(() => {
    setEnabled(on);
  }, [on]);

  useEffect(() => {
    setTheme(MATERIAL[style]);
  }, [style]);

  useEffect(() => {
    const unbind = bind();
    const unwatch = watchPanels();
    const stop = new AbortController();
    // On window, in the capture phase: ahead of cuelume, which listens on
    // the document, so it finds the mark this press has just written
    const early = { capture: true, signal: stop.signal };
    window.addEventListener(
      "pointerdown",
      (event) => {
        warmUp();
        notePress();
        stamp(event.target, event, true);
      },
      early
    );
    // A finger only counts as a press when it lifts
    window.addEventListener("pointerup", warmUp, early);
    window.addEventListener(
      "keydown",
      (event) => {
        warmUp();
        notePress();
        if (event.key === "Enter" || event.key === " ") {
          stamp(event.target, event, true);
        }
      },
      early
    );
    window.addEventListener(
      "focusin",
      (event) => stamp(event.target, null, false),
      early
    );
    window.addEventListener(
      "click",
      (event) => {
        stamp(event.target, null, false);
        const heard = cueUnder(event.target);
        if (heard) {
          noteCue(heard);
        }
      },
      early
    );
    window.addEventListener(
      "popstate",
      () => {
        poppedAt.current = performance.now();
      },
      { signal: stop.signal }
    );
    window.addEventListener(
      EGG_FOUND_EVENT,
      () => cue("success", { emphasis: "strong" }),
      { signal: stop.signal }
    );
    return () => {
      stop.abort();
      unwatch();
      unbind();
    };
  }, []);

  // A page turn for every move to another page that a link did not already
  // sound: the side wheel, search, and the browser's back button
  useEffect(() => {
    if (lastPath.current === pathname) {
      return;
    }
    lastPath.current = pathname;
    if (sinceCue("navigate") < TURN_COVERS_MS) {
      return;
    }
    const back = performance.now() - poppedAt.current < POP_MS;
    cue("navigate", { direction: back ? "back" : "forward" });
  }, [pathname]);

  return null;
}
