/* Which track goes with which season, and how a season is read from the
   site's seasonal effect or from the address (?music= or ?season=). */

import type { SeasonalEffect } from "@/hooks/use-seasonal-effect";
import type { TrackDef } from "./song";
import { creakyStairs, deskLamp, snowfall } from "./tracks-a";
import { lanternWalk, loveLetter, sparklers, springMeadow } from "./tracks-b";

export type TrackId =
  | "default"
  | "christmas"
  | "halloween"
  | "newyear"
  | "lunarnewyear"
  | "valentines"
  | "easter";

export const TRACKS: Record<TrackId, TrackDef> = {
  default: deskLamp,
  christmas: snowfall,
  halloween: creakyStairs,
  newyear: sparklers,
  lunarnewyear: lanternWalk,
  valentines: loveLetter,
  easter: springMeadow,
};

export const TRACK_IDS = Object.keys(TRACKS) as TrackId[];

const BY_EFFECT: Record<NonNullable<SeasonalEffect>, TrackId> = {
  snow: "christmas",
  embers: "halloween",
  confetti: "newyear",
  blossoms: "lunarnewyear",
  hearts: "valentines",
  eggs: "easter",
};

/** Every name a person might type in the address for each track */
const ALIASES: Record<string, TrackId> = {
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
  "new-year": "newyear",
  nye: "newyear",
  confetti: "newyear",
  lunarnewyear: "lunarnewyear",
  "lunar-new-year": "lunarnewyear",
  lunar: "lunarnewyear",
  cny: "lunarnewyear",
  blossoms: "lunarnewyear",
  valentines: "valentines",
  valentine: "valentines",
  hearts: "valentines",
  easter: "easter",
  eggs: "easter",
  spring: "easter",
};

/** ?music= wins, then ?season=; null when the address picks nothing */
export function forcedTrack(search: string): TrackId | null {
  const q = new URLSearchParams(search);
  for (const key of ["music", "season"]) {
    const value = q
      .get(key)
      ?.trim()
      .toLowerCase()
      .replace(/[\s_']/g, "");
    if (value && value in ALIASES) {
      return ALIASES[value] as TrackId;
    }
  }
  return null;
}

/** The track for the season showing now (picked by date or by hand) */
export function trackFor(effect: SeasonalEffect): TrackId {
  return effect ? BY_EFFECT[effect] : "default";
}
