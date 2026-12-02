import type { GuestbookEntry } from "@/lib/guestbook";
import type { RoomStats } from "./stat-ids";

/* The latest global numbers and the guestbook's signatures, handed from the
   room's interface to the scene without loading three.js on this side. The
   scene looks at `version` as it draws, and repaints the screen and the
   book's pages when it has moved on.

   The signatures are kept by their place in the book: 0 is the first one
   ever signed. Only the pages somebody has turned to are fetched, so most
   places are empty until the book asks for them through `want`. */

export const guestFeed: {
  stats: RoomStats | null;
  /** How many signatures the book holds, or null before the first answer */
  total: number | null;
  /** The signatures fetched so far, by their place in the book */
  entries: Map<number, GuestbookEntry>;
  /** The ones this browser put there */
  mine: Set<string>;
  /** Asks for the signatures from this place on: set by the interface */
  want: ((from: number) => void) | null;
  version: number;
} = {
  stats: null,
  total: null,
  entries: new Map(),
  mine: new Set(),
  want: null,
  version: 0,
};

export function feedStats(stats: RoomStats) {
  guestFeed.stats = stats;
  guestFeed.version += 1;
}

/** A run of signatures that came back, and where in the book it starts */
export function feedEntries(
  entries: GuestbookEntry[],
  from: number,
  total: number
) {
  // Somebody signed or left since the last answer: the places have moved
  if (guestFeed.total !== null && guestFeed.total !== total) {
    guestFeed.entries.clear();
  }
  guestFeed.total = total;
  for (const [i, entry] of entries.entries()) {
    guestFeed.entries.set(from + i, entry);
  }
  guestFeed.version += 1;
}

/** The visitor just signed: theirs goes on the next free line */
export function feedSigned(entry: GuestbookEntry) {
  const at = guestFeed.total ?? 0;
  guestFeed.entries.set(at, entry);
  guestFeed.total = at + 1;
  guestFeed.mine.add(entry.id);
  guestFeed.version += 1;
}

/** Which signatures are this browser's own */
export function feedMine(ids: Iterable<string>) {
  guestFeed.mine = new Set(ids);
  guestFeed.version += 1;
}
