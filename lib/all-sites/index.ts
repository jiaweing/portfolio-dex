import { unstable_cache } from "next/cache";
import { creds } from "@/lib/plausible";
import { aggregate, type FullRead, type SourceReads } from "./aggregate";
import { readCloudflare } from "./cloudflare";
import { readGsc } from "./gsc";
import { PLAUSIBLE_SITES } from "./owned";
import { readPlausible } from "./plausible";
import type { DayRange } from "./range";

/* Reads all three sources for a range and keeps the result for an hour.
   Server only: the keys live in the server's env and never reach the page. A
   source without keys is left out. A read where a source with keys failed
   is not kept, so the next visit asks again instead of hiding that source
   for an hour. */

const REVALIDATE_SECONDS = 3600;

async function readAll(range: DayRange): Promise<FullRead> {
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
  // Plausible has no site list, so it is asked about every site it tags
  // plus every site the other two sources know
  const names = new Set<string>([
    ...PLAUSIBLE_SITES,
    ...(cloudflare?.sites.keys() ?? []),
    ...(cloudflare?.zones.map((z) => z.zone) ?? []),
    ...(gsc?.sites.keys() ?? []),
  ]);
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

const cachedRead = unstable_cache(
  (from: string, to: string) => readAll({ from, to }),
  ["all-sites-stats", "v1"],
  { revalidate: REVALIDATE_SECONDS, tags: ["all-sites-stats"] }
);

/** All sites' numbers for the range, from the hourly cache when it can */
export async function getAllSitesStats(range: DayRange): Promise<FullRead> {
  try {
    return await cachedRead(range.from, range.to);
  } catch (error) {
    const full = (error as { full?: FullRead }).full;
    if (full) {
      return full;
    }
    throw error;
  }
}
