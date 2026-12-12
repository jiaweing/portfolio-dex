"use client";

import { useEffect, useRef } from "react";
import { type Box, packScatter } from "@/lib/scatter-pack";

/* On a wide screen the bio is a hero as tall as the screen, and the
   ventures and the two books lie loose across all the empty room around
   it, from the edge of the screen to the bio and from under the header to
   the foot of the hero. Each one gets its own spot (lib/scatter-pack.ts),
   clear of the bio, the page wheel, the corner notes and each other. Below
   a wide screen they stay in their pile and this does nothing. */

const WIDE = "(min-width: 80rem)";
// Room kept between pieces, and around the bio, the wheel and the screen edge
const GAP = 22;
const AROUND_BIO = 36;
const EDGE = 24;
// The page's left edge fades under a blur as wide as this (SiteHeader.tsx)
const LEFT_BLUR = 188;
// The hero starts this far above the bio, just under the avatar and the
// buttons along the top of the page
const ABOVE_BIO = 16;
// The hero stops this far above the foot of the screen
const BELOW = 24;
// The notes that sit in the screen's bottom right corner on a first visit
const CORNER_NOTE = { w: 372, h: 184 };

const PIECES =
  '.vs-item[data-kind="card"], .vs-item[data-kind="icon"], .vs-item[data-kind="book"]';

function sizeOf(item: HTMLElement) {
  // An icon's name may be wider than the icon
  const name = item.querySelector<HTMLElement>(".ait-name");
  return {
    w: Math.max(item.offsetWidth, name?.scrollWidth ?? 0),
    h: item.offsetHeight,
  };
}

function putAt(item: HTMLElement, x: number, y: number) {
  // The piece hangs off its strip beside the bio, so its spot on the page
  // becomes a spot in the strip
  const strip = (item.offsetParent as HTMLElement | null) ?? item;
  const at = strip.getBoundingClientRect();
  item.style.left = `${Math.round(x - (at.left + window.scrollX))}px`;
  item.style.top = `${Math.round(y - (at.top + window.scrollY))}px`;
}

function clear(deck: HTMLElement, bio: HTMLElement) {
  delete deck.dataset.placed;
  bio.style.minHeight = "";
  bio.removeAttribute("data-tall");
  for (const item of deck.querySelectorAll<HTMLElement>(".vs-item")) {
    item.style.left = "";
    item.style.top = "";
  }
}

/** Lays every piece out; gives the hero height it needed */
function lay(
  deck: HTMLElement,
  bio: HTMLElement,
  content: HTMLElement,
  atLeast: number
) {
  const sx = window.scrollX;
  const sy = window.scrollY;
  const width = document.documentElement.clientWidth;
  const bioTop = bio.getBoundingClientRect().top + sy;
  const heroTop = bioTop - ABOVE_BIO;

  // The hero fills the screen, or the bio if that is taller. When there
  // are more pieces than the screen holds it is taller still, and then the
  // bio keeps to its top instead of the middle.
  const wanted = window.innerHeight - BELOW - bioTop;
  bio.style.minHeight = `${Math.round(Math.max(wanted, atLeast, 0))}px`;
  bio.toggleAttribute("data-tall", atLeast > wanted);

  const words = content.getBoundingClientRect();
  const column = bio.getBoundingClientRect();
  const heroBottom = Math.max(column.bottom + sy, words.bottom + sy);
  const field: Box = {
    x: LEFT_BLUR,
    y: heroTop,
    w: width - LEFT_BLUR - EDGE,
    h: heroBottom - heroTop,
  };

  const keepOut: Box[] = [
    // The bio's words. Under them the whole width is free, so on a
    // smaller wide screen the pieces that miss the sides lie loose below
    // the bio instead of stacking one by one down a thin side strip.
    {
      x: words.left + sx - AROUND_BIO,
      y: heroTop,
      w: words.width + AROUND_BIO * 2,
      h: words.bottom + sy + AROUND_BIO - heroTop,
    },
    {
      x: width - CORNER_NOTE.w,
      y: sy + window.innerHeight - CORNER_NOTE.h,
      w: CORNER_NOTE.w,
      h: CORNER_NOTE.h,
    },
  ];
  // The page wheel and the banner over the top of the page are fixed to
  // the screen; keep clear of where they sit with the page at the top
  const wheel = document.querySelector('nav[aria-label="Main"]');
  if (wheel) {
    const at = wheel.getBoundingClientRect();
    keepOut.push({ x: 0, y: at.top, w: at.right - 28, h: at.height });
  }
  const banner = document.querySelector("div.fixed.top-6");
  if (banner) {
    const at = banner.getBoundingClientRect();
    keepOut.push({ x: at.left, y: 0, w: at.width, h: at.bottom + 8 });
  }

  // The link to every venture sits just right of the bio, at its foot
  const link = deck.querySelector<HTMLElement>('.vs-item[data-kind="all"]');
  if (link) {
    const x = words.right + sx + AROUND_BIO;
    const y = words.bottom + sy - link.offsetHeight;
    putAt(link, x, y);
    keepOut.push({ x, y, w: link.offsetWidth, h: link.offsetHeight });
  }

  const items = [...deck.querySelectorAll<HTMLElement>(PIECES)];
  const sizes = items.map(sizeOf);
  const result = packScatter({
    field,
    keepOut,
    sizes,
    gap: GAP,
  });
  for (const [index, item] of items.entries()) {
    const spot = result.spots[index];
    if (spot) {
      // A name wider than its icon hangs out evenly on both sides
      putAt(item, spot.x + (sizes[index].w - item.offsetWidth) / 2, spot.y);
    }
  }
  // Too many pieces for the screen: the hero grows to hold them
  if (result.height > field.h + 1) {
    return result.height - ABOVE_BIO;
  }
  return 0;
}

/** Spreads the ventures and books across the hero; renders nothing */
export function ScatterPlacer() {
  const mark = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const deck = mark.current?.closest<HTMLElement>(".vs");
    const bio = deck
      ?.closest(".vs-stage")
      ?.querySelector<HTMLElement>(".vs-bio");
    const content = bio?.firstElementChild as HTMLElement | null | undefined;
    if (!(deck && bio && content)) {
      return;
    }
    const wide = window.matchMedia(WIDE);
    let frame = 0;
    let width = 0;
    let height = 0;

    const run = () => {
      frame = 0;
      if (!wide.matches) {
        clear(deck, bio);
        return;
      }
      // A second pass when the hero had to grow, so the link and the
      // keep-outs follow the bio to its new place
      const taller = lay(deck, bio, content, 0);
      if (taller > 0) {
        const still = lay(deck, bio, content, taller);
        if (still > 0) {
          bio.style.minHeight = `${Math.round(still)}px`;
        }
      }
      deck.dataset.placed = "";
    };
    const ask = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(run);
      }
    };
    // Only a new screen size or a new bio height moves things; a phone's
    // address bar sliding away does not
    const onResize = () => {
      const w = document.documentElement.clientWidth;
      const h = window.innerHeight;
      if (w !== width || Math.abs(h - height) > 120) {
        width = w;
        height = h;
        ask();
      }
    };

    width = document.documentElement.clientWidth;
    height = window.innerHeight;
    ask();
    const watch = new ResizeObserver(ask);
    watch.observe(content);
    window.addEventListener("resize", onResize);
    wide.addEventListener("change", ask);
    return () => {
      window.cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener("resize", onResize);
      wide.removeEventListener("change", ask);
    };
  }, []);

  return <span aria-hidden="true" hidden ref={mark} />;
}
