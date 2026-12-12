import { unstable_cache } from "next/cache";
import { allowWithin, getDb } from "@/lib/guestbook";
import { creds } from "@/lib/plausible";
import { aggregate, type FullRead, type SourceReads } from "./aggregate";
import { readCloudflare } from "./cloudflare";
import { readGsc } from "./gsc";
import {
  countWithin,
  type Limit,
  ReadKeeper,
  takeUpstreamRead,
  type Within,
} from "./keep";
import { isShown, PLAUSIBLE_SITES } from "./owned";
import { readPlausible } from "./plausible";
import type { DayRange } from "./range";

/* Reads all three sources for a range. Server only: the keys live in the
   server's env and never reach the page. A source without keys is left out.
   - A good read is kept for an hour. Preset ranges sit in the shared Next
     cache; custom ranges only in this server's memory, a few at a time, so
     visitors cannot grow the shared cache.
   - A read where a source failed or came back empty is kept for 5 minutes,
     so a broken key or an empty range does not send every visit upstream.
   - Callers asking for the same range at once share one read.
   - Reads that go upstream are capped for everyone together per hour.
     Custom ranges may use only 12 of the 20, so presets always have reads
     left, and are also capped per visitor. Over the cap, the last kept read for the
     range is shown, or the caller is told to come back later. */

const GOOD_MS = 3_600_000;
const FAILED_MS = 300_000;
/** A preset read in memory is checked against the shared cache this often */
const PRESET_MEMORY_MS = 300_000;
const KEPT_RANGES = 32;

/** Custom ranges one visitor may have read upstream per hour */
const CUSTOM_PER_VISITOR: Limit = { max: 6, windowSeconds: 3600 };

/** Thrown when a read would go over a cap and nothing is kept to show */
export class StatsBusyError extends Error {
  constructor() {
    super("All-sites stats are over their read budget");
  }
}

const keeper = new ReadKeeper<FullRead>(KEPT_RANGES);
const budgetCounters = new Map<string, { count: number; until: number }>();
const visitorCounters = new Map<string, { count: number; until: number }>();

/** The shared counter in Postgres, or this server's own without a database */
async function within(
  key: string,
  limit: Limit,
  counters: Map<string, { count: number; until: number }>
) {
  try {
    const db = await getDb();
    if (db) {
      return await allowWithin(db, key, limit);
    }
  } catch {
    console.error("All-sites budget: database unavailable, counting here");
  }
  return countWithin(counters, key, limit);
}

const budgetWithin: Within = (key, limit) => within(key, limit, budgetCounters);

/** Reads every source for the range, after taking one upstream read from
    the hourly budget (custom ranges from their smaller share). Over budget
    it throws StatsBusyError before any source is asked. */
export async function readAll(
  range: DayRange,
  preset: boolean,
  take: (preset: boolean) => Promise<boolean> = (p) =>
    takeUpstreamRead(p, budgetWithin)
): Promise<FullRead> {
  if (!(await take(preset))) {
    throw new StatsBusyError();
  }
  let failed = false;
  const guard = <T>(p: Promise<T | null>) =>
    p.catch(() => {
      failed = true;
      return null;
    });
  const [cloudflare, gsc] = await Promise.all([
    guard(readCloudflare(range)),
    guard(readGsc(range)),
  ]);
  // Plausible has no site list, so it is asked about every shown site it
  // tags plus every shown site the other two sources know
  const names = new Set<string>(
    [
      ...PLAUSIBLE_SITES,
      ...(cloudflare?.sites.keys() ?? []),
      ...(cloudflare?.zones.map((z) => z.zone) ?? []),
      ...(gsc?.sites.keys() ?? []),
    ].filter(isShown)
  );
  const plausible = await guard(readPlausible([...names], range));
  if ((creds() && !plausible?.size) || cloudflare?.partial) {
    failed = true;
  }
  const reads: SourceReads = { plausible, cloudflare, gsc };
  const full = aggregate(range, reads, new Date().toISOString());
  if (failed) {
    throw Object.assign(new Error("A source failed"), { full });
  }
  return full;
}

const presetRead = unstable_cache(
  (from: string, to: string) => readAll({ from, to }, true),
  ["all-sites-stats", "v2"],
  { revalidate: GOOD_MS / 1000, tags: ["all-sites-stats"] }
);

async function readAndKeep(
  key: string,
  range: DayRange,
  preset: boolean,
  visitor: string
) {
  if (
    !(
      preset ||
      (await within(
        `all-sites:custom:${visitor}`,
        CUSTOM_PER_VISITOR,
        visitorCounters
      ))
    )
  ) {
    throw new StatsBusyError();
  }
  try {
    const full = preset
      ? await presetRead(range.from, range.to)
      : await readAll(range, false);
    keeper.keep(key, full, preset ? PRESET_MEMORY_MS : GOOD_MS);
    return full;
  } catch (error) {
    const full = (error as { full?: FullRead }).full;
    if (full) {
      keeper.keep(key, full, FAILED_MS);
      return full;
    }
    throw error;
  }
}

/** All sites' numbers for the range. `preset` says the range is one of the
    picker's presets; `visitor` is who asked, for the per-visitor cap. */
export async function getAllSitesStats(
  range: DayRange,
  { preset, visitor }: { preset: boolean; visitor: string }
): Promise<FullRead> {
  const key = `${range.from}..${range.to}`;
  const kept = keeper.fresh(key);
  if (kept) {
    return kept;
  }
  try {
    return await keeper.share(key, () =>
      readAndKeep(key, range, preset, visitor)
    );
  } catch (error) {
    const last = keeper.last(key);
    if (last) {
      return last;
    }
    throw error;
  }
}
