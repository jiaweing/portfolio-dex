"use client";

import { useEffect, useRef } from "react";
import { columnsAcross } from "@/lib/scatter-columns";
import { type Box, frameScatter, type Piece } from "@/lib/scatter-frame";
import { type Unit, unitsOf } from "@/lib/scatter-units";

/* On a wide screen the bio sits in the very middle of the screen, and the
   ventures, the two books and the photos frame it from one edge of the
   screen to the other, with the same room between them and the bio on
   both sides. They keep clear of the wheel nav at the left edge and the
   notes in the bottom right corner, and lie above and below both. They
   lie in a few small runs that lie over each other's edge, with bare
   table between the runs, and the app icons huddle together
   (lib/scatter-frame.ts, lib/scatter-units.ts). The bigger the screen,
   the more columns a side has, and then the bigger the pieces. What does
   not fit beside the bio lies in a band under it. On the way in they
   start as one pile over the bio's words and fly out to their spots
   (venture-scatter.css). Below a wide screen they stay in their pile and
   this does nothing. */

const WIDE = "(min-width: 80rem)";
// Least room between two pieces, across and down
const GAP_X = 40;
const GAP_Y = 28;
// How far a piece may stray out of its column, so the columns read loose
const STRAY = 12;
// Room between the bio's words and the nearest piece, on both sides. The
// widest that still has most of the pieces beside the bio wins, so the
// middle of the hero breathes; the last is the least it ever gets.
const AROUND_BIO = [170, 140, 110, 80];
// The share of the pieces that has to lie beside the bio for that room
const LEAST_BESIDE = 0.6;
// How much emptier the column next to the bio is kept than the outer ones,
// so the middle of the hero breathes and the pieces gather toward the edges
const AIRY = 0.2;
// Most pieces in one run, lying over each other's edge
const RUN = 3;
// A column is at least this much wider than its widest piece, so a run's
// pieces step left and right. One more column comes before a looser one:
// the columns are what take the frame out to the edges of the screen.
const LOOSE = 0.08;
// This much of every column beside the bio stays bare table
const AIR = 0.18;
// Room between the frame and the left and right edges of the screen
const MARGIN = 24;
// The band under the bio keeps this far from both edges: on the way down
// the page it passes the wheel nav, whose words reach this far in
const BAND_EDGE = 188;
// The wheel nav sits at the left edge, half way down the screen
// (WheelSidebarNav.tsx). Its box is wider than its words; on this page
// venture-scatter.css cuts this much off its right edge.
const NAV = 'nav[aria-label="Main"]';
const NAV_CUT = 44;
// The hero starts this far above the bio, just under the avatar and the
// buttons along the top of the page
const ABOVE_BIO = 16;
// The hero stops this far above the foot of the screen
const BELOW = 24;
// Room between the bio's words and the link to every venture under them
const LINK_GAP = 28;
// The notes that sit in the screen's bottom right corner on a first visit
const CORNER_NOTE = { w: 372, h: 184 };
// Most a piece leans while it waits in the pile, in degrees either way
const PILE_LEAN = 14;
// How far a piece lies off the middle of the pile, across and down, so the
// pile is a loose heap and not a neat stack
const PILE_SPREAD = { x: 34, y: 22 };

const PIECES = [
  '.vs-item[data-kind="card"]',
  '.vs-item[data-kind="icon"]',
  '.vs-item[data-kind="book"]',
  '.vs-item[data-kind="photo"]',
].join(", ");
// The pieces try these sizes, the largest first, so a very wide screen
// gets bigger pieces and not more bare table. When no size fits them all
// beside the bio, the size that fits the most wins and the rest lie in the
// band under the bio. The room between them shrinks faster than they do.
const FITS = [1.25, 1.15, 1.08, 1, 0.92, 0.85, 0.8];
// The room between two pieces grows with them up to here and no further
const MOST_GAP = 1.2;

