import { unstable_cache } from "next/cache";

import type { Activity } from "@/components/contribution-graph/types";

interface GitHubContributionsResponse {
  contributions: Activity[];
}

const API_URL =
  process.env.GITHUB_CONTRIBUTIONS_API_URL ||
  "https://github-contributions-api.jogruber.de";

/* The API allows 10 requests in 10 seconds per address and answers 429 past
   that. A build renders many pages at once and every one of them asks for its
   calendars, so the first burst always runs over the limit, and until 30 Nov
   2026 each refused page was built with an empty calendar. Three things
   prevent that now:
   - pages that ask for the same calendar at the same time share one request;
   - a refused page waits for the limit window to pass and asks the cache
     again, which by then usually holds the answer another page got;
   - a calendar that still fails is not asked for again for five minutes, so
     the rest of the build does not wait on it. */

const ATTEMPTS = 4;
const REQUEST_TIMEOUT_MS = 10_000;
// Kept well under Next's 60 second limit for rendering one static page
const DEADLINE_MS = 35_000;
const WINDOW_MS = 10_000;
const FAILURE_MEMO_MS = 5 * 60_000;
const RESET_SECONDS = /\bt=(\d+)/;

class RateLimitedError extends Error {
  readonly retryMs: number;

  constructor(key: string, retryMs: number) {
    super(`Contributions API responded 429 for ${key}`);
    this.name = "RateLimitedError";
    this.retryMs = retryMs;
  }
}

const inFlight = new Map<string, Promise<Activity[]>>();
const failedAt = new Map<string, number>();

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

/** How long the API asks to wait: Retry-After, or the seconds left in the
    window from its RateLimit header (`"10-in-10sec"; r=0; t=7`) */
function retryMs(res: Response): number {
  const retryAfter = Number(res.headers.get("retry-after"));
  if (Number.isFinite(retryAfter) && retryAfter > 0) {
    return Math.min(retryAfter * 1000, WINDOW_MS);
  }
  const reset = Number(
    res.headers.get("ratelimit")?.match(RESET_SECONDS)?.[1] ?? Number.NaN
  );
  if (Number.isFinite(reset) && reset > 0) {
    return Math.min(reset * 1000, WINDOW_MS);
  }
  return WINDOW_MS;
}

async function request(username: string, year: string): Promise<Activity[]> {
  const key = `${username}/${year}`;
  const res = await fetch(`${API_URL}/v4/${username}?y=${year}`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (res.status === 429) {
    throw new RateLimitedError(key, retryMs(res));
  }
  if (!res.ok) {
    throw new Error(`Contributions API responded ${res.status} for ${key}`);
  }
  const data = (await res.json()) as GitHubContributionsResponse;
  return data.contributions;
}

/** One request per calendar at a time, however many pages ask for it */
function requestOnce(username: string, year: string): Promise<Activity[]> {
  const key = `${username}/${year}`;
  const running = inFlight.get(key);
  if (running) {
    return running;
  }
  const failed = failedAt.get(key);
  if (failed !== undefined && Date.now() - failed < FAILURE_MEMO_MS) {
    return Promise.reject(
      new Error(`Contributions API failed for ${key} a moment ago`)
    );
  }
  const pending = request(username, year)
    .catch((error: unknown) => {
      if (!(error instanceof RateLimitedError)) {
        failedAt.set(key, Date.now());
      }
      throw error;
    })
    .finally(() => {
      inFlight.delete(key);
    });
  inFlight.set(key, pending);
  return pending;
}

// Failures are thrown inside the cache so they are not stored
const fetchContributions = unstable_cache(
  (username: string, year = "last") => requestOnce(username, year),
  ["github-contributions"],
  { revalidate: 86_400 }
);

async function loadContributions(
  username: string,
  year = "last"
): Promise<Activity[]> {
  const started = Date.now();
  for (let attempt = 1; ; attempt++) {
    try {
      // Every attempt reads the cache first, so a page that was refused
      // picks up the calendar another page or build worker stored meanwhile
      return await fetchContributions(username, year);
    } catch (error) {
      if (!(error instanceof RateLimitedError)) {
        throw error;
      }
      // The jitter spreads out the pages that were all refused together
      const wait = error.retryMs + 500 + Math.random() * 3000;
      const outOfTime = Date.now() - started + wait > DEADLINE_MS;
      if (attempt === ATTEMPTS || outOfTime) {
        failedAt.set(`${username}/${year}`, Date.now());
        throw error;
      }
      await sleep(wait);
    }
  }
}

// A calendar that cannot be loaded becomes an empty graph here, so a flaky
// API never takes down the page. /2026 fills the gap from its saved calendars.
export const getCachedContributions = (
  username: string,
  year?: string
): Promise<Activity[]> =>
  loadContributions(username, year).catch((error) => {
    console.error("Failed to load GitHub contributions", error);
    return [];
  });
