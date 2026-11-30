import type { LiveName } from "../live";

/* The shapes the room's interface passes between its parts */

export type Status = "loading" | "ready" | "failed";

export interface Toast {
  key: number;
  title: string;
  body?: string;
  /** The last one: an achievement, not just a count */
  big?: boolean;
  /** News of a live event, so no little face beside it */
  live?: boolean;
  /** A secret came out: the line over its name, such as which one it is */
  secret?: string;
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
