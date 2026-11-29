import type { SocialSeries } from "@/components/wrapped-2026/types";
import { Wrapped2026 } from "@/components/wrapped-2026/wrapped-2026";
import contributionsSnapshot from "@/data/contributions-2026.json";
import { socialGrowthData } from "@/data/social-growth";
import { getBlogPosts } from "@/lib/content";
import { getCachedContributions } from "@/lib/get-cached-contributions";
import { generateMetadata } from "@/lib/metadata";
import { SOCIAL_LINKS } from "@/lib/wrapped-2026-data";

export const metadata = generateMetadata({
  title: "2026 Wrapped",
  description:
    "I applied to 4,100 jobs and got 0 interviews, so I started my own company. My 2026.",
  url: "/2026",
});

export const revalidate = 86_400;

const YEAR = "2026";

// Twitch is left out: its scraped follower count jumps to a flat 6,000 in
// August, which is a scraper glitch, not growth
const PLATFORMS: Omit<SocialSeries, "values" | "href">[] = [
  {
    key: "youtube",
    label: "YouTube",
    icon: "/logos/youtube.svg",
  },
  {
    key: "threads",
    label: "Threads",
    icon: "/logos/threads.svg",
    invertDark: true,
  },
  {
    key: "x",
    label: "X",
    icon: "/logos/x.svg",
    invertDark: true,
  },
  {
    key: "instagram",
    label: "Instagram",
    icon: "/logos/instagram.svg",
    invertDark: true,
  },
  {
    key: "tiktok",
    label: "TikTok",
    icon: "/logos/tiktok.svg",
  },
];

export default async function Wrapped2026Page() {
  const [contributions, hqContributions, allPosts] = await Promise.all([
    getCachedContributions("jiaweing", YEAR),
    // amajorhq is Jia Wei's second GitHub account (created Jul 2026, used by
    // no one else), so its contributions count toward the same year.
    getCachedContributions("amajorhq", YEAR),
    getBlogPosts(),
  ]);

  // The contributions API rate limits during builds. Fall back to the
  // calendar saved on 27 Nov 2026 so the heatmap is never empty.
  const live = contributions.filter((d) => d.date.startsWith(YEAR));
  const base = live.length > 0 ? live : contributionsSnapshot;
  const hq = new Map(
    hqContributions
      .filter((d) => d.date.startsWith(YEAR))
      .map((d) => [d.date, d] as const)
  );
  const days = base.map((d) => {
    const extra = hq.get(d.date);
    return extra
      ? {
          ...d,
          count: d.count + extra.count,
          level: Math.max(d.level, extra.level),
        }
      : d;
  });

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
  const snapshots = socialGrowthData.filter(
    (_s, i, all) => i % 7 === 0 || i === all.length - 1
  );
  const social: SocialSeries[] = PLATFORMS.map((p) => ({
    ...p,
    href: SOCIAL_LINKS[p.key],
    values: snapshots.map((s) => s[p.key]),
  }));
  const first = socialGrowthData[0]?.date ?? `${YEAR}-05-04`;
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
      days={days}
      perMonth={perMonth}
      posts={posts}
      postTotal={yearPosts.length}
      postTotalLast={lastYearPosts.length}
      social={social}
      socialSince={socialSince}
    />
  );
}
