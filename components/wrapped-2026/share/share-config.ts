import { socialGrowthData } from "@/data/social-growth";
import { nf } from "@/lib/format";
import { SNAPSHOT_CONTRIBUTIONS } from "@/lib/wrapped-2026-contributions";
import {
  AI_BILL,
  BACKSTAGE,
  CHANNELS,
  CLAUDE_CLOUD,
  CODE_STATS,
  GITHUB_PROFILE,
  HOOK,
  LAST_YEAR,
  LINKEDIN,
  MILESTONES,
  THREADS,
  TOKSCALE,
  X_STATS,
} from "@/lib/wrapped-2026-data";

/* Everything the share features need to know about /2026: the headline
   numbers, one share card per chapter, and the links for each network.
   Every number comes from lib/wrapped-2026-data.ts, the saved contributions
   calendar or the social growth data, which is what the page itself prints.
   scripts/generate-2026-share-cards.ts draws the PNGs in public/2026/og from
   these same cards, so a preview and the page never disagree. */

export const SITE_URL = "https://jiaweing.com";
export const WRAPPED_PATH = "/2026";
export const WRAPPED_URL = `${SITE_URL}${WRAPPED_PATH}`;
export const UTM_CAMPAIGN = "wrapped-2026";
/** Where the finished cards live in /public */
export const CARD_DIR = `${WRAPPED_PATH}/og`;

