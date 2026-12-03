import type { GuestbookEntry } from "@/lib/guestbook";

/* Where the signatures sit in the guestbook on /guestbook. Visitors put
   theirs anywhere on any page, the way stamps land in a passport. The page
   draws from this, and the server checks a chosen page against it. */

/** A signature's width, as a share of the page's */
export const SIG_WIDTH = 0.4;

const MIN_X = SIG_WIDTH / 2 + 0.03;
const MIN_Y = 0.12;
/** Two signatures closer than this, across and down, sit on each other */
const NEAR_X = SIG_WIDTH;
const NEAR_Y = 0.18;

const within = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

/** Keeps a spot far enough in that the signature and its name stay on the
    page */
export const clampSpot = (x: number, y: number) => ({
  x: within(x, MIN_X, 1 - MIN_X),
  y: within(y, MIN_Y, 1 - MIN_Y),
});

export interface Spot {
  x: number;
  y: number;
}

export interface Placed extends Spot {
  entry: GuestbookEntry;
  /** Its number in signing order, counted from 0 */
  place: number;
  /** The page it is on, counted from 1: the first page after the title */
  page: number;
}

/* Signatures without a page of their own come from the book in the room and
   from before visitors chose a spot. They go three to a page down a loose
   zigzag, each nudged a little by its own id, so they read as put down by
   hand too. */
const LOOSE: [number, number][] = [
  [0.33, 0.22],
  [0.66, 0.5],
  [0.37, 0.78],
];

/** A steady number from -1 to 1 out of an id, so a nudge never changes */
function nudge(id: string, salt: number) {
  let hash = salt;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 2001;
  }
  return hash / 1000 - 1;
}

const crowded = (spot: Spot, others: Spot[]) =>
  others.some(
    (o) => Math.abs(o.x - spot.x) < NEAR_X && Math.abs(o.y - spot.y) < NEAR_Y
  );

/** Where every signature sits, in signing order */
export function placeAll(entries: GuestbookEntry[]): Placed[] {
  // The spots visitors chose, page by page, so loose ones can keep clear
  const chosen = new Map<number, Spot[]>();
  for (const entry of entries) {
    if (entry.page !== null) {
      const list = chosen.get(entry.page) ?? [];
      list.push(clampSpot(entry.x, entry.y));
      chosen.set(entry.page, list);
    }
  }
  let slot = 0;
  const loose = (entry: GuestbookEntry) => {
    for (;;) {
      const page = 1 + Math.floor(slot / LOOSE.length);
      const [x, y] = LOOSE[slot % LOOSE.length];
      slot++;
      const spot = clampSpot(
        // The zigzag leans the other way on every second page
        (page % 2 === 0 ? 1 - x : x) + nudge(entry.id, 7) * 0.05,
        y + nudge(entry.id, 13) * 0.035
      );
      if (!crowded(spot, chosen.get(page) ?? [])) {
        return { page, ...spot };
      }
    }
  };
  return entries.map((entry, place) =>
    entry.page === null
      ? { entry, place, ...loose(entry) }
      : { entry, place, page: entry.page, ...clampSpot(entry.x, entry.y) }
  );
}

/** The last page with a signature on it, or 0 in an empty book */
export const lastSigned = (placed: Placed[]) =>
  placed.reduce((most, p) => Math.max(most, p.page), 0);

/** Pages after the title page: one past the last one signed on, so there
    is always a clean page to sign, and an even count with the title page
    so every spread is whole */
export function contentPages(placed: Placed[]) {
  const content = Math.max(1, lastSigned(placed)) + 1;
  return content % 2 === 0 ? content + 1 : content;
}

/** A clear spot for a signature whose owner didn't pick one: on the last
    page signed if it has room, or else on the clean page after it */
export function openSpot(
  placed: Placed[],
  random = Math.random
): Spot & { page: number } {
  const last = Math.max(1, lastSigned(placed));
  const there = placed.filter((p) => p.page === last);
  for (let tries = 0; tries < 40; tries++) {
    const spot = clampSpot(random(), random());
    if (!crowded(spot, there)) {
      return { ...spot, page: last };
    }
  }
  return { ...clampSpot(0.5, 0.3), page: last + 1 };
}
