import contributionsSnapshot from "@/data/contributions-2026.json";
import {
  BACKSTAGE,
  CODE_STATS,
  HOOK,
  LINKEDIN,
  MILESTONES,
  THREADS,
  TOKSCALE,
  X_STATS,
} from "@/lib/wrapped-2026-data";

/* Everything the share features need to know about /2026: the headline
   numbers, one share card per chapter, and the links for each network.
   Every number comes from lib/wrapped-2026-data.ts or the saved
   contributions calendar, which is what the page itself prints. */

export const SITE_URL = "https://jiaweing.com";
export const WRAPPED_PATH = "/2026";
export const WRAPPED_URL = `${SITE_URL}${WRAPPED_PATH}`;
export const UTM_CAMPAIGN = "wrapped-2026";

const nf = new Intl.NumberFormat("en-US");

/** 261.7B, 1.38M, 83.4K */
function short(n: number) {
  if (n >= 1e9) {
    return `${(n / 1e9).toFixed(1)}B`;
  }
  if (n >= 1e6) {
    return `${(n / 1e6).toFixed(2)}M`;
  }
  if (n >= 1e3) {
    return `${(n / 1e3).toFixed(1)}K`;
  }
  return nf.format(n);
}

/** The calendar saved on 27 Nov 2026: the same figure the hero prints */
const CONTRIBUTIONS = contributionsSnapshot.reduce((s, d) => s + d.count, 0);

/** The headline numbers, formatted the way the page prints them */
export const HEADLINE = {
  applied: nf.format(HOOK.applied),
  interviews: String(HOOK.interviews),
  companies: String(HOOK.companies),
  tokens: short(TOKSCALE.tokens2026),
  tokscaleRank: `#${TOKSCALE.rank}`,
  contributions: nf.format(CONTRIBUTIONS),
  contributionsTimes: (CONTRIBUTIONS / CODE_STATS.contributions2025).toFixed(1),
  ryuApps: String(CODE_STATS.ryuApps),
  achievements: String(MILESTONES.length),
  threadsViews: short(THREADS.views),
} as const;

/** One line with the real numbers, for descriptions and alt text */
export const HEADLINE_LINE = `${HEADLINE.applied} job applications, ${HEADLINE.interviews} interviews, ${HEADLINE.companies} company started. ${HEADLINE.tokens} AI tokens, ${HEADLINE.contributions} GitHub contributions and Ryu with ${HEADLINE.ryuApps} apps inside.`;

export type Ink = "lime" | "pink" | "cyan" | "amber" | "magenta" | "indigo";

export interface ShareCard {
  /** In the share URL: /2026/<slug> */
  slug: string;
  /** The id of the section on the page */
  anchor: string;
  /** The label stuck on top, as the page prints it */
  chapter: string;
  title: string;
  big: string;
  bigLabel: string;
  /** Up to four smaller stats */
  chips: { value: string; label: string }[];
  ink: Ink;
  /** A hand-written note in the margin */
  note: string;
  /** The text a share starts with */
  text: string;
  /** For the meta description of the section's share page */
  description: string;
}

export const MAIN_CARD: ShareCard = {
  slug: "wrapped",
  anchor: "",
  chapter: "Jia Wei Ng",
  title: "2026 Wrapped",
  big: HEADLINE.applied,
  bigLabel: "job applications",
  chips: [
    { value: HEADLINE.interviews, label: "interviews" },
    { value: HEADLINE.companies, label: "company started" },
    { value: HEADLINE.tokens, label: "AI tokens" },
    { value: HEADLINE.contributions, label: "contributions" },
  ],
  ink: "pink",
  note: "the year I stopped waiting for permission.",
  text: `${HEADLINE.applied} job applications. ${HEADLINE.interviews} interviews. So Jia Wei started his own company. His 2026 Wrapped:`,
  description: `I applied to ${HEADLINE.applied} jobs, got ${HEADLINE.interviews} interviews and started my own company. My 2026 in numbers: ${HEADLINE.tokens} AI tokens, ${HEADLINE.contributions} GitHub contributions and Ryu with ${HEADLINE.ryuApps} apps.`,
};

