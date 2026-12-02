import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { readOwned } from "@/components/guestbook/owned";
import type { GuestbookEntry } from "@/lib/guestbook";
import { loadItem, loadList, saveItem, saveList } from "@/lib/storage";
import { LINES } from "../book-pages";
import { feedEntries, feedMine, feedStats, guestFeed } from "../guest-feed";
import type { RoomHandle } from "../scene/core/types";
import type { RoomStats, StatEvent } from "../stat-ids";

/* The room's share of the global tally. This browser gets a random id of
   its own, and tells the server once about each thing it reaches: opening
   the room, each find, figure and secret, and clearing the room. What was
   told already is kept, so nothing is sent twice. The totals that come
   back go to the scene's screen, and the guestbook's signatures to its
   book: the last pages when the room opens, and older ones as the visitor
   turns back to them. */

const STORE_BROWSER = "u26-room-browser";
const STORE_TOLD = "u26-room-told";
/** How often the screen asks for the latest totals while it is in view */
const POLL_MS = 45_000;
/** Signatures fetched at a time: the two pages of one spread */
const RUN = LINES * 2;

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

let sessionId: string | null = null;

/** This browser's random id: kept between visits where storage allows */
function browserId() {
  const saved = loadItem(STORE_BROWSER);
  if (saved && UUID.test(saved)) {
    return saved;
  }
  sessionId ??= crypto.randomUUID();
  saveItem(STORE_BROWSER, sessionId);
  return sessionId;
}

const keyOf = (e: StatEvent) => `${e.kind}:${e.id}`;
const isText = (v: unknown): v is string => typeof v === "string";

export function useRoomStats({
  ready,
  found,
  figures,
  secrets,
  total,
  handle,
}: {
  ready: boolean;
  found: string[];
  figures: string[];
  secrets: string[];
  total: number;
  handle: RefObject<RoomHandle | null>;
}) {
  const [stats, setStats] = useState<RoomStats | null>(null);
  const sending = useRef(false);
  /** The runs of signatures being fetched, so none is asked for twice */
  const asked = useRef(new Set<number>());

  /** A run of the guestbook's signatures from a place in the book. A
      negative place counts back from the newest. */
  const loadPages = useCallback(
    async (from: number) => {
      if (asked.current.has(from)) {
        return;
      }
      asked.current.add(from);
      try {
        const res = await fetch(`/api/guestbook?from=${from}&count=${RUN}`);
        if (!res.ok) {
          throw new Error(String(res.status));
        }
        const data = (await res.json()) as {
          entries: GuestbookEntry[];
          from: number;
          total: number;
        };
        feedEntries(data.entries, data.from, data.total);
        // The ones this browser signed, as far as they have been fetched
        const owned = readOwned();
        const mine = data.entries.filter((e) => owned[e.id]).map((e) => e.id);
        if (mine.length > 0) {
          feedMine([...guestFeed.mine, ...mine]);
        }
        handle.current?.redraw();
      } catch {
        // The page stays as it is: the book asks again when it is turned to
      } finally {
        asked.current.delete(from);
      }
    },
    [handle]
  );

  /** The pages the book lies open at: the last ones */
  const loadBook = useCallback(() => loadPages(-RUN), [loadPages]);

  const take = useCallback(
    (next: RoomStats) => {
      setStats(next);
      feedStats(next);
      // Somebody signed since the book was fetched: bring its pages up to date
      if (guestFeed.total !== null && guestFeed.total !== next.signatures) {
        loadBook();
      }
      handle.current?.redraw();
    },
    [handle, loadBook]
  );

  useEffect(() => {
    if (!ready) {
      return;
    }
    guestFeed.want = (from) => {
      loadPages(from);
    };
    loadBook();
    return () => {
      guestFeed.want = null;
    };
  }, [ready, loadPages, loadBook]);

  // Tell the server what is new since last time, a moment after it happens
  useEffect(() => {
    if (!ready) {
      return;
    }
    const t = window.setTimeout(() => {
      if (sending.current) {
        return;
      }
      const told = new Set(loadList(STORE_TOLD, isText));
      const events: StatEvent[] = [
        { kind: "visit", id: "" },
        ...found.map((id) => ({ kind: "find" as const, id })),
        ...figures.map((id) => ({ kind: "figure" as const, id })),
        ...secrets.map((id) => ({ kind: "secret" as const, id })),
      ];
      if (total > 0 && found.length >= total) {
        events.push({ kind: "clear", id: "" });
      }
      // The visit goes every time the room opens, so the totals come back
      const fresh = events.filter((e, i) => i === 0 || !told.has(keyOf(e)));
      sending.current = true;
      fetch("/api/room-stats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          browser: browserId(),
          events: fresh.slice(0, 40),
        }),
      })
        .then(async (res) => {
          if (!res.ok) {
            return;
          }
          const data = (await res.json()) as {
            stats: RoomStats;
            recorded: boolean;
          };
          // Turned away for now (too many from one place): try again later
          if (data.recorded) {
            for (const e of fresh.slice(0, 40)) {
              told.add(keyOf(e));
            }
            saveList(STORE_TOLD, [...told]);
          }
          take(data.stats);
        })
        .catch(() => {
          // Offline: it is all sent again next time
        })
        .finally(() => {
          sending.current = false;
        });
    }, 900);
    return () => window.clearTimeout(t);
  }, [ready, found, figures, secrets, total, take]);

  // Keep the screen fresh while the room is open and in view
  useEffect(() => {
    if (!ready) {
      return;
    }
    const poll = () => {
      if (document.hidden) {
        return;
      }
      fetch("/api/room-stats")
        .then(async (res) => {
          if (res.ok) {
            take(((await res.json()) as { stats: RoomStats }).stats);
          }
        })
        .catch(() => {
          // The last numbers stay up until the next try
        });
    };
    const id = window.setInterval(poll, POLL_MS);
    return () => window.clearInterval(id);
  }, [ready, take]);

  return { stats };
}
