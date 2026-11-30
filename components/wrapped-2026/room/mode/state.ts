import { FIGURE_IDS } from "../figure-ids";
import type { RoomItem } from "../items";
import type { LiveName } from "../live";

/* The room's saved state and small shared types, split out of room-mode.tsx */

export type Status = "loading" | "ready" | "failed";

export const STORE = "u26-room-found";

// The things that only play, and what their tags say
export const TOYS: Record<string, string> = {
  pc: "The PC",
  fan: "The desk fan",
  bigFan: "The big fan",
  smallFan: "The little fan",
  aircon: "The aircon",
  lamp: "The light stick",
  hub: "The Nest Hub",
  console: "The Switch",
  speaker: "The Nest Mini",
  camera: "The camera",
  pocket: "The Pocket 3",
  yellow: "The red panda plush",
  guest: "The other chair",
  plush: "The plush pile",
  neon: "The neon",
  tree: "The tree",
  curtains: "The curtains",
};
export const STORE_SOUND = "u26-room-sound";
export const STORE_FIGURES = "u26-room-figures";

export function readFigures() {
  try {
    const saved = JSON.parse(
      window.localStorage.getItem(STORE_FIGURES) ?? "[]"
    );
    const valid = new Set<string>(FIGURE_IDS);
    return Array.isArray(saved)
      ? saved.filter((id): id is string => valid.has(id))
      : [];
  } catch {
    return [];
  }
}

export interface Toast {
  key: number;
  title: string;
  body?: string;
  /** The last one: an achievement, not just a count */
  big?: boolean;
  /** News of a live event, so no little face beside it */
  live?: boolean;
  /** How long it stays up, when not the usual */
  hold?: number;
}

/** A live event in progress, and how far along it is */
export interface LiveNow {
  name: LiveName;
  step: "warn" | "body" | "outro";
  /** The visitor asked for it, so the card does not say they waited */
  asked: boolean;
}

/** A word stamped across the room as an event goes along */
export interface LiveCall {
  key: number;
  text: string;
  /** A number of the countdown, which is set bigger than a word */
  count: boolean;
}

/** The room's music steps back for an event, a little longer than any lasts */
export const LIVE_DUCK = { level: 0.3, ms: 28_000 };

/** ?figures=all shows where every figure hides, for checking them */
export const revealFigures = () =>
  new URLSearchParams(window.location.search).get("figures") === "all";

export function readFound(valid: Set<string>) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORE) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter((id): id is string => valid.has(id))
      : [];
  } catch {
    return [];
  }
}

/** What the tag over the pointer says */
export function tagFor(items: RoomItem[], id: string | null) {
  if (!id) {
    return "";
  }
  return items.find((i) => i.id === id)?.thing ?? TOYS[id] ?? "";
}
