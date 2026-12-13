/* The seasonal effect a visitor picked by hand, remembered in localStorage
   for the season it was picked in. Snow turned off in December stays off
   on every page, after Back and after a reload; when the next season
   starts, its own effect comes on again. Outside any season the pick lasts
   until a season starts. */

import { SEASON_EFFECT, type Season, type SeasonEffect } from "@/lib/seasons";

export const PICK_KEY = "seasonal-effect";

const EFFECTS = new Set<string>(Object.values(SEASON_EFFECT));

/** What is stored: the effect (null for none) and the season it was picked in */
export function encodePick(
  effect: SeasonEffect | null,
  season: Season | null
): string {
  return JSON.stringify({ effect, season });
}

/** The stored pick when it was made in `season`, else undefined (no pick) */
export function decodePick(
  raw: string | null,
  season: Season | null
): SeasonEffect | null | undefined {
  if (!raw) {
    return;
  }
  try {
    const saved = JSON.parse(raw) as { effect?: unknown; season?: unknown };
    if (saved.season !== season) {
      return;
    }
    if (saved.effect === null) {
      return null;
    }
    return typeof saved.effect === "string" && EFFECTS.has(saved.effect)
      ? (saved.effect as SeasonEffect)
      : undefined;
  } catch {
    return;
  }
}
