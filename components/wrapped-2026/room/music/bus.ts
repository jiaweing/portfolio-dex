/* The small, always-loaded half of the room's music: which season is
   playing, where the visitor's choice is kept, and the duck call a room live
   event can use to lower the music for a moment. The synth itself lives in
   ./engine and is only fetched once the visitor turns the music on. */

import {
  pickedSeasonalEffect,
  SEASONAL_EVENT,
  type SeasonalEffect,
} from "@/hooks/use-seasonal-effect";
import { clamp } from "@/lib/math";
import { currentSeason, type Season, seasonForEffect } from "@/lib/seasons";
import { isOff, queryParam } from "../query";

export type MusicSeason = Season | "default";

export const MUSIC_SEASONS: MusicSeason[] = [
  "default",
  "christmas",
  "halloween",
  "newyear",
  "lunarnewyear",
  "valentines",
  "easter",
];

/** localStorage key: "on" once the visitor turns the music on, else off */
export const STORE_MUSIC = "u26-room-music";

/** Window event the music listens to: detail { level, ms } */
export const MUSIC_DUCK_EVENT = "u26-room-music-duck";

export interface MusicDuck {
  /** Music volume while ducked, 0 (silent) to 1 (untouched) */
  level: number;
  /** How long to hold it down before easing back, in milliseconds */
  ms: number;
}

/**
 * Lower the room music for a while, for a live event that wants to be heard.
 * The music eases down to `level` (0 to 1 of its normal volume), holds for
 * `ms`, then eases back. A new call replaces the one before, so `duckMusic(1,
 * 0)` lifts a duck early. Safe to call when the music is off or not loaded.
 */
export function duckMusic(level: number, ms: number) {
  if (typeof window === "undefined") {
    return;
  }
  window.dispatchEvent(
    new CustomEvent<MusicDuck>(MUSIC_DUCK_EVENT, {
      detail: { level: clamp(level), ms: Math.max(0, ms) },
    })
  );
}

const ALIASES: Record<string, MusicSeason> = {
  default: "default",
  none: "default",
  off: "default",
  lofi: "default",
  christmas: "christmas",
  xmas: "christmas",
  snow: "christmas",
  halloween: "halloween",
  embers: "halloween",
  newyear: "newyear",
  ny: "newyear",
  confetti: "newyear",
  lunarnewyear: "lunarnewyear",
  lunar: "lunarnewyear",
  cny: "lunarnewyear",
  lny: "lunarnewyear",
  blossoms: "lunarnewyear",
  valentines: "valentines",
  valentine: "valentines",
  hearts: "valentines",
  easter: "easter",
  eggs: "easter",
};

/** A season from a name such as "christmas", "cny" or an effect name */
export function parseMusicSeason(value: string | null): MusicSeason | null {
  if (!value) {
    return null;
  }
  return ALIASES[value.toLowerCase().replace(/[^a-z]/g, "")] ?? null;
}

/**
 * The season the music starts in: ?season=<name> first (so any season can be
 * previewed), then ?xmas=1 (the room's own Christmas switch), then an effect
 * picked by hand earlier this visit, then the date, the same way the site
 * picks its seasonal effect.
 */
export function initialMusicSeason(
  search: string = window.location.search
): MusicSeason {
  const forced = parseMusicSeason(queryParam("season", search));
  if (forced) {
    return forced;
  }
  const xmas = queryParam("xmas", search);
  if (xmas !== null && !isOff(xmas)) {
    return "christmas";
  }
  const picked = pickedSeasonalEffect();
  if (picked !== undefined) {
    return seasonForEffect(picked) ?? "default";
  }
  return currentSeason() ?? "default";
}

/** Follow the effect picked by hand in the site's effect picker */
export function onSiteSeason(listener: (season: MusicSeason) => void) {
  const handler = (e: Event) => {
    const effect = (e as CustomEvent<{ effect: SeasonalEffect }>).detail
      ?.effect;
    listener(seasonForEffect(effect ?? null) ?? "default");
  };
  window.addEventListener(SEASONAL_EVENT, handler);
  return () => window.removeEventListener(SEASONAL_EVENT, handler);
}