function sizeOf(item: HTMLElement) {
  // An icon's name may be wider than the icon
  const name = item.querySelector<HTMLElement>(".ait-name");
  return {
    w: Math.max(item.offsetWidth, name?.scrollWidth ?? 0),
    h: item.offsetHeight,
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

const PILE_VARS = ["--z", "--px", "--py", "--pr", "--d"];

function clear(deck: HTMLElement, bio: HTMLElement) {
  delete deck.dataset.placed;
  deck.style.removeProperty("--vs-fit");
  bio.style.minHeight = "";
  bio.style.paddingTop = "";
  for (const item of deck.querySelectorAll<HTMLElement>(".vs-item")) {
    item.style.left = "";
    item.style.top = "";
    for (const name of PILE_VARS) {
      item.style.removeProperty(name);
    }
  }
}

/** The wheel nav's place on the screen, where it shows. Counted from how
    it is pinned and not from where it is drawn, so its way in and its
    turning never move the frame. */
function navBox(screen: number): Box | null {
  const nav = document.querySelector<HTMLElement>(NAV);
  if (!nav || nav.offsetWidth <= NAV_CUT) {
    return null;
  }
  return {
    x: 0,
    y: (screen - nav.offsetHeight) / 2,
    w: nav.offsetWidth - NAV_CUT,
    h: nav.offsetHeight,
  };
}

interface Laid {
  units: Unit[];
  result: { band: number; beside: number };
}

/** The most that lie beside the bio with this much room around it: the
    largest pieces that all fit there, or else the size that fits the most */
function fullest<T extends Laid>(
  frame: (fit: number, around: number) => T,
  around: number
) {
  let most: T | null = null;
  for (const fit of FITS) {
    const laid = frame(fit, around);
    if (laid.result.band === 0) {
      return laid;
    }
    if (!most || laid.result.beside > most.result.beside) {
      most = laid;
    }
  }
  return most;
}

/** The widest room around the bio that still has a fair share of the
    pieces beside it; the rest lie in the band under it. Room comes before
    a full hero: a few pieces with air around them read calmer than all of
    them packed in. */
function widest<T extends Laid>(frame: (fit: number, around: number) => T) {
  let most: T | null = null;
  for (const around of AROUND_BIO) {
    const laid = fullest(frame, around);
    if (!laid) {
      continue;
    }
    if (laid.result.beside >= laid.units.length * LEAST_BESIDE) {
      return laid;
    }
    if (!most || laid.result.beside > most.result.beside) {
      most = laid;
    }
  }
  return most ?? frame(1, AROUND_BIO.at(-1) ?? 80);
}

/** How a piece leans in the pile, the same on every visit */
const leanOf = (index: number) => (((index * 7919) % 29) / 14 - 1) * PILE_LEAN;

/** How far off the middle of the pile a piece lies, from -most to most */
const offOf = (index: number, by: number, most: number) =>
  (((index * by) % 31) / 15 - 1) * most;

/** Each piece's way in: where the pile is, seen from its spot, how it
    leans there and when it leaves. They leave in one sweep round the
    pile, from the left over the top to the right. */
function pileUp(
  placed: { item: HTMLElement; x: number; y: number }[],
  pile: { x: number; y: number }
) {
  const ways = placed.map(({ item, x, y }, index) => {
    const dx =
      pile.x + offOf(index, 4937, PILE_SPREAD.x) - (x + item.offsetWidth / 2);
    const dy =
      pile.y + offOf(index, 3251, PILE_SPREAD.y) - (y + item.offsetHeight / 2);
    return { item, dx, dy, turn: Math.atan2(-dy, -dx), index };
  });
  const order = [...ways].sort((a, b) => a.turn - b.turn);
  for (const [place, way] of order.entries()) {
    way.item.style.setProperty("--px", `${Math.round(way.dx)}px`);
    way.item.style.setProperty("--py", `${Math.round(way.dy)}px`);
    way.item.style.setProperty("--pr", `${leanOf(way.index).toFixed(1)}deg`);
    way.item.style.setProperty("--d", String(place));
  }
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

  // The same room on both sides, measured out from the bio's words to the
  // edges of the screen
  const sidesAt = (around: number): [Box, Box] => {
    const inLeft = words.left + sx - around;
    const inRight = words.right + sx + around;
    const sideW = Math.max(
      0,
      Math.min(inLeft - MARGIN, width - MARGIN - inRight)
    );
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
  const nav = navBox(screen);
  if (nav) {
    keepOut.push(nav);
  }

  const items = [...deck.querySelectorAll<HTMLElement>(PIECES)];
  const kinds = items.map((item) => item.dataset.kind ?? "");
  const bandTop = bottom + GAP_Y * 2;
  // Measuring the pieces makes the browser lay the page out, so each size
  // is measured once
  const measured = new Map<number, { w: number; h: number }[]>();
  const frame = (fit: number, around: number) => {
    deck.style.setProperty("--vs-fit", String(fit));
    let sizes = measured.get(fit);
    if (!sizes) {
      sizes = items.map(sizeOf);
      measured.set(fit, sizes);
    }
    const sides = sidesAt(around);
    // The icons huddle only where a huddle fits a column of the prints
    const print = Math.max(
      0,
      ...sizes.filter((_, index) => kinds[index] !== "icon").map((s) => s.w)
    );
    const column = columnsAcross(sides[0].w, print * (1 + LOOSE), GAP_X);
    const units = unitsOf(kinds, sizes, column.w);
    return {
      fit,
      sizes,
      units,
      result: frameScatter({
        sides,
        page: { x: BAND_EDGE, w: width - BAND_EDGE * 2 },
        bandTop,
        pieces: units.map((unit): Piece => unit.piece),
        keepOut,
        gapX: GAP_X,
        gapY: Math.round(GAP_Y * Math.min(fit * fit, MOST_GAP)),
        stray: STRAY,
        airy: AIRY,
        run: RUN,
        loose: LOOSE,
        air: AIR,
        hug: true,
      }),
    };
  };
  const laid = widest(frame);
  deck.style.setProperty("--vs-fit", String(laid.fit));
  const { sizes, units, result } = laid;
  const placed: { item: HTMLElement; x: number; y: number }[] = [];
  for (const [u, unit] of units.entries()) {
    const spot = result.spots[u];
    if (!spot) {
      continue;
    }
    for (const part of unit.parts) {
      const item = items[part.index];
      // A name wider than its icon hangs out evenly on both sides
      const x = spot.x + part.x + (sizes[part.index].w - item.offsetWidth) / 2;
      const y = spot.y + part.y;
      putAt(item, x, y);
      item.style.setProperty("--z", String(result.layers[u] ?? 1));
      placed.push({ item, x, y });
    }
  }
  // The pile they fly out of lies in the middle of the bio's words
  pileUp(placed, {
    x: words.left + sx + words.width / 2,
    y: words.top + sy + words.height / 2,
  });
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