export const SHARE_CARDS: ShareCard[] = [
  {
    slug: "applications",
    anchor: "queue",
    chapter: "Chapter 1",
    title: "Matchmaking failed",
    big: HEADLINE.applied,
    bigLabel: "job applications sent",
    chips: [
      { value: HEADLINE.interviews, label: "interviews" },
      { value: HEADLINE.companies, label: "company started" },
      { value: HOOK.likes, label: "likes on the post" },
    ],
    ink: "pink",
    note: "nobody is letting me in. fine.",
    text: `${HEADLINE.applied} job applications, ${HEADLINE.interviews} interviews. So Jia Wei hosted his own: he started a company.`,
    description: `Chapter 1 of Jia Wei Ng's 2026 Wrapped: ${HEADLINE.applied} job applications, ${HEADLINE.interviews} interviews, so he started his own company, A Major.`,
  },
  {
    slug: "founder",
    anchor: "founder",
    chapter: "Chapter 2",
    title: "New class: Founder",
    big: `${HEADLINE.achievements}/${HEADLINE.achievements}`,
    bigLabel: "achievements unlocked",
    chips: [
      { value: "CEO", label: "of A Major, full time" },
      { value: "Oct 29", label: "Ryu launched" },
      { value: "15h", label: "days, 7 days a week" },
    ],
    ink: "amber",
    note: "nobody hands you this class.",
    text: `New class unlocked: Founder. ${HEADLINE.achievements} of ${HEADLINE.achievements} achievements in Jia Wei's 2026 Wrapped.`,
    description: `Chapter 2 of Jia Wei Ng's 2026 Wrapped: full-time CEO of A Major, Ryu launched on Oct 29, and ${HEADLINE.achievements} of ${HEADLINE.achievements} achievements unlocked.`,
  },
  {
    slug: "grind",
    anchor: "grind",
    chapter: "Chapter 3",
    title: "The grind",
    big: HEADLINE.contributions,
    bigLabel: "GitHub contributions",
    chips: [
      { value: `${HEADLINE.contributionsTimes}x`, label: "last year" },
      { value: nf.format(CODE_STATS.pullRequests), label: "public PRs" },
      { value: nf.format(CODE_STATS.commits), label: "public commits" },
      { value: nf.format(CODE_STATS.issues), label: "issues" },
    ],
    ink: "lime",
    note: "one contribution at a time.",
    text: `${HEADLINE.contributions} GitHub contributions in 2026, ${HEADLINE.contributionsTimes}x the year before. The grind, from Jia Wei's 2026 Wrapped:`,
    description: `Chapter 3 of Jia Wei Ng's 2026 Wrapped: ${HEADLINE.contributions} GitHub contributions, ${nf.format(CODE_STATS.pullRequests)} public pull requests, ${nf.format(CODE_STATS.commits)} public commits and ${nf.format(CODE_STATS.issues)} issues.`,
  },
  {
    slug: "tokens",
    anchor: "tokens",
    chapter: "Side quest",
    title: "Tokens burned",
    big: HEADLINE.tokens,
    bigLabel: "AI tokens in 2026",
    chips: [
      { value: HEADLINE.tokscaleRank, label: "on Tokscale" },
      {
        value: `$${(TOKSCALE.cost2026 / 1000).toFixed(1)}K`,
        label: "of usage",
      },
      { value: String(TOKSCALE.activeDays2026), label: "active days" },
      {
        value: `${(TOKSCALE.peak.tokens / 1e9).toFixed(2)}B`,
        label: "on the best day",
      },
    ],
    ink: "cyan",
    note: "kept count by Tokscale.",
    text: `${HEADLINE.tokens} AI tokens burned in 2026, ${HEADLINE.tokscaleRank} on Tokscale. From Jia Wei's 2026 Wrapped:`,
    description: `Side quest in Jia Wei Ng's 2026 Wrapped: ${HEADLINE.tokens} AI tokens through the coding tools, ${HEADLINE.tokscaleRank} on Tokscale, across ${TOKSCALE.activeDays2026} active days.`,
  },
  {
    slug: "drops",
    anchor: "drops",
    chapter: "Chapter 4",
    title: "Item drops",
    big: HEADLINE.ryuApps,
    bigLabel: "apps inside Ryu",
    chips: [
      { value: `${CODE_STATS.models}+`, label: "models" },
      { value: `${CODE_STATS.mcpTools}+`, label: "MCP tools" },
      { value: String(BACKSTAGE.releases), label: "Backstage releases" },
      { value: String(CODE_STATS.amajorRepos), label: "new repos" },
    ],
    ink: "amber",
    note: "handle with care.",
    text: `Ryu dropped with ${HEADLINE.ryuApps} apps, ${CODE_STATS.models}+ models and ${CODE_STATS.mcpTools}+ MCP tools. Everything Jia Wei shipped in 2026:`,
    description: `Chapter 4 of Jia Wei Ng's 2026 Wrapped: Ryu with ${HEADLINE.ryuApps} apps, ${CODE_STATS.models}+ models and ${CODE_STATS.mcpTools}+ MCP tools, Backstage with ${BACKSTAGE.releases} releases, and ${CODE_STATS.amajorRepos} new repos at A Major.`,
  },
  {
    slug: "live",
    anchor: "broadcast",
    chapter: "Chapter 5",
    title: "Now live",
    big: HEADLINE.threadsViews,
    bigLabel: "views on Threads",
    chips: [
      { value: "0", label: "followers on May 4" },
      { value: short(LINKEDIN.impressions), label: "LinkedIn impressions" },
      { value: short(X_STATS.impressions), label: "X impressions" },
    ],
    ink: "magenta",
    note: "live every single day.",
    text: `From 0 followers on May 4 to ${HEADLINE.threadsViews} views on Threads. Jia Wei went live every day in 2026:`,
    description: `Chapter 5 of Jia Wei Ng's 2026 Wrapped: live from zero followers on May 4, ${HEADLINE.threadsViews} views on Threads, ${nf.format(LINKEDIN.impressions)} LinkedIn impressions and ${nf.format(X_STATS.impressions)} on X.`,
  },
];

