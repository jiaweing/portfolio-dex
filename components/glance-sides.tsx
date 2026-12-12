"use client";

import { type RefObject, useEffect, useState } from "react";
import "./glance-sides.css";
import type { TileSize } from "@/lib/glance-scatter";
import { SIDE_SIZE, sideScatter } from "@/lib/glance-sides";

/* On a very wide screen the At a glance tiles leave their block under the
   lists and lie down both sides of them: writing, present, achievements
   and past in the middle, the numbers loose on the table left and right
   (lib/glance-sides.ts). A tile comes in when it scrolls into view: it
   pops up at the edge of the lists and slides out to its spot, and its
   number counts up then. Narrower screens keep the block under the lists
   and this does nothing (glance-sides.css holds the same width). */

const SIDES = "(min-width: 105rem)";
// A tile starts its way in this far from the lists' edge
const NEAR = 8;
// Room under the band, when the lists are too short for every tile
const BELOW = 48;
// Most a tile leans before it slides out, in degrees either way
const LEAN = 9;
// Most it starts above or below its own row
const DRIFT = 28;
// A tile counts as seen once it is this far into the screen from the foot
const INTO_VIEW = "0px 0px -12% 0px";
const SPOT_VARS = ["--sx", "--sy", "--sz", "--px", "--py", "--pr", "--d"];

/** The same number from -1 to 1 for the same tile, on every visit */
const swing = (tile: number, by: number) => ((tile * by) % 31) / 15 - 1;

function clear(stage: HTMLElement, items: HTMLElement[]) {
  delete stage.dataset.placed;
  stage.style.removeProperty("--gs-fit");
  stage.style.paddingBottom = "";
  for (const item of items) {
    for (const name of SPOT_VARS) {
      item.style.removeProperty(name);
    }
  }
}

/** Puts every tile at its spot beside the lists. A spot is on the page;
    the tile hangs off the lists' own box, so it is handed over from there. */
function lay(stage: HTMLElement, items: HTMLElement[], sizes: TileSize[]) {
  // The band's room is not part of the lists
  stage.style.paddingBottom = "";
  const at = stage.getBoundingClientRect();
  const lists = {
    x: at.left + window.scrollX,
    y: at.top + window.scrollY,
    w: at.width,
    h: at.height,
  };
  const rem =
    Number.parseFloat(getComputedStyle(document.documentElement).fontSize) ||
    16;
  const laid = sideScatter({
    lists,
    width: document.documentElement.clientWidth,
    rem,
    sizes,
  });
  stage.style.setProperty("--gs-fit", String(laid.fit));
  for (const [tile, item] of items.entries()) {
    const spot = laid.spots[tile];
    if (!spot) {
      continue;
    }
    const w = SIDE_SIZE[sizes[tile]].w * rem * laid.fit;
    const isLeft = spot.x + w / 2 < lists.x + lists.w / 2;
    const from = isLeft ? lists.x - NEAR - w : lists.x + lists.w + NEAR;
    const set = (name: string, value: string) =>
      item.style.setProperty(name, value);
    set("--sx", `${Math.round(spot.x - lists.x)}px`);
    set("--sy", `${Math.round(spot.y - lists.y)}px`);
    set("--sz", String(laid.layers[tile] ?? 1));
    set("--px", `${Math.round(from - spot.x)}px`);
    set("--py", `${Math.round(swing(tile, 3251) * DRIFT)}px`);
    set("--pr", `${(swing(tile, 7919) * LEAN).toFixed(1)}deg`);
  }
  if (laid.band > 0) {
    stage.style.paddingBottom = `${Math.round(laid.band + BELOW * 2)}px`;
  }
  stage.dataset.placed = "";
}

/**
 * Lays the tiles of `box` down the sides of the lists on a very wide
 * screen. Returns which tiles have been seen there, in the order of the
 * stats, so each one's number can count up when it comes in.
 */
export function useGlanceSides(
  box: RefObject<HTMLElement | null>,
  sizes: TileSize[]
) {
  const [seen, setSeen] = useState<boolean[]>(() => sizes.map(() => false));

  useEffect(() => {
    const stage = box.current?.closest<HTMLElement>(".glance-sides");
    if (!(box.current && stage)) {
      return;
    }
    // The tiles in the order of the stats, whichever huddle holds them
    const items = [
      ...box.current.querySelectorAll<HTMLElement>(".gs-item"),
    ].sort((a, b) => Number(a.dataset.tile) - Number(b.dataset.tile));
    if (items.length !== sizes.length) {
      return;
    }
    const sides = window.matchMedia(SIDES);
    let frame = 0;
    let width = 0;
    let eye: IntersectionObserver | null = null;

    // Tiles that come into view together leave one after the other, from
    // the top down
    const onSeen = (entries: IntersectionObserverEntry[]) => {
      const fresh = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (fresh.length === 0) {
        return;
      }
      const tiles = new Set<number>();
      for (const [turn, entry] of fresh.entries()) {
        const item = entry.target as HTMLElement;
        item.style.setProperty("--d", String(turn));
        eye?.unobserve(item);
        tiles.add(items.indexOf(item));
      }
      setSeen((was) => was.map((one, tile) => one || tiles.has(tile)));
    };

    const run = () => {
      frame = 0;
      if (!sides.matches) {
        clear(stage, items);
        return;
      }
      lay(stage, items, sizes);
      if (!eye) {
        eye = new IntersectionObserver(onSeen, { rootMargin: INTO_VIEW });
        for (const item of items) {
          eye.observe(item);
        }
      }
    };
    const ask = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(run);
      }
    };
    const onResize = () => {
      const w = document.documentElement.clientWidth;
      if (w !== width) {
        width = w;
        ask();
      }
    };

    width = document.documentElement.clientWidth;
    ask();
    // The lists grow and shrink with their fonts and their rows
    const watch = new ResizeObserver(ask);
    watch.observe(stage);
    window.addEventListener("resize", onResize);
    sides.addEventListener("change", ask);
    return () => {
      window.cancelAnimationFrame(frame);
      watch.disconnect();
      eye?.disconnect();
      window.removeEventListener("resize", onResize);
      sides.removeEventListener("change", ask);
      clear(stage, items);
    };
  }, [box, sizes]);

  return seen;
}
