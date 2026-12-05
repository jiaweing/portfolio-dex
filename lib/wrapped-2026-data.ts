// Everything on /2026 that doesn't come from a live source. Live numbers
// (contributions, blog posts, social growth) are read in app/2026/page.tsx.
// Static numbers below were checked on 27 Nov 2026.

/* How many jobs were applied to is left out on purpose: Wrapped never
   prints that number. */
export const HOOK = {
  interviews: 0,
  companies: 1,
  likes: "2.6K",
  href: "https://www.threads.com/@jiaweihq",
};

/* What got done while the job queue never popped. Shown in Chapter 1's
   lobby and in the patch notes. */
export interface SideQuest {
  id: string;
  title: string;
  done: boolean;
}

export const SIDE_QUESTS: SideQuest[] = [
  { id: "cooking", title: "Learned to cook", done: true },
  { id: "motorbike", title: "Learning to ride a motorbike", done: false },
];

export interface Milestone {
  id: string;
  kicker: string;
  title: string;
  body: string;
  href?: string;
  // A logo or icon from /public, shown next to the title
  icon?: string;
  // Black logos that need flipping to white in dark mode
  invertDark?: boolean;
}

export const MILESTONES: Milestone[] = [
  {
    id: "graduated",
    kicker: "School's out",
    title: "Graduated with Distinction",
    body: "BSc (Hons) Computing Science from SIT and the University of Glasgow.",
    icon: "/images/icons/Shooting Star.png",
  },
  {
    id: "better-age",
    kicker: "Chapter closed",
    title: "3.5 years as Lead Mobile Developer",
    body: "Wrapped up at Better Age Solutions, shipping a medicine delivery app for Singapore's public hospitals.",
  },
  {
    id: "ceo",
    kicker: "Promoted myself",
    title: "Full-time CEO of A Major",
    body: "Building the foundation for AI agents. A software company for the agent era. Bootstrapped, no outside money.",
    href: "https://amajor.ai",
    icon: "/logos/amajor.svg",
    invertDark: true,
  },
  {
    id: "live",
    kicker: "May 4",
    title: "Went live from zero",
    body: "Started streaming and posting every single day with zero followers.",
    href: "https://youtube.com/@jiaweihq",
    icon: "/logos/youtube.svg",
  },
  {
    id: "block71",
    kicker: "Accepted",
    title: "BLOCK71 Spring 2026 residency",
    body: "Got in with no product. Just an idea people already wanted.",
  },
  {
    id: "backstage",
    kicker: "May 12",
    title: "Shipped Backstage",
    body: "A Major's second startup. An open-source YouTube thumbnail studio that runs on your machine.",
    href: "https://backstage.amajor.ai",
  },
  {
    id: "ryu",
    kicker: "Oct 29",
    title: "Introduced Ryu to the world",
    body: "Managed infrastructure for AI agents. Bring your own agent, Ryu does everything else.",
    href: "https://ryuhq.com",
    icon: "/logos/ryu-ghost.png",
  },
  {
    id: "anthropic",
    kicker: "Official",
    title: "Anthropic partner",
    body: "A Major joined the Claude Partner Network.",
    href: "https://amajor.ai",
    icon: "/logos/claude.svg",
  },
  {
    id: "comebck",
    kicker: "Giving back",
    title: "Mentor for Comebck Pakistan",
    body: "Mentoring the founding cohort, with A Major as the official AI learning partner.",
  },
  {
    id: "grind",
    kicker: "Every day",
    title: "15 hour days, 7 days a week",
    body: "Two dev machines running 24/7 crashed more times than I can count.",
    href: "https://x.com/jiaweing",
    icon: "/images/icons/Fire.png",
  },
];

// GitHub, from the GraphQL API, last read on 1 Dec 2026. Pull requests and
// commits are public only: most contributions are private. The numbers add
// Jia Wei's second account, amajorhq (97 contributions, 80 commits, 16 PRs
// in 2026 on 1 Dec). contributionsFallback is both accounts on 30 Nov 2026
// (6,269 + 94), the same sum as the saved calendars in
// lib/wrapped-2026-contributions.ts. amajorRepos is every repo created in
// 2026 in A Major's orgs, forks included: amajorai (27) and ryuhq (88),
// where Ryu's repos moved on 30 Nov 2026 (gh repo list, 1 Dec 2026).
export const CODE_STATS = {
  contributions2025: 2045,
  contributionsFallback: 6363,
  pullRequests: 256,
  commits: 1869,
  issues: 272,
  amajorRepos: 115,
  ryuApps: 72,
  models: 400,
  mcpTools: 250,
  ryuStars: 47,
  dropDrawerStars: 207,
};

