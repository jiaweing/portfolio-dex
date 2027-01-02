import type { CalendarDay } from "@/lib/wrapped-2026-contributions";
import type { Channel } from "@/lib/wrapped-2026-data";

export interface PostTitle {
  title: string;
  slug: string;
}

export interface SocialSeries {
  key: Channel;
  label: string;
  icon: string;
  // Black logos that need flipping to white on the night print
  invertDark?: boolean;
  /** A channel without a link is only history */
  href?: string;
  // Follower counts, one a week, oldest first
  values: number[];
}

export interface WrappedData {
  days: CalendarDay[];
  posts: PostTitle[];
  postTotal: number;
  /** Posts dated in 2025, for the comparison */
  postTotalLast: number;
  perMonth: number[];
  social: SocialSeries[];
  socialSince: string;
}
