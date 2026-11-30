/* One piece of music per season, all original and all generative: chords
   are voiced by hand, and every melody, arpeggio and fill is grown bar by
   bar from a seeded random walk over the season's scale, so nothing here is
   (or quotes) an existing tune. Each piece is a function that, given a bar
   number and its start time, schedules that bar. */

import type { MusicSeason } from "./bus";
import { lofi } from "./pieces/lofi";
import { easter, lunar, valentines } from "./pieces/spring";
import type { Composer } from "./pieces/theory";
import { christmas, halloween, newyear } from "./pieces/year-end";

export const PIECES: Record<MusicSeason, Composer> = {
  default: lofi,
  christmas,
  halloween,
  newyear,
  lunarnewyear: lunar,
  valentines,
  easter,
};