/* Backstage, A Major's second startup (amajorai/backstage), read from GitHub
   on 29 Nov 2026. The repo was created on 26 Dec 2025, but 176 of its 198
   commits and all 32 releases are from 2026: v1.0.0 on 12 May, v1.5.3 on
   17 Jun. */
export const BACKSTAGE = {
  href: "https://backstage.amajor.ai",
  repo: "https://github.com/amajorai/backstage",
  releases: 32,
  commits2026: 176,
};

/* 2025, for the sequel. GitHub numbers are for the 2025 calendar year from
   the GraphQL API, read on 28 Nov 2026, public only like the ones above.
   DropDrawer's stars and the startups are as 2025 Wrapped printed them
   (lib/wrapped-data.ts). 2025 had no channels: every follower is new. */
export const LAST_YEAR = {
  pullRequests: 13,
  commits: 524,
  issues: 5,
  dropDrawerStars: 182,
  followers: 0,
};

export interface Promise2025 {
  id: string;
  /** What 2025 Wrapped said, word for word */
  said: string;
  saidStat?: string;
  saidNote?: string;
  did: string;
  stamp: string;
  href?: string;
}

export const PROMISES: Promise2025[] = [
  {
    id: "startup-18",
    said: "Launching my 18th startup",
    saidStat: "2026",
    did: "Ryu launched on Oct 29, 2026, with 72 apps inside.",
    stamp: "Kept",
    href: "https://ryuhq.com",
  },
  {
    id: "rust",
    said: "My next startup build in Rust",
    did: "Ryu's core and gateway are Rust services, and layer0, a memory layer for agents, is Rust end to end.",
    stamp: "Kept",
    href: "https://github.com/amajorai/ryu",
  },
  {
    id: "startups",
    said: "New startups built",
    saidStat: "5",
    saidNote: "2 gave up, 3 in progress",
    did: "This year two went out to the world, Ryu and Backstage, and a shelf of tools came with them.",
    stamp: "Shipped",
    href: "#builds",
  },
];

/** Things that did not exist in 2025, by milestone id */
export const FIRSTS = [
  "ceo",
  "ryu",
  "backstage",
  "live",
  "anthropic",
  "block71",
  "comebck",
  "graduated",
] as const;

export const RYU_APPS = [
  "activity",
  "agent-status",
  "app-studio",
  "approvals",
  "autopilot",
  "blueprint",
  "bookmarks",
  "bot-flows",
  "browser",
  "calendar",
  "canvas",
  "chat-broadcast",
  "checks",
  "clips",
  "convert",
  "crm",
  "dashboards",
  "decks",
  "desktop",
  "dictation",
  "drafts",
  "drawesome",
  "expenses",
  "family",
  "feedback-board",
  "finetune",
  "forms",
  "healing",
  "help-center",
  "invoices",
  "learning",
  "life-recorder",
  "mail",
  "meetings",
  "mission-control",
  "monitors",
  "mpp",
  "news",
  "outreach",
  "people",
  "places",
  "predict",
  "projects",
  "pull-requests",
  "quests",
  "reasoning",
  "recipes",
  "reelfarm",
  "research",
  "rlm",
  "rooms",
  "safe-actions",
  "security",
  "simulator",
  "sites",
  "skill-editor",
  "slides",
  "social",
  "subtitles",
  "teams",
  "teleprompter",
  "timeline",
  "token-table",
  "tuition",
  "ugc",
  "video-studio",
  "voice",
  "warmup",
  "webhooks",
  "whatsapp",
  "whiteboard",
  "workflows",
];

// LinkedIn creator analytics, past 365 days, read on 27 Nov 2026
export const LINKEDIN = {
  impressions: 45_486,
  reached: 12_157,
  followers: 2827,
  href: "https://linkedin.com/in/jiaweing",
};

// Threads, last 12 months, from BlackTwist on 28 Nov 2026
export const THREADS = {
  views: 1_379_147,
  likes: 7545,
  href: "https://www.threads.com/@jiaweihq",
};