export function findCard(slug: string): ShareCard | undefined {
  if (slug === MAIN_CARD.slug) {
    return MAIN_CARD;
  }
  return SHARE_CARDS.find((c) => c.slug === slug);
}

/* ---------- Links ---------- */

export const NETWORKS = [
  "x",
  "threads",
  "linkedin",
  "whatsapp",
  "telegram",
  "reddit",
  "bluesky",
  "facebook",
  "email",
] as const;

export type Network = (typeof NETWORKS)[number];

export const NETWORK_LABEL: Record<Network | "copy" | "native", string> = {
  x: "X",
  threads: "Threads",
  linkedin: "LinkedIn",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  reddit: "Reddit",
  bluesky: "Bluesky",
  facebook: "Facebook",
  email: "Email",
  copy: "Copy link",
  native: "Share",
};

/**
 * The link a share points at. A chapter gets its own page, so it unfurls
 * with its own card, and the hash takes the reader straight to it.
 */
export function shareUrl(card: ShareCard, source: string, origin = SITE_URL) {
  const path =
    card.slug === MAIN_CARD.slug
      ? WRAPPED_PATH
      : `${WRAPPED_PATH}/${card.slug}`;
  const url = new URL(path, origin);
  url.searchParams.set("utm_source", source);
  url.searchParams.set("utm_medium", "social");
  url.searchParams.set("utm_campaign", UTM_CAMPAIGN);
  if (card.slug !== MAIN_CARD.slug) {
    url.searchParams.set("utm_content", card.slug);
    url.hash = card.anchor;
  }
  return url.toString();
}

/** Where each network's share button goes */
export function networkHref(
  network: Network,
  card: ShareCard,
  origin?: string
) {
  const url = shareUrl(card, network, origin);
  const text = card.text;
  const e = encodeURIComponent;
  switch (network) {
    case "x":
      return `https://x.com/intent/post?text=${e(text)}&url=${e(url)}`;
    case "threads":
      return `https://www.threads.com/intent/post?text=${e(`${text} ${url}`)}`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}`;
    case "whatsapp":
      return `https://wa.me/?text=${e(`${text} ${url}`)}`;
    case "telegram":
      return `https://t.me/share/url?url=${e(url)}&text=${e(text)}`;
    case "reddit":
      return `https://www.reddit.com/submit?url=${e(url)}&title=${e(text)}`;
    case "bluesky":
      return `https://bsky.app/intent/compose?text=${e(`${text} ${url}`)}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`;
    case "email":
      return `mailto:?subject=${e("Jia Wei's 2026 Wrapped")}&body=${e(`${text}\n\n${url}`)}`;
    default:
      return url;
  }
}

/** The PNG of a card: wide for posts, tall for stories */
export function cardImagePath(card: ShareCard, format: "wide" | "story") {
  return `${WRAPPED_PATH}/card/${card.slug}${format === "story" ? "?format=story" : ""}`;
}
