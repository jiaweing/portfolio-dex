import type { SearchNumbers, TopRow } from "./types";

/* Adds Search Console rows together. Clicks and impressions add up;
   position is averaged, weighted by impressions, the way Google does. */

interface Entry {
  clicks: number;
  impressions: number;
  /** position times impressions, summed */
  weighted: number;
}

export type SearchTally = Map<string, Entry>;

export const emptyTop = (): SearchTally => new Map();

export function addTop(
  tally: SearchTally,
  key: string,
  row: { clicks: number; impressions: number; position: number }
) {
  const entry = tally.get(key) ?? { clicks: 0, impressions: 0, weighted: 0 };
  entry.clicks += row.clicks;
  entry.impressions += row.impressions;
  entry.weighted += row.position * row.impressions;
  tally.set(key, entry);
}

const position = (e: Entry) =>
  e.impressions > 0 ? e.weighted / e.impressions : 0;

/** Everything in the tally as one set of numbers */
export function tallyNumbers(tally: SearchTally): SearchNumbers {
  const sum: Entry = { clicks: 0, impressions: 0, weighted: 0 };
  for (const e of tally.values()) {
    sum.clicks += e.clicks;
    sum.impressions += e.impressions;
    sum.weighted += e.weighted;
  }
  return {
    clicks: sum.clicks,
    impressions: sum.impressions,
    ctr: sum.impressions > 0 ? sum.clicks / sum.impressions : 0,
    position: position(sum),
  };
}

/** The `n` keys with the most clicks, then the most impressions */
export function topRows(tally: SearchTally, n: number): TopRow[] {
  return [...tally.entries()]
    .map(([key, e]) => ({
      key,
      clicks: e.clicks,
      impressions: e.impressions,
      position: position(e),
    }))
    .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)
    .slice(0, n);
}
