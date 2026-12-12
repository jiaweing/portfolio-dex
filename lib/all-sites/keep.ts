/* In-memory helpers for the all-sites reads. Pure, so they are tested
   without the network or a database.
   - ReadKeeper keeps a bounded number of reads, each until its own time, and
     lets callers asking for the same key at once share one read.
   - countWithin is a fixed-window counter, used when the database is not
     there to hold the shared one. */

export class ReadKeeper<T> {
  private readonly entries = new Map<string, { value: T; until: number }>();
  private readonly running = new Map<string, Promise<T>>();
  private readonly max: number;

  constructor(max: number) {
    this.max = max;
  }

  /** The kept value while it is still current */
  fresh(key: string, now = Date.now()): T | undefined {
    const entry = this.entries.get(key);
    if (!entry || entry.until <= now) {
      return undefined;
    }
    // Used last, so evicted last
    this.entries.delete(key);
    this.entries.set(key, entry);
    return entry.value;
  }

  /** The kept value even after its time ran out, as a fallback */
  last(key: string): T | undefined {
    return this.entries.get(key)?.value;
  }

  keep(key: string, value: T, forMs: number, now = Date.now()) {
    this.entries.delete(key);
    this.entries.set(key, { value, until: now + forMs });
    while (this.entries.size > this.max) {
      const oldest = this.entries.keys().next().value;
      if (oldest === undefined) {
        break;
      }
      this.entries.delete(oldest);
    }
  }

  get size() {
    return this.entries.size;
  }

  /** Runs `read` once for callers that ask for the same key at once */
  share(key: string, read: () => Promise<T>): Promise<T> {
    const running = this.running.get(key);
    if (running) {
      return running;
    }
    const promise = read().finally(() => this.running.delete(key));
    this.running.set(key, promise);
    return promise;
  }
}

export interface Limit {
  max: number;
  windowSeconds: number;
}

/** Upstream reads per hour, all visitors together. One read is about 8
    Cloudflare calls and two Plausible queries per shown site. */
export const UPSTREAM_BUDGET: Limit = { max: 20, windowSeconds: 3600 };
/** The part of that budget custom ranges may use, so presets keep 8 */
export const CUSTOM_UPSTREAM_BUDGET: Limit = { max: 12, windowSeconds: 3600 };

export const UPSTREAM_KEY = "all-sites:upstream";
export const CUSTOM_UPSTREAM_KEY = "all-sites:upstream:custom";

/** Counts one use of `key` against `limit`; true while within it */
export type Within = (key: string, limit: Limit) => Promise<boolean>;

/** Takes one upstream read from the hourly budget. A custom range first
    takes from its own smaller share, so custom ranges alone can never use
    the reads kept for the presets. */
export async function takeUpstreamRead(preset: boolean, within: Within) {
  if (
    !(preset || (await within(CUSTOM_UPSTREAM_KEY, CUSTOM_UPSTREAM_BUDGET)))
  ) {
    return false;
  }
  return within(UPSTREAM_KEY, UPSTREAM_BUDGET);
}

/** Thrown when a read would go over a cap and nothing is kept to show */
export class StatsBusyError extends Error {
  constructor() {
    super("All-sites stats are over their read budget");
  }
}

/** Runs `read` only after `take` grants one upstream read; otherwise throws
    StatsBusyError without calling it. readAll goes through this. */
export async function withUpstreamRead<T>(
  preset: boolean,
  take: (preset: boolean) => Promise<boolean>,
  read: () => Promise<T>
): Promise<T> {
  if (!(await take(preset))) {
    throw new StatsBusyError();
  }
  return read();
}

const MAX_COUNTERS = 5000;

/** Counts one more use of `key` and says whether it is still within `limit` */
export function countWithin(
  counters: Map<string, { count: number; until: number }>,
  key: string,
  limit: Limit,
  now = Date.now()
) {
  for (const [k, c] of counters) {
    if (c.until <= now) {
      counters.delete(k);
    }
  }
  const current = counters.get(key);
  const entry =
    current && current.until > now
      ? { count: current.count + 1, until: current.until }
      : { count: 1, until: now + limit.windowSeconds * 1000 };
  counters.set(key, entry);
  while (counters.size > MAX_COUNTERS) {
    const oldest = counters.keys().next().value;
    if (oldest === undefined) {
      break;
    }
    counters.delete(oldest);
  }
  return entry.count <= limit.max;
}
