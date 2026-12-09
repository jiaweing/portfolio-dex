import { readOwned } from "@/components/guestbook/owned";
import type { GuestbookEntry } from "@/lib/guestbook";
import { type Placed, placeAll } from "@/lib/guestbook-layout";
import type { PageSpot } from "./book-pages";
import type { RoomStats } from "./stat-ids";

/* The latest global numbers and the guestbook's signatures, handed from the
   room's interface to the scene without loading three.js on this side. The
   scene looks at `version` as it draws, and repaints the screen and the
   book's pages when it has moved on.

   The signatures are the guestbook page's own: every one, with the page
   and the spot it was put on, laid out by the same code (placeAll). */

/** Stands in for a signature this browser put in the book but holds no
    key to, so it is not offered the pen again */
const ELSEWHERE = "elsewhere";

export const guestFeed: {
  stats: RoomStats | null;
  /** Every signature, in the order they were signed, or null before the
      first answer */
  entries: GuestbookEntry[] | null;
  /** Where each of them sits in the book */
  placed: Placed[];
  /** The ones this browser put there */
  mine: Set<string>;
  /** Asks for a fresh copy of the signatures: set by the interface */
  want: (() => void) | null;
  version: number;
} = {
  stats: null,
  entries: null,
  placed: [],
  mine: new Set(),
  want: null,
  version: 0,
};

export function feedStats(stats: RoomStats) {
  guestFeed.stats = stats;
  guestFeed.version += 1;
}

function lay(entries: GuestbookEntry[]) {
  guestFeed.entries = entries;
  guestFeed.placed = placeAll(entries);
  guestFeed.version += 1;
}

/** Every signature, as the guestbook's API gave them */
export function feedEntries(entries: GuestbookEntry[]) {
  const owned = readOwned();
  guestFeed.mine = new Set([
    ...entries.filter((e) => owned[e.id]).map((e) => e.id),
    ...(guestFeed.mine.has(ELSEWHERE) ? [ELSEWHERE] : []),
  ]);
  lay(entries);
}

/** The visitor just signed: theirs goes where they put it */
export function feedSigned(entry: GuestbookEntry) {
  guestFeed.mine.add(entry.id);
  lay([...(guestFeed.entries ?? []), entry]);
}

/** The server says this browser signed already, with a key it no longer
    holds */
export function feedSignedElsewhere() {
  guestFeed.mine.add(ELSEWHERE);
  guestFeed.version += 1;
}

/** Puts this browser's own signature down at another spot on its page, the
    way the guestbook page does: at once here, and back if the server says
    no. `changed` is told each time the book has something new to draw. */
export function moveMine(id: string, spot: PageSpot, changed: () => void) {
  const token = readOwned()[id];
  const before = guestFeed.entries?.find((e) => e.id === id);
  if (!(token && before)) {
    return;
  }
  const put = (to: GuestbookEntry) => {
    lay((guestFeed.entries ?? []).map((e) => (e.id === id ? to : e)));
    changed();
  };
  // It stays on the page it was on; only the spot changes
  put({ ...before, x: spot.x, y: spot.y, page: before.page ?? spot.page });
  fetch(`/api/guestbook/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, ...spot }),
  })
    .then((res) => {
      if (!res.ok) {
        put(before);
      }
    })
    .catch(() => put(before));
}
