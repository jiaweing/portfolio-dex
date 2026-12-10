"use client";

import { bind, setEnabled, setTheme, type ThemeName, unlock } from "cuelume";
import { useEffect } from "react";
import { useSiteSounds } from "@/hooks/use-site-sounds";
import { useSiteStyle } from "@/hooks/use-site-style";
import { EGG_FOUND_EVENT } from "@/lib/easter-eggs";
import { readSounds } from "@/lib/site-sounds";
import type { SiteStyle } from "@/lib/site-style";
import { cue, noteCue } from "./cue";
import { cueUnder, stamp } from "./mark";
import { notePress, watchPanels } from "./panels";

/* The site's interface sounds, from cuelume (cuelume.dev): fourteen short
   cues made live in the browser, with no audio files. Mounted once in the
   root layout. It gives every control its cue (mark.ts), plays panels
   opening and closing (panels.ts) and a chord when an easter egg is found.
   Moving to another page makes no sound. The header's sound button and the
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

export function SiteSounds() {
  const [on] = useSiteSounds();
  const [style] = useSiteStyle();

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

  return null;
}
