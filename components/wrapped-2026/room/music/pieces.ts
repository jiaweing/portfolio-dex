/* One piece of music per season. All but one are original and generative:
   chords are voiced by hand, and every melody, arpeggio and fill is grown
   bar by bar from a seeded random walk over the season's scale, so they
   quote no existing tune. Christmas is the exception, on purpose: it plays
   the classic carols. Each piece is a function that, given a bar number and
   its start time, schedules that bar. */

import type { MusicSeason } from "./bus";
import { christmas } from "./pieces/christmas";
import { lofi } from "./pieces/lofi";
import { easter, lunar, valentines } from "./pieces/spring";
import type { Composer } from "./pieces/theory";
import { halloween, newyear } from "./pieces/year-end";

export const PIECES: Record<MusicSeason, Composer> = {
  default: lofi,
  christmas,
  halloween,
  newyear,
  lunarnewyear: lunar,
  valentines,
  easter,
};
