/* Stands in for the site's live events (meteor storms, a rocket launch, New
   Year). This room has none, so only the names its types use are left. */

export type LiveName = string;

/** When an event is timed to the clock */
export interface LiveWhen {
  at: number;
  year: number;
}

export type LiveStep = "body" | "outro" | "end";

/** One moment of an event */
export interface LiveBeat {
  say?: string;
  sfx?: string;
  count?: boolean;
}
