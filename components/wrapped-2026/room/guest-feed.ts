import type { GuestbookEntry } from "@/lib/guestbook";
import type { RoomStats } from "./stat-ids";

/* The latest global numbers and the newest signatures, handed from the
   room's interface to the scene without loading three.js on this side. The
   scene looks at `version` as it draws, and repaints the screen and the
   book's pages when it has moved on. */

export const guestFeed: {
  stats: RoomStats | null;
  recent: GuestbookEntry[];
  version: number;
} = { stats: null, recent: [], version: 0 };

export function feedStats(stats: RoomStats) {
  guestFeed.stats = stats;
  guestFeed.version += 1;
}

export function feedRecent(recent: GuestbookEntry[]) {
  guestFeed.recent = recent;
  guestFeed.version += 1;
}
