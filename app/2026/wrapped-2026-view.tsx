import type { SocialSeries } from "@/components/wrapped-2026/types";
import { Wrapped2026 } from "@/components/wrapped-2026/wrapped-2026";
import { PLATFORM_CONFIG } from "@/data/social-growth";
import { getBlogPosts } from "@/lib/content";
import { CALENDAR_2026 } from "@/lib/wrapped-2026-contributions";
import { CHANNELS, SOCIAL_LINKS } from "@/lib/wrapped-2026-data";
import { SOCIAL_2026 } from "@/lib/wrapped-2026-social";

/* The whole 2026 Wrapped with the numbers the year ended on. /2026 renders
   it, and so does each chapter's own share page (/2026/tokens and the rest). */

const YEAR = "2026";

const CHANNEL_LOOKS = {
  ...PLATFORM_CONFIG,
  x: { label: "X", logo: "/logos/x.svg", invertOnDark: true },
};

export async function Wrapped2026View() {
  const allPosts = await getBlogPosts();

  const yearPosts = allPosts.filter((p) => p.date?.startsWith(YEAR));
  const lastYearPosts = allPosts.filter((p) => p.date?.startsWith("2025"));
  const perMonth = Array.from({ length: 12 }, () => 0);
  for (const p of yearPosts) {
    perMonth[Number(p.date.slice(5, 7)) - 1]++;
  }
  // A short run of titles spread across the whole year, not a dump of all
  // of them
  const step = Math.max(1, Math.floor(yearPosts.length / 24));
  const posts = yearPosts
    .filter((_, i) => i % step === 0)
    .slice(0, 24)
    .map((p) => ({ title: p.title, slug: p.slug }));

  // One point a week is plenty for a chart
  const snapshots = SOCIAL_2026.filter(
    (_s, i, all) => i % 7 === 0 || i === all.length - 1
  );
  const social: SocialSeries[] = CHANNELS.map((key) => ({
    key,
    label: CHANNEL_LOOKS[key].label,
    icon: CHANNEL_LOOKS[key].logo,
    invertDark: CHANNEL_LOOKS[key].invertOnDark,
    href: SOCIAL_LINKS[key],
    values: snapshots.map((s) => s[key] ?? 0),
  }));
  const first = SOCIAL_2026[0]?.date ?? `${YEAR}-05-04`;
  const socialSince = new Date(`${first}T00:00:00Z`).toLocaleDateString(
    "en-GB",
    {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    }
  );

  return (
    <Wrapped2026
      days={CALENDAR_2026}
      perMonth={perMonth}
      posts={posts}
      postTotal={yearPosts.length}
      postTotalLast={lastYearPosts.length}
      social={social}
      socialSince={socialSince}
    />
  );
}