/** The channels the page charts, in order. Twitch is left out: its scraped
    follower count jumps to a flat 6,000 in August, which is a scraper
    glitch, not growth. */
export const CHANNELS = [
  "youtube",
  "threads",
  "x",
  "instagram",
  "tiktok",
] as const;

export type Channel = (typeof CHANNELS)[number];

export const SOCIAL_LINKS = {
  youtube: "https://youtube.com/@jiaweihq",
  threads: "https://www.threads.com/@jiaweihq",
  x: "https://x.com/jiaweing",
  instagram: "https://instagram.com/jiaweihq",
  tiktok: "https://tiktok.com/@jiaweihq",
} as const;

/* AI usage, as tracked by Tokscale (tokscale.ai/u/jiaweing), read on 29 Nov
   2026. Its daily data starts on 3 Oct 2025, so its all-time figures carry
   a little of late 2025; the 2026 figures below are summed from its daily
   data for 1 Jan to 28 Nov 2026. Sessions and rank only exist as all-time
   figures on the profile. */
export const TOKSCALE = {
  href: "https://tokscale.ai/u/jiaweing",
  readOn: "29 Nov 2026",
  tokens2026: 261_698_948_821,
  cost2026: 76_706,
  activeDays2026: 277,
  tokensAllTime: 261_997_114_239,
  costAllTime: 76_859,
  sessionsAllTime: 14_529,
  rank: 135,
  joined: "Feb 2026",
  favoriteModel: "claude-opus-4-8",
  models: 80,
  peak: { date: "2026-09-24", tokens: 8_965_508_362 },
  /** Shares of all-time tokens, in percent */
  mix: [
    { label: "Cache read", share: 97.5 },
    { label: "Input", share: 1.5 },
    { label: "Cache write", share: 0.8 },
    { label: "Output", share: 0.2 },
    { label: "Reasoning", share: 0.1 },
  ],
  /** Billions of tokens a month, January to November 2026 */
  perMonth: [
    0.4, 0.13, 0.56, 1.57, 2.54, 15.57, 24.93, 67.32, 118.69, 22.74, 7.26,
  ],
  tools: [
    "Claude",
    "Gemini",
    "OpenCode",
    "Cursor",
    "Codex",
    "Kilo",
    "Amp",
    "OpenClaw",
    "Pi",
    "Grok",
  ],
} as const;

/* Claude cloud agents, which Tokscale cannot see: Jia Wei's own figure for
   what he used across the five accounts from Claude for Startups, since
   they were announced, plus $3k of free API credit (added 1 Dec 2026).
   Tokscale cannot see these, so the two never overlap. */
export const CLAUDE_CLOUD = {
  cost: 95_828,
  accounts: 5,
} as const;

/* The year's AI bill: the coding tools Tokscale tracked plus the Claude
   cloud agents it cannot see (added 4 Dec 2026, when Jia Wei asked for what
   he spent on AI to show as one of the year's numbers). */
export const AI_BILL = {
  total: TOKSCALE.cost2026 + CLAUDE_CLOUD.cost,
  /** 1 January to 28 November, the days the Tokscale figure covers */
  days: 332,
} as const;

/* The GitHub profile, read from the GitHub API, last checked on 1 Dec 2026.
   Last year's figures are the ones 2025 Wrapped showed. */
export const GITHUB_PROFILE = {
  /** Repos owned by jiaweing, private ones included */
  repos: 196,
  reposLast: 182,
  /** And A Major's orgs (amajorai 28, ryuhq 90) and amajorhq on top */
  amajoraiRepos: 118,
  amajorhqRepos: 1,
  /** Created in 2026, forks included (gh repo list jiaweing) */
  reposCreated2026: 18,
  /** Stars given, both accounts (jiaweing 2,759, amajorhq 14) */
  starsGiven: 2773,
  starsGivenLast: 1500,
  /** Stars received across every repo: jiaweing, A Major and amajorhq */
  starsReceived: 406,
  followers: 54,
  followersLast: 38,
} as const;

/* X analytics, last 12 months (30 Nov 2025 to 29 Nov 2026), from Jia Wei's
   screenshot */
export const X_STATS = {
  href: "https://x.com/jiaweing",
  impressions: 83_400,
  engagements: 791,
  engagementRate: "0.9%",
  likes: 420,
  replies: 154,
  reposts: 17,
  bookmarks: 25,
  profileVisits: 172,
  followers: 255,
} as const;