/** 261.7B, 1.38M, 83.4K */
function abbreviate(n: number) {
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

const dollars = (n: number) => `$${nf.format(n)}`;

/** Followers across the channels the page charts, on the last day of the
    social data */
const LAST_SOCIAL = socialGrowthData.at(-1);
const FOLLOWERS = LAST_SOCIAL
  ? CHANNELS.reduce((sum, key) => sum + LAST_SOCIAL[key], 0)
  : 0;

/** The headline numbers, formatted the way the page prints them */
export const HEADLINE = {
  applied: nf.format(HOOK.applied),
  interviews: String(HOOK.interviews),
  companies: String(HOOK.companies),
  tokens: abbreviate(TOKSCALE.tokens2026),
  /** What the year's AI cost, coding tools and Claude cloud agents */
  aiBill: `$${(AI_BILL.total / 1000).toFixed(1)}K`,
  /** The bill spread over the days it covers, to the nearest $10 */
  aiPerDay: String(Math.round(AI_BILL.total / AI_BILL.days / 10) * 10),
  tokscaleRank: `#${TOKSCALE.rank}`,
  /* The calendars of both accounts as saved on 30 Nov 2026. The cards are
     drawn ahead of time, so they print this figure; the page counts live. */
  contributions: nf.format(SNAPSHOT_CONTRIBUTIONS),
  contributionsTimes: (
    SNAPSHOT_CONTRIBUTIONS / CODE_STATS.contributions2025
  ).toFixed(1),
  ryuApps: String(CODE_STATS.ryuApps),
  achievements: String(MILESTONES.length),
  threadsViews: abbreviate(THREADS.views),
} as const;

/** One line with the real numbers, for descriptions and alt text */
export const HEADLINE_LINE = `${HEADLINE.applied} job applications, ${HEADLINE.interviews} interviews, ${HEADLINE.companies} company started. ${HEADLINE.tokens} AI tokens and ${HEADLINE.aiBill} spent on AI, ${HEADLINE.contributions} GitHub contributions and Ryu with ${HEADLINE.ryuApps} apps inside.`;

export type Ink =
  | "lime"
  | "pink"
  | "cyan"
  | "amber"
  | "magenta"
  | "indigo"
  | "green";

export interface ShareCard {
  /** In the share URL, /2026/<slug>, and the card's file name */
  slug: string;
  /** The id of the section on the page */
  anchor: string;
  /** The label stuck on top, as the page prints it */
  chapter: string;
  title: string;
  /** The title as the card sets it, one entry per line */
  lines: string[];
  /** The line under the title on the card */
  lede: string;
  big: string;
  bigLabel: string;
  /** Under the big number, after a dashed rule */
  bigFoot: string;
  /** A round sticker on the corner of the stat card */
  sticker?: { value: string; label: string };
  /** Up to four smaller stats */
  chips: { value: string; label: string }[];
  /** What the square and portrait posters lead with, in the third person */
  brag?: {
    lead: string;
    value: string;
    tail: string;
    /** The posters' sticker when it differs from the card's own */
    sticker?: { value: string; label: string };
  };
  /** The recap's card is a page of patch notes instead of a number */
  notes?: { head: string; ink: Ink; text: string }[];
  ink: Ink;
  /** A hand-written note in the margin */
  note: string;
  /** The text a share starts with */
  text: string;
  /** For the meta description of the section's share page */
  description: string;
  /** Describes the card image, for alt text */
  alt: string;
}

export const MAIN_CARD: ShareCard = {
  slug: "wrapped",
  anchor: "",
  chapter: "Jia Wei Ng",
  title: "2026 Wrapped",
  lines: ["2026", "Wrapped"],
  lede: `I applied to ${HEADLINE.applied} jobs and got ${HEADLINE.interviews} interviews. So I started my own company.`,
  big: HEADLINE.applied,
  bigLabel: "Applications sent",
  bigFoot: `Interviews: ${HEADLINE.interviews}`,
  brag: {
    lead: "Jia Wei applied to",
    value: HEADLINE.applied,
    tail: "jobs, then started a company",
    sticker: { value: HEADLINE.interviews, label: "interviews" },
  },
  chips: [
    { value: HEADLINE.contributions, label: "contributions" },
    { value: HEADLINE.aiBill, label: "spent on AI" },
    { value: `Ryu, ${HEADLINE.ryuApps}`, label: "apps inside" },
  ],
  ink: "pink",
  note: "The year I stopped waiting for permission.",
  text: `${HEADLINE.applied} job applications. ${HEADLINE.interviews} interviews. So Jia Wei started his own company. His 2026 Wrapped:`,
  description: `I applied to ${HEADLINE.applied} jobs, got ${HEADLINE.interviews} interviews and started my own company. My 2026 in numbers: ${HEADLINE.tokens} AI tokens, ${HEADLINE.aiBill} spent on AI, ${HEADLINE.contributions} GitHub contributions and Ryu with ${HEADLINE.ryuApps} apps.`,
  alt: `Jia Wei Ng's 2026 Wrapped: ${HEADLINE.applied} applications sent, ${HEADLINE.interviews} interviews, ${HEADLINE.contributions} contributions, ${HEADLINE.tokens} tokens, ${HEADLINE.aiBill} spent on AI and Ryu with ${HEADLINE.ryuApps} apps inside.`,
};

export const SHARE_CARDS: ShareCard[] = [
  {
    slug: "queue",
    anchor: "queue",
    chapter: "Chapter 1",
    title: "Matchmaking failed",
    lines: ["Matchmaking", "failed"],
    lede: "The year starts in a queue that never popped.",
    big: HEADLINE.applied,
    bigLabel: "Applications sent",
    bigFoot: "Quick play: find a job",
    sticker: { value: HEADLINE.interviews, label: "interviews" },
    brag: {
      lead: "Jia Wei sent",
      value: HEADLINE.applied,
      tail: "job applications in 2026",
    },
    chips: [
      { value: HEADLINE.companies, label: "company started" },
      { value: HOOK.likes, label: "likes on the post" },
    ],
    ink: "pink",
    note: "nobody is letting me in. fine.",
    text: `${HEADLINE.applied} job applications, ${HEADLINE.interviews} interviews. So Jia Wei hosted his own: he started a company.`,
    description: `Chapter 1 of Jia Wei Ng's 2026 Wrapped: ${HEADLINE.applied} job applications, ${HEADLINE.interviews} interviews, so he started his own company, A Major.`,
    alt: `Chapter 1, Matchmaking failed: ${HEADLINE.applied} applications sent and ${HEADLINE.interviews} interviews.`,
  },
  {
    slug: "founder",
    anchor: "founder",
    chapter: "Chapter 2",
    title: "New class: Founder",
    lines: ["New class:", "Founder"],
    lede: "Nobody hands you this class. You pick it.",
    big: `${HEADLINE.achievements}/${HEADLINE.achievements}`,
    bigLabel: "Achievements unlocked",
    bigFoot: "From student to CEO in one year",
    sticker: { value: "CEO", label: "of A Major" },
    brag: {
      lead: "Jia Wei unlocked",
      value: `${HEADLINE.achievements}/${HEADLINE.achievements}`,
      tail: "achievements as a founder",
    },
    chips: [
      { value: "Ryu", label: "launched Oct 29" },
      { value: "Backstage", label: "shipped" },
      { value: "Anthropic", label: "partner" },
      { value: "15 hour", label: "days, 7 a week" },
    ],
    ink: "amber",
    note: `${HEADLINE.achievements} of ${HEADLINE.achievements} unlocked`,
    text: `New class unlocked: Founder. ${HEADLINE.achievements} of ${HEADLINE.achievements} achievements in Jia Wei's 2026 Wrapped.`,
    description: `Chapter 2 of Jia Wei Ng's 2026 Wrapped: full-time CEO of A Major, Ryu launched on Oct 29, and ${HEADLINE.achievements} of ${HEADLINE.achievements} achievements unlocked.`,
    alt: `Chapter 2, New class: Founder. ${HEADLINE.achievements} of ${HEADLINE.achievements} achievements unlocked.`,
  },
  {
    slug: "grind",
    anchor: "grind",
    chapter: "Chapter 3",
    title: "The grind",
    lines: ["The", "grind"],
    lede: "Most of this year was written on GitHub, one contribution at a time.",
    big: HEADLINE.contributions,
    bigLabel: "Contributions in 2026",
    bigFoot: `2025: ${nf.format(CODE_STATS.contributions2025)}`,
    sticker: { value: `${HEADLINE.contributionsTimes}x`, label: "last year" },
    brag: {
      lead: "Jia Wei made",
      value: HEADLINE.contributions,
      tail: "GitHub contributions in 2026",
    },
    chips: [
      { value: nf.format(CODE_STATS.commits), label: "public commits" },
      { value: nf.format(CODE_STATS.pullRequests), label: "public PRs" },
      { value: nf.format(CODE_STATS.issues), label: "issues" },
      {
        value: nf.format(CODE_STATS.amajorRepos),
        label: "new repos at A Major",
      },
    ],
    ink: "lime",
    note: "one green square at a time",
    text: `${HEADLINE.contributions} GitHub contributions in 2026, ${HEADLINE.contributionsTimes}x the year before. The grind, from Jia Wei's 2026 Wrapped:`,
    description: `Chapter 3 of Jia Wei Ng's 2026 Wrapped: ${HEADLINE.contributions} GitHub contributions, ${nf.format(CODE_STATS.pullRequests)} public pull requests, ${nf.format(CODE_STATS.commits)} public commits and ${nf.format(CODE_STATS.issues)} issues.`,
    alt: `Chapter 3, The grind: ${HEADLINE.contributions} GitHub contributions in 2026, ${HEADLINE.contributionsTimes} times last year.`,
  },
  {
    slug: "tokens",
    anchor: "tokens",
    chapter: "Side quest",
    title: "Tokens burned",
    lines: ["Tokens", "burned"],
    lede: "The other half of the grind ran through AI coding tools.",
    big: HEADLINE.tokens,
    bigLabel: "Tokens in 2026",
    bigFoot: `${HEADLINE.aiBill} spent on AI this year`,
    sticker: { value: HEADLINE.tokscaleRank, label: "on Tokscale" },
    brag: {
      lead: "Jia Wei burned",
      value: HEADLINE.tokens,
      tail: "AI tokens in 2026",
    },
    chips: [
      {
        value: String(TOKSCALE.activeDays2026),
        label: "days with AI in the loop",
      },
      { value: String(TOKSCALE.models), label: "models tried" },
      { value: `${TOKSCALE.mix[0]?.share ?? 0}%`, label: "cache reads" },
    ],
    ink: "cyan",
    note: `favourite: ${TOKSCALE.favoriteModel}`,
    text: `${HEADLINE.tokens} AI tokens burned and ${HEADLINE.aiBill} spent on AI in 2026, ${HEADLINE.tokscaleRank} on Tokscale. From Jia Wei's 2026 Wrapped:`,
    description: `Side quest in Jia Wei Ng's 2026 Wrapped: ${HEADLINE.tokens} AI tokens through the coding tools and ${HEADLINE.aiBill} spent on AI, ${HEADLINE.tokscaleRank} on Tokscale, across ${TOKSCALE.activeDays2026} active days.`,
    alt: `Side quest, Tokens burned: ${HEADLINE.tokens} AI tokens and ${HEADLINE.aiBill} spent on AI in 2026, ${HEADLINE.tokscaleRank} on Tokscale.`,
  },
  {
    slug: "bill",
    anchor: "bill",
    chapter: "Side quest",
    title: "The AI bill",
    lines: ["The AI", "bill"],
    lede: "Coding tools and Claude cloud agents, all year, on one receipt.",
    big: HEADLINE.aiBill,
    bigLabel: "Spent on AI in 2026",
    bigFoot: `About $${HEADLINE.aiPerDay} a day, all year`,
    sticker: { value: `$${HEADLINE.aiPerDay}`, label: "a day" },
    brag: {
      lead: "Jia Wei spent",
      value: HEADLINE.aiBill,
      tail: "on AI in 2026",
    },
    chips: [
      { value: HEADLINE.tokens, label: "tokens" },
      { value: dollars(TOKSCALE.cost2026), label: "on coding tools" },
      { value: dollars(CLAUDE_CLOUD.cost), label: "on Claude cloud agents" },
    ],
    ink: "amber",
    note: "thank you, see you in 2027",
    text: `Jia Wei spent ${HEADLINE.aiBill} on AI in 2026, about $${HEADLINE.aiPerDay} a day. The receipt, from his 2026 Wrapped:`,
    description: `Jia Wei Ng's AI bill for 2026: ${HEADLINE.aiBill} on AI, ${dollars(TOKSCALE.cost2026)} on coding tools and ${dollars(CLAUDE_CLOUD.cost)} on Claude cloud agents, about $${HEADLINE.aiPerDay} a day.`,
    alt: `The AI bill: Jia Wei spent ${HEADLINE.aiBill} on AI in 2026, about $${HEADLINE.aiPerDay} a day.`,
  },
  {
    slug: "drops",
    anchor: "drops",
    chapter: "Chapter 4",
    title: "Item drops",
    lines: ["Item", "drops"],
    lede: "Everything that shipped this year came out of one crate.",
    big: HEADLINE.ryuApps,
    bigLabel: "Apps inside Ryu",
    bigFoot: "Managed infrastructure for AI agents",
    sticker: { value: "Oct 29", label: "Ryu dropped" },
    brag: {
      lead: "Jia Wei shipped Ryu with",
      value: HEADLINE.ryuApps,
      tail: "apps inside",
    },
    chips: [
      { value: `${CODE_STATS.models}+`, label: "models" },
      { value: `${CODE_STATS.mcpTools}+`, label: "MCP tools" },
      { value: "Backstage", label: `with ${BACKSTAGE.releases} releases` },
    ],
    ink: "amber",
    note: "handle with care",
    text: `Ryu dropped with ${HEADLINE.ryuApps} apps, ${CODE_STATS.models}+ models and ${CODE_STATS.mcpTools}+ MCP tools. Everything Jia Wei shipped in 2026:`,
    description: `Chapter 4 of Jia Wei Ng's 2026 Wrapped: Ryu with ${HEADLINE.ryuApps} apps, ${CODE_STATS.models}+ models and ${CODE_STATS.mcpTools}+ MCP tools, Backstage with ${BACKSTAGE.releases} releases, and ${CODE_STATS.amajorRepos} new repos at A Major.`,
    alt: `Chapter 4, Item drops: Ryu with ${HEADLINE.ryuApps} apps inside, ${CODE_STATS.models}+ models and ${CODE_STATS.mcpTools}+ MCP tools.`,
  },
  {
    slug: "broadcast",
    anchor: "broadcast",
    chapter: "Chapter 5",
    title: "Now live",
    lines: ["Now live"],
    lede: "On May 4 I went live with zero followers.",
    big: HEADLINE.threadsViews,
    bigLabel: "Views on Threads",
    bigFoot: "Last 12 months",
    sticker: { value: "May 4", label: "went live" },
    brag: {
      lead: "Jia Wei pulled",
      value: HEADLINE.threadsViews,
      tail: "views on Threads",
    },
    chips: [
      { value: abbreviate(X_STATS.impressions), label: "impressions on X" },
      { value: nf.format(LINKEDIN.impressions), label: "on LinkedIn" },
      { value: nf.format(THREADS.likes), label: "likes on Threads" },
    ],
    ink: "magenta",
    note: "every single day",
    text: `From 0 followers on May 4 to ${HEADLINE.threadsViews} views on Threads. Jia Wei went live every day in 2026:`,
    description: `Chapter 5 of Jia Wei Ng's 2026 Wrapped: live from zero followers on May 4, ${HEADLINE.threadsViews} views on Threads, ${nf.format(LINKEDIN.impressions)} LinkedIn impressions and ${nf.format(X_STATS.impressions)} on X.`,
    alt: `Chapter 5, Now live: ${HEADLINE.threadsViews} views on Threads in the last 12 months, from zero followers on May 4.`,
  },
  {
    slug: "sequel",
    anchor: "sequel",
    chapter: "Chapter 6",
    title: "The sequel",
    lines: ["The", "sequel"],
    lede: "2025 said: launching my 18th startup. 2026: Ryu.",
    big: nf.format(CODE_STATS.pullRequests),
    bigLabel: "Public pull requests",
    bigFoot: `Up from ${LAST_YEAR.pullRequests} in 2025`,
    sticker: { value: "Kept", label: "the promise" },
    brag: {
      lead: "Jia Wei opened",
      value: nf.format(CODE_STATS.pullRequests),
      tail: "public pull requests in 2026",
    },
    chips: [
      {
        value: `${nf.format(CODE_STATS.commits)} commits,`,
        label: `was ${nf.format(LAST_YEAR.commits)}`,
      },
      {
        value: `${nf.format(FOLLOWERS)} followers,`,
        label: `was ${LAST_YEAR.followers}`,
      },
      { value: nf.format(GITHUB_PROFILE.starsGiven), label: "repos starred" },
    ],
    ink: "indigo",
    note: "said it in 2025. did it.",
    text: `In 2025 Jia Wei said he would launch his 18th startup. In 2026 he shipped Ryu, with ${nf.format(CODE_STATS.pullRequests)} public pull requests, up from ${LAST_YEAR.pullRequests}. The sequel:`,
    description: `Chapter 6 of Jia Wei Ng's 2026 Wrapped: the promises from 2025, checked. Ryu launched, ${nf.format(CODE_STATS.pullRequests)} public pull requests (up from ${LAST_YEAR.pullRequests}) and ${nf.format(CODE_STATS.commits)} public commits (up from ${nf.format(LAST_YEAR.commits)}).`,
    alt: `Chapter 6, The sequel: ${nf.format(CODE_STATS.pullRequests)} public pull requests, up from ${LAST_YEAR.pullRequests} in 2025. Promise kept.`,
  },
  {
    slug: "recap",
    anchor: "recap",
    chapter: "Patch notes",
    title: "The recap",
    lines: ["The", "recap"],
    lede: "The whole year, line by line.",
    big: "",
    bigLabel: "",
    bigFoot: "",
    chips: [],
    notes: [
      {
        head: "Removed",
        ink: "pink",
        text: `Job hunting. ${HEADLINE.applied} applications, ${HEADLINE.interviews} interviews.`,
      },
      {
        head: "Added",
        ink: "lime",
        text: "A Major, full time. Ryu. Streaming every day.",
      },
      {
        head: "Changed",
        ink: "cyan",
        text: `Contributions from ${nf.format(CODE_STATS.contributions2025)} to ${HEADLINE.contributions}.`,
      },
      {
        head: "Known issues",
        ink: "amber",
        text: "Two dev machines crashed more times than I can count.",
      },
    ],
    ink: "green",
    note: "thanks for reading it.",
    text: "Removed: job hunting. Added: A Major, Ryu, streaming every day. Jia Wei's 2026, as patch notes:",
    description: `The recap of Jia Wei Ng's 2026 Wrapped, as patch notes. Removed: job hunting (${HEADLINE.applied} applications, ${HEADLINE.interviews} interviews). Added: A Major, Ryu and a daily stream. Changed: contributions from ${nf.format(CODE_STATS.contributions2025)} to ${HEADLINE.contributions}.`,
    alt: "The recap, as patch notes: job hunting removed; A Major, Ryu and daily streams added; contributions up; two crashed dev machines as known issues.",
  },
];

export const ALL_CARDS: ShareCard[] = [MAIN_CARD, ...SHARE_CARDS];

export function findCard(slug: string): ShareCard | undefined {
  return ALL_CARDS.find((c) => c.slug === slug);
}

/** The card of the whole Wrapped, not of one chapter */
export const isMainCard = (card: ShareCard) => card.slug === MAIN_CARD.slug;
