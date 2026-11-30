// Everything on /2026 that doesn't come from a live source. Live numbers
// (contributions, blog posts, social growth) are read in app/2026/page.tsx.
// Static numbers below were checked on 27 Nov 2026.

export const HOOK = {
  applied: 4100,
  interviews: 0,
  companies: 1,
  likes: "2.6K",
  href: "https://www.threads.com/@jiaweihq",
};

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

// GitHub, from the GraphQL API on 27 Nov 2026 (pull requests and issues
// recounted on 28 Nov). Pull requests and commits are public only: most
// contributions are private. From 29 Nov the numbers add Jia Wei's second
// account, amajorhq (94 contributions, 77 commits, 16 PRs in 2026).
export const CODE_STATS = {
  contributions2025: 2045,
  contributionsFallback: 6279,
  pullRequests: 216,
  commits: 1707,
  issues: 272,
  amajorRepos: 99,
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

export interface Build {
  id: string;
  name: string;
  line: string;
  href: string;
  /** What to call the link */
  go: string;
  tags: string[];
  stat?: string;
  art:
    | "eye"
    | "hand"
    | "brain"
    | "night"
    | "skills"
    | "chat"
    | "gate"
    | "server"
    | "phone"
    | "road"
    | "board"
    | "mic"
    | "shield"
    | "sketch";
  ink: string;
}

/* The standout builds of 2026, picked from the repos made this year. Each
   line was written from the repo's README, checked on 28 Nov 2026. */
export const BUILDS: Build[] = [
  {
    id: "shadow",
    name: "Shadow",
    line: "Captures your screen, audio and input on device, with OCR and search for agents.",
    href: "https://github.com/amajorai/shadow",
    go: "amajorai/shadow",
    tags: ["Rust", "On device"],
    stat: "32 releases",
    art: "eye",
    ink: "var(--indigo)",
  },
  {
    id: "ghost",
    name: "Ghost",
    line: "An MCP server that gives AI agents eyes and hands on your desktop.",
    href: "https://github.com/amajorai/ghost",
    go: "amajorai/ghost",
    tags: ["Rust", "MCP"],
    stat: "32 releases",
    art: "hand",
    ink: "var(--magenta)",
  },
  {
    id: "layer0",
    name: "layer0",
    line: "Self-hosted memory and hybrid RAG for AI agents, in one offline binary.",
    href: "https://github.com/amajorai/layer0",
    go: "amajorai/layer0",
    tags: ["Rust", "Memory"],
    art: "brain",
    ink: "var(--pink)",
  },
  {
    id: "updatenight",
    name: "Update Night",
    line: "A catalog of AI dev tools, skills and MCP servers, with a terminal app and an MCP server to search it.",
    href: "https://updatenight.com",
    go: "updatenight.com",
    tags: ["Catalog", "CLI", "MCP"],
    art: "night",
    ink: "var(--amber)",
  },
  {
    id: "md",
    name: "The .md series",
    line: "Claude Code workflows, one per job: ship.md ships features, spec.md turns a task into issues, fix.md hunts bugs and party.md works a kanban board around the clock.",
    href: "https://github.com/amajorai/amajor.md",
    go: "amajorai/amajor.md",
    tags: ["Claude Code", "Skills"],
    stat: "10 repos",
    art: "skills",
    ink: "var(--lime)",
  },
  {
    id: "hiroba",
    name: "Hiroba",
    line: "All your livestream chats in one resizable browser tab.",
    href: "https://multichat-pi.vercel.app",
    go: "Try it",
    tags: ["Live", "Streaming"],
    art: "chat",
    ink: "var(--cyan)",
  },
  {
    id: "torii",
    name: "Torii",
    line: "A desktop app starter with licensing, auto-updates and secure storage built in.",
    href: "https://github.com/amajorai/torii",
    go: "amajorai/torii",
    tags: ["Tauri", "Template"],
    stat: "10 releases",
    art: "gate",
    ink: "var(--green)",
  },
  {
    id: "alchemy",
    name: "Alchemy",
    line: "Open-source game server hosting for Minecraft, TF2 and CS2.",
    href: "https://github.com/amajorai/alchemy",
    go: "amajorai/alchemy",
    tags: ["Games", "Open source"],
    art: "server",
    ink: "var(--amber)",
  },
  {
    id: "duo-stock-watch",
    name: "Duo Stock Watch",
    line: "Shows which Apple Stores have the iPhone Duo in stock.",
    href: "https://github.com/jiaweing/duo-stock-watch",
    go: "jiaweing/duo-stock-watch",
    tags: ["Weekend build"],
    stat: "6 stars",
    art: "phone",
    ink: "var(--pink)",
  },
  // Added 30 Nov 2026: the rest of Jia Wei's own 2026 repos (gh repo list,
  // forks, scaffolds and config left out). Counts are from each README: 394
  // RTT, 148 BTT and 458 FTT official questions; 116 coding problems.
  // Renown and Cheng En's site have private repos, so they link to the live
  // sites, like Update Night.
  {
    id: "sg-theory-prep",
    name: "SG Theory Prep",
    line: "Every official practice question for Singapore's driving and riding theory tests, with cheatsheets and mock tests.",
    href: "https://github.com/jiaweing/sg-theory-prep",
    go: "jiaweing/sg-theory-prep",
    tags: ["Study app", "One HTML file"],
    stat: "1,000 questions",
    art: "road",
    ink: "var(--cyan)",
  },
  {
    id: "tech-interview-prep",
    name: "Tech Interview Prep",
    line: "Software interview practice in one page: a course from zero, coding problems with hidden tests and spoken mocks with Claude.",
    href: "https://github.com/jiaweing/tech-interview-prep",
    go: "jiaweing/tech-interview-prep",
    tags: ["Python", "Claude"],
    stat: "116 problems",
    art: "board",
    ink: "var(--lime)",
  },
  {
    id: "yomi",
    name: "Yomi",
    line: "A teleprompter in the browser that follows your voice as you read, with Whisper running on your own device.",
    href: "https://github.com/jiaweing/voiceprompt",
    go: "jiaweing/voiceprompt",
    tags: ["Next.js", "WebGPU"],
    art: "mic",
    ink: "var(--magenta)",
  },
  {
    id: "renown",
    name: "Renown",
    line: "A co-op TF2 game mode with its own web portal: weekly missions, endless expeditions and upgrades that stay.",
    href: "https://renown.tf",
    go: "renown.tf",
    tags: ["TF2", "SourceMod"],
    art: "shield",
    ink: "var(--amber)",
  },
  {
    id: "chengen",
    name: "Cheng En's portfolio",
    line: "A portfolio for the designer Cheng En Liout, made as an open sketchbook with a sheet of its own colour for each project.",
    href: "https://ce.jiaweing.com",
    go: "ce.jiaweing.com",
    tags: ["Portfolio", "Next.js"],
    art: "sketch",
    ink: "var(--pink)",
  },
];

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
   they were announced. Shown beside Tokscale, never added to it. */
export const CLAUDE_CLOUD = {
  cost: 92_828,
  accounts: 5,
} as const;

/* The GitHub profile, read from the GitHub API on 29 Nov 2026 (own repo
   counts rechecked with GraphQL on 30 Nov 2026). Last year's
   figures are the ones 2025 Wrapped showed. */
export const GITHUB_PROFILE = {
  /** Repos owned by jiaweing, private ones included */
  repos: 196,
  reposLast: 182,
  /** And the A Major org and the amajorhq account on top */
  amajoraiRepos: 116,
  amajorhqRepos: 1,
  /** Created in 2026, forks included (gh repo list jiaweing) */
  reposCreated2026: 18,
  /** Stars given, both accounts */
  starsGiven: 2766,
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
