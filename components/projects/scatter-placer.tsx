"use client";

import { useEffect, useRef } from "react";
import { type Box, frameScatter, type Piece } from "@/lib/scatter-frame";

/* On a wide screen the bio sits in the very middle of the screen, and the
   ventures and the two books frame it: the same weight on the left and the
   right, the same room between them and the bio on both sides, each side
   in a few loose columns that run from under the header to the foot of
   the screen (lib/scatter-frame.ts). What does not fit beside the bio lies
   in a band under it. Below a wide screen they stay in their pile and this
   does nothing. */

const WIDE = "(min-width: 80rem)";
// Least room between two pieces, across and down
const GAP_X = 40;
const GAP_Y = 28;
// How far a piece may stray out of its column, so the columns read loose
const STRAY = 12;
// Room between the bio's words and the nearest piece, on both sides. The
// widest that still fits every piece beside the bio on one screen wins, so
// the middle of the hero breathes; the last is the least it ever gets.
const AROUND_BIO = [200, 170, 140, 110, 80];
// How much emptier the column next to the bio is kept than the outer ones,
// so the middle of the hero breathes and the pieces gather toward the edges
const AIRY = 0.45;
// The page's left edge fades under a blur as wide as this (SiteHeader.tsx).
// The right keeps the same margin, so the frame is even.
const EDGE = 188;
// The hero starts this far above the bio, just under the avatar and the
// buttons along the top of the page
const ABOVE_BIO = 16;
// The hero stops this far above the foot of the screen
const BELOW = 24;
// Room between the bio's words and the link to every venture under them
const LINK_GAP = 28;
// The notes that sit in the screen's bottom right corner on a first visit
const CORNER_NOTE = { w: 372, h: 184 };

const PIECES = [
  '.vs-item[data-kind="card"]',
  '.vs-item[data-kind="icon"]',
  '.vs-item[data-kind="book"]',
  '.vs-item[data-kind="photo"]',
].join(", ");
// Which go beside the bio first; the rest may end up in the band under it
const RANK: Record<string, number> = { book: 0, card: 1, photo: 1.5, icon: 2 };
// When not everything fits beside the bio on one screen, the pieces try
// these smaller sizes first. If even the smallest leaves some over, they
// keep their full size and the rest lie in the band under the bio. The
// room between them shrinks faster than they do.
const SHRINK = [0.92, 0.85, 0.8, 0.75];

function sizeOf(item: HTMLElement): Piece {
  // An icon's name may be wider than the icon
  const name = item.querySelector<HTMLElement>(".ait-name");
  return {
    w: Math.max(item.offsetWidth, name?.scrollWidth ?? 0),
    h: item.offsetHeight,
    rank: RANK[item.dataset.kind ?? ""] ?? 2,
  };
}

function putAt(item: HTMLElement, x: number, y: number) {
  // The piece hangs off its strip over the bio, so its spot on the page
  // becomes a spot in the strip
  const strip = (item.offsetParent as HTMLElement | null) ?? item;
  const at = strip.getBoundingClientRect();
  item.style.left = `${Math.round(x - (at.left + window.scrollX))}px`;
  item.style.top = `${Math.round(y - (at.top + window.scrollY))}px`;
}

function clear(deck: HTMLElement, bio: HTMLElement) {
  delete deck.dataset.placed;
  deck.style.removeProperty("--vs-fit");
  bio.style.minHeight = "";
  bio.style.paddingTop = "";
  for (const item of deck.querySelectorAll<HTMLElement>(".vs-item")) {
    item.style.left = "";
    item.style.top = "";
  }
}

interface Laid {
  fit: number;
  sizes: Piece[];
  result: { band: number };
}

/** The widest room around the bio, then the largest pieces, that leave
    nothing for the band under it. When nothing does, the pieces keep their
    full size and the least room, and the rest lie in the band. */
function widest<T extends Laid>(frame: (fit: number, around: number) => T) {
  for (const around of AROUND_BIO) {
    for (const fit of [1, ...SHRINK]) {
      const laid = frame(fit, around);
      if (laid.result.band === 0) {
        return laid;
      }
    }
  }
  return frame(1, AROUND_BIO.at(-1) ?? 80);
}

