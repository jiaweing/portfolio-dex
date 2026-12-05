"use client";

import { useGlimm } from "glimm/next";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { shouldSweep } from "./should-sweep";

/* Sends every click on a link to another page of the site through the
   sweep. glimm's own <InterceptLinks /> listens after React, and by then
   next/link has already started the page change, so this listens twice:

   1. Before React: claims the click, so next/link leaves it alone.
   2. After React: starts the sweep, unless a click handler on the way
      cancelled the click itself (a button inside a card, a dismiss cross). */

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey;

export function SweepLinks() {
  const router = useRouter();
  const { sweep } = useGlimm();

  useEffect(() => {
    /** The clicks claimed in step 1, and whether a handler cancelled them */
    const claimed = new WeakMap<
      MouseEvent,
      { href: string; vetoed: boolean }
    >();

    const claim = (event: MouseEvent) => {
      if (event.defaultPrevented || !isPlainClick(event)) {
        return;
      }
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor) {
        return;
      }
      const href = shouldSweep(anchor, window.location);
      if (!href) {
        return;
      }
      const click = { href, vetoed: false };
      claimed.set(event, click);
      event.preventDefault();
      // From here on, a preventDefault() is a handler cancelling the click
      event.preventDefault = () => {
        click.vetoed = true;
      };
    };

    const go = (event: MouseEvent) => {
      const click = claimed.get(event);
      if (!click || click.vetoed) {
        return;
      }
      sweep(() => router.push(click.href));
    };

    document.addEventListener("click", claim, true);
    document.addEventListener("click", go);
    return () => {
      document.removeEventListener("click", claim, true);
      document.removeEventListener("click", go);
    };
  }, [router, sweep]);

  return null;
}
