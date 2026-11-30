// The standout builds of 2026 for /2026, split out of lib/wrapped-2026-data.ts,
// which re-exports them under the same names.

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
