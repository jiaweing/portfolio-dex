import { type SocialSnapshot, socialGrowthData } from "@/data/social-growth";
import { CHANNELS } from "@/lib/wrapped-2026-data";

/* The social data goes on growing by a row a day after the year is over.
   2026 Wrapped reads it from here, so it always ends on 31 December. */

export const SOCIAL_2026: SocialSnapshot[] = socialGrowthData.filter((s) =>
  s.date.startsWith("2026")
);

/** Followers on one day, across the channels the page charts */
export const followersOn = (day: SocialSnapshot | undefined) =>
  day ? CHANNELS.reduce((sum, key) => sum + (day[key] ?? 0), 0) : 0;
