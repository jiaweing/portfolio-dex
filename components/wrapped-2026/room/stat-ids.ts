import { FIGURE_IDS } from "./figure-ids";
import { SECRET_IDS } from "./secrets";

/* What the room's global tally counts, shared by the room and the server
   that keeps the tally. The finds are the ids in items.ts: keep the two in
   step, or a new find is simply not counted. */

export const FIND_IDS = [
  "mail",
  "diploma",
  "phone",
  "chair",
  "light",
  "cup",
  "plaque",
  "medal",
  "bed",
  "crate",
  "monitors",
  "drawers",
  "posts",
  "tv",
] as const;

/** One thing a browser did in the room, counted once per browser */
export type StatKind = "visit" | "find" | "figure" | "secret" | "clear";

export interface StatEvent {
  kind: StatKind;
  /** Which find, figure or secret; empty for a visit or a clear */
  id: string;
}

/** The room's global totals, as the server hands them out */
export interface RoomStats {
  /** Browsers that have opened the room */
  visitors: number;
  /** Finds picked up, every browser's added together */
  finds: number;
  figures: number;
  /** How many browsers found each secret */
  secrets: Record<string, number>;
  /** Browsers that found all the finds */
  cleared: number;
  /** Browsers that found every little figure */
  collectors: number;
  /** Signatures on the guestbook wall */
  signatures: number;
}

export const STAT_IDS: Record<Exclude<StatKind, "visit" | "clear">, readonly string[]> =
  {
    find: FIND_IDS,
    figure: FIGURE_IDS,
    secret: SECRET_IDS,
  };

/** The two things in the room that are about the visitors, not the year */
export const GUEST_THINGS = ["guestbook", "stats"] as const;
export type GuestThing = (typeof GUEST_THINGS)[number];
export const isGuestThing = (id: string | null): id is GuestThing =>
  (GUEST_THINGS as readonly (string | null)[]).includes(id);
