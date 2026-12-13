"use client";

import { useEffect, useState } from "react";
import { onPageRestore } from "@/lib/page-restore";
import { decodePick, encodePick, PICK_KEY } from "@/lib/seasonal-pick";
import { currentSeason, SEASON_EFFECT, type SeasonEffect } from "@/lib/seasons";
import { loadItem, saveItem } from "@/lib/storage";

export const SEASONAL_EVENT = "seasonalEffectChange";

export type SeasonalEffect = SeasonEffect | null;

// The effect picked by hand, kept for the season it was picked in
// (lib/seasonal-pick.ts), so every page, Back, Forward and a reload start
// with it instead of the date's. Read from storage once, then kept here;
// undefined while there is no pick.
let picked: SeasonalEffect | undefined;
let pickRead = false;

function readPick(): SeasonalEffect | undefined {
  if (!pickRead) {
    pickRead = true;
    picked = decodePick(loadItem(PICK_KEY), currentSeason());
  }
  return picked;
}

/** The effect picked by hand this season, or undefined when none was */
export function pickedSeasonalEffect(): SeasonalEffect | undefined {
  return readPick();
}

function getDateEffect(): SeasonalEffect {
  const pick = readPick();
  if (pick !== undefined) {
    return pick;
  }
  const season = currentSeason();
  return season ? SEASON_EFFECT[season] : null;
}

export function useSeasonalEffect(): SeasonalEffect {
  const [effect, setEffect] = useState<SeasonalEffect>(null);

  useEffect(() => {
    setEffect(getDateEffect());

    const handler = (e: Event) => {
      setEffect((e as CustomEvent<{ effect: SeasonalEffect }>).detail.effect);
    };
    window.addEventListener(SEASONAL_EVENT, handler);
    return () => window.removeEventListener(SEASONAL_EVENT, handler);
  }, []);

  return effect;
}

const show = (effect: SeasonalEffect) =>
  window.dispatchEvent(new CustomEvent(SEASONAL_EVENT, { detail: { effect } }));

/** The visitor picked an effect by hand */
export function triggerSeasonalEffect(effect: SeasonalEffect) {
  picked = effect;
  pickRead = true;
  saveItem(PICK_KEY, encodePick(effect, currentSeason()));
  show(effect);
}

/** Shows an effect for a preview (like /2026?xmas=1) without taking it as
    the visitor's pick. Pass undefined when the preview ends, and the
    visitor's pick, or else the date's effect, comes back. */
export function previewSeasonalEffect(effect: SeasonalEffect | undefined) {
  show(effect === undefined ? getDateEffect() : effect);
}

// A page restored by Back or Forward reads the pick again: it may have been
// changed on another page meanwhile
if (typeof window !== "undefined") {
  onPageRestore(() => {
    const before = getDateEffect();
    pickRead = false;
    const now = getDateEffect();
    if (now !== before) {
      show(now);
    }
  });
}