/** Puts the bio in the middle of the screen and lays every piece out
    around it. Spots are on the page as it is with the page at the top. */
function lay(deck: HTMLElement, bio: HTMLElement, content: HTMLElement) {
  const sx = window.scrollX;
  const sy = window.scrollY;
  const width = document.documentElement.clientWidth;
  const screen = window.innerHeight;

  bio.style.paddingTop = "";
  bio.style.minHeight = "";
  const bioTop = bio.getBoundingClientRect().top + sy;
  const heroTop = bioTop - ABOVE_BIO;
  const heroBottom = screen - BELOW;

  // The words and the link under them sit in the very middle of the
  // screen, unless that would put them under the buttons along the top
  const link = deck.querySelector<HTMLElement>('.vs-item[data-kind="all"]');
  const linkRoom = link ? link.offsetHeight + LINK_GAP : 0;
  const group = content.getBoundingClientRect().height + linkRoom;
  const top = Math.max(
    bioTop,
    Math.min((screen - group) / 2, heroBottom - group)
  );
  bio.style.paddingTop = `${Math.round(top - bioTop)}px`;

  const words = content.getBoundingClientRect();
  const wordsBottom = words.bottom + sy;
  if (link) {
    putAt(
      link,
      words.left + sx + (words.width - link.offsetWidth) / 2,
      wordsBottom + LINK_GAP
    );
  }
  const bottom = Math.max(heroBottom, wordsBottom + linkRoom);

  // The same room on both sides, measured out from the bio's words
  const sidesAt = (around: number): [Box, Box] => {
    const inLeft = words.left + sx - around;
    const inRight = words.right + sx + around;
    const sideW = Math.max(0, Math.min(inLeft - EDGE, width - EDGE - inRight));
    return [
      { x: inLeft - sideW, y: heroTop, w: sideW, h: bottom - heroTop },
      { x: inRight, y: heroTop, w: sideW, h: bottom - heroTop },
    ];
  };
  const keepOut: Box[] = [
    {
      x: width - CORNER_NOTE.w,
      y: screen - CORNER_NOTE.h,
      w: CORNER_NOTE.w,
      h: CORNER_NOTE.h,
    },
  ];

  const items = [...deck.querySelectorAll<HTMLElement>(PIECES)];
  const bandTop = bottom + GAP_Y * 2;
  // Measuring the pieces makes the browser lay the page out, so each size
  // is measured once
  const measured = new Map<number, Piece[]>();
  const frame = (fit: number, around: number) => {
    deck.style.setProperty("--vs-fit", String(fit));
    let sizes = measured.get(fit);
    if (!sizes) {
      sizes = items.map(sizeOf);
      measured.set(fit, sizes);
    }
    return {
      fit,
      sizes,
      result: frameScatter({
        sides: sidesAt(around),
        page: { x: EDGE, w: width - EDGE * 2 },
        bandTop,
        pieces: sizes,
        keepOut,
        gapX: GAP_X,
        gapY: Math.round(GAP_Y * fit * fit),
        stray: STRAY,
        airy: AIRY,
      }),
    };
  };
  const laid = widest(frame);
  deck.style.setProperty("--vs-fit", String(laid.fit));
  const { sizes: pieces, result } = laid;
  for (const [index, item] of items.entries()) {
    const spot = result.spots[index];
    if (spot) {
      // A name wider than its icon hangs out evenly on both sides
      putAt(item, spot.x + (pieces[index].w - item.offsetWidth) / 2, spot.y);
    }
  }
  // The hero is as tall as the screen, and holds the band when there is one
  const end = result.band > 0 ? bandTop + result.band + BELOW : bottom;
  bio.style.minHeight = `${Math.round(end - bioTop)}px`;
}

/** Frames the bio with the ventures and books; renders nothing */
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
      lay(deck, bio, content);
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
    // The names under the icons are as wide as their font, once it is in
    document.fonts?.ready.then(ask);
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
