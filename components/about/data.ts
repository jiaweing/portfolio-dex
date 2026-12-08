// Everything the About page says. The words are Jia Wei's own, from the
// About text (content/pages/about.md), cut into the page's sections.

export const EMAIL = "hey@jiaweing.com";

export const SECTIONS = [
  { id: "numbers", label: "In numbers" },
  { id: "story", label: "How it started" },
  { id: "builds", label: "What I've built" },
  { id: "now", label: "Now" },
  { id: "north", label: "Where I'm headed" },
  { id: "writing", label: "Writing" },
  { id: "beliefs", label: "Beliefs" },
  { id: "background", label: "Background" },
  { id: "contact", label: "Say hi" },
];

/** What the band under the hero reads, over and over */
export const ROLES = [
  "Software engineer",
  "Founder",
  "Designer",
  "Writer",
  "Based in Singapore",
  "Building Ryu",
];

export type Ink = "lime" | "pink" | "cyan" | "amber" | "ink" | "plain";

export interface Stat {
  /** The number counted up to */
  value: number;
  /** Written after the number: "k+", "+" or nothing */
  suffix: string;
  /** Written before it, as in "#1" */
  prefix?: string;
  label: string;
  note: string;
  ink: Ink;
  /** Takes two columns on a wide screen */
  wide?: boolean;
}

/** `posts` is the live number of blog posts; `ventures` the number of
    ventures on the site, counted the same way as on the home page */
export const stats = (posts: number, ventures: number): Stat[] => [
  {
    value: 460,
    suffix: "k+",
    label: "players on titan.tf",
    note: "A Team Fortress 2 community I launched at 15, on 50+ servers around the world.",
    ink: "lime",
    wide: true,
  },
  {
    value: ventures,
    suffix: "",
    label: "ventures built",
    note: "Some worked, some didn't. All of them taught me something.",
    ink: "ink",
  },
  {
    value: posts,
    suffix: "+",
    label: "blog posts",
    note: "On AI, developer tools and startups.",
    ink: "plain",
  },
  {
    value: 17,
    suffix: "",
    label: "apps in 3 months",
    note: "Shipped in one stretch, at my most intense.",
    ink: "plain",
  },
  {
    value: 1,
    suffix: "",
    prefix: "#",
    label: "in Singapore",
    note: "Google APAC Solution Challenge 2025, out of 3,300+ students. Top 10 in APAC.",
    ink: "pink",
  },
  {
    value: 460,
    suffix: "k+",
    label: "views on Unsplash",
    note: "Top 25% of contributors, with 4.3k+ downloads.",
    ink: "cyan",
    wide: true,
  },
];

export interface Chapter {
  /** The big mark on the line: an age or a year */
  mark: string;
  /** What the mark is: "years old" or nothing for a year */
  unit?: string;
  title: string;
  text: string;
  link?: { label: string; href: string };
}

export const CHAPTERS: Chapter[] = [
  {
    mark: "13",
    unit: "years old",
    title: "Game scripts, for fun",
    text: "I got hooked on building things early. At 13, I was writing game scripts for fun.",
    link: {
      label: "The scripts on GameBanana",
      href: "https://gamebanana.com/members/1389317",
    },
  },
  {
    mark: "14",
    unit: "years old",
    title: "Trading bots",
    text: "I thought I could automate my way to riches. I couldn't.",
    link: {
      label: "The bot I started from",
      href: "https://github.com/Jessecar96/SteamBot",
    },
  },
  {
    mark: "15",
    unit: "years old",
    title: "titan.tf",
    text: "A community gaming platform for Team Fortress 2. It grew to 460k+ unique players, 50+ servers around the world and a Steam group of 20k+. I ran it through polytechnic and national service, and I still maintain it today.",
    link: { label: "titan.tf", href: "http://titan.tf" },
  },
  {
    mark: "2024",
    title: "Decosmic",
    text: "One of the first platforms for deploying AI agents grounded in trusted documents. Anyone could build a context-aware agent without writing a line of code.",
    link: { label: "decosmic.com", href: "http://decosmic.com" },
  },
  {
    mark: "2025",
    title: "A studio, and a win for Singapore",
    text: "I co-founded Base 7, a software studio for local-first, privacy-trusting products. The same year: top 1 in Singapore and top 10 in APAC at the Google Solution Challenge.",
  },
  {
    mark: "Now",
    title: "Ryu",
    text: "A local-first AI runtime that brings AI agents to everyone. It is my main focus, and I use Ryu's own agents to help build Ryu.",
    link: { label: "ryuhq.com", href: "https://ryuhq.com" },
  },
];

export interface Build {
  name: string;
  kind: string;
  text: string;
  facts: string[];
  href: string;
  /** Shown in place of the address */
  site: string;
  logo: string;
  /** The fill behind the logo, when it is not a square of its own */
  logoOn?: "ink" | "paper";
  /** The logo is a bare mark and needs room inside its tile */
  logoInset?: boolean;
}

export const FEATURED_BUILD: Build & { cover: string } = {
  name: "titan.tf",
  kind: "Community gaming platform",
  text: "That first taste of shipping something real, something thousands of people used every day, changed everything. I was 15 and I learned more about product, servers, community and debugging until 4am than any course could teach.",
  facts: [
    "460k+ unique players",
    "50+ servers worldwide",
    "20k+ in the Steam group",
  ],
  href: "http://titan.tf",
  site: "titan.tf",
  logo: "/logos/titan.png",
  logoOn: "ink",
  logoInset: true,
  cover: "/content/projects/titan/cover.webp",
};

export const BUILDS: Build[] = [
  {
    name: "Decosmic",
    kind: "AI agents, no code",
    text: "One of the first platforms for deploying AI agents grounded in trusted documents through retrieval-augmented generation. What I learned from it now powers what I'm building next.",
    facts: ["RAG", "No code"],
    href: "http://decosmic.com",
    site: "decosmic.com",
    logo: "/logos/decosmic.png",
  },
  {
    name: "Update Night",
    kind: "Newsletter, podcast and community",
    text: "It started as a newsletter and grew into a curated AI tools directory, a podcast, a Discord and a Telegram channel. I ran it every single week for over 2 years. Consistency is underrated.",
    facts: ["2+ years, weekly", "Podcast"],
    href: "http://updatenight.com",
    site: "updatenight.com",
    logo: "/logos/updatenight.png",
  },
  {
    name: "supply.tf",
    kind: "Streetwear label",
    text: "Not a tech company. A brand built around stories of chasing dreams and refusing to blend in. Every drop is limited, and every collection tells its own story.",
    facts: ["Limited drops", "Story-driven"],
    href: "http://supply.tf",
    site: "supply.tf",
    logo: "/logos/supply.png",
  },
  {
    name: "Base 7",
    kind: "Software studio",
    text: "Co-founded in January 2025 to build local-first, privacy-trusting products. Technology should give people superpowers, and feel seamless, human and invisible.",
    facts: ["Local-first", "No lock-in"],
    href: "https://base07.com",
    site: "base07.com",
    logo: "/logos/base7.svg",
    logoOn: "paper",
    logoInset: true,
  },
];

export const RYU = {
  lede: "A local-first AI runtime that brings AI agents to everyone.",
  text: [
    "It's a single Rust binary that runs agents, manages models, connects tools and remembers context across sessions, all on your own machine. No cloud required.",
    "Developers have incredible agent capabilities: tool calling, orchestration, memory, sub-agents. Normal people have no way to use any of it. Ryu is the bridge. It wraps developer-grade agent infrastructure in a desktop app with visual workflows that anyone can use.",
  ],
  facts: [
    { name: "One Rust binary", note: "Desktop app, CLI and messaging bots" },
    { name: "Runs on your machine", note: "No cloud required" },
    {
      name: "One agent, one job",
      note: "Small, focused systems beat one bloated assistant",
    },
  ],
  href: "https://ryuhq.com",
};

export const NORTH = [
  {
    id: "mission",
    name: "Mission",
    lead: "Make AI agents safe, reliable and actually ownable by the people running them.",
    text: "Ship Ryu as the runtime, orchestration layer and gateway that developers can trust with production agents, and teach in public every day so the next builder doesn't have to start from zero.",
  },
  {
    id: "vision",
    name: "Vision",
    lead: "Every developer and team runs their own fleet of AI agents, locally and securely.",
    text: "Agent infrastructure should be as boring and dependable as Postgres, so the interesting work happens on top of it. Small teams compete with giants because the rails are open. I want Singapore to be a credible launch point for global developer infrastructure, not just a consumer market.",
  },
  {
    id: "purpose",
    name: "Purpose",
    lead: "Leave behind work that outlasts any single launch.",
    text: "I want the next builder to have a head start: open tools, honest writing and working examples they can pick up and run with. I choose freedom over accumulation and direction over noise, and I keep shipping.",
  },
];

export const TOPICS = [
  {
    name: "AI as an amplifier, not a replacement",
    text: "Vibe coding helps experienced developers the most. Intelligence is becoming a commodity, but direction is not.",
  },
  {
    name: "The junior developer crisis",
    text: "Entry-level jobs are disappearing and AI tools short-circuit learning. The fundamentals matter more than ever.",
  },
  {
    name: "Context over capacity",
    text: "It isn't how much you can feed a model. It's whether the right information reaches it at the right time.",
  },
  {
    name: "Distribution beats product",
    text: "Building has never been faster. Marketing, audience and taste are the new bottlenecks, and the new moats.",
  },
];

export interface Belief {
  name: string;
  text: string;
  ink: Ink;
}

/** `ventures` is the same venture count the home page shows */
export const beliefs = (ventures: number): Belief[] => [
  {
    name: "Build more than you plan",
    text: `I've learned more from shipping ${ventures} ventures than I ever could from planning one perfect product. The bias should always be toward making things.`,
    ink: "lime",
  },
  {
    name: "Consistency beats intensity",
    text: "Showing up daily matters more than bursts of motivation or raw talent. The compound effect of consistent work is the most underrated force in building anything.",
    ink: "pink",
  },
  {
    name: "Constraints breed creativity",
    text: "I rotate between models depending on the task, hunt student deals and use budget providers when they outperform the expensive ones. Zero brand loyalty, only outcome loyalty.",
    ink: "cyan",
  },
  {
    name: "Privacy is a right, not a feature",
    text: "Your thinking spaces should be protected, so you can explore ideas, be wrong and change your mind. It's why everything I build is local-first by default.",
    ink: "amber",
  },
  {
    name: "Details are the difference",
    text: "What makes a product feel magical is always the small things people don't consciously notice. That final 10% of polish separates forgettable from something that sticks.",
    ink: "lime",
  },
  {
    name: "Stand out, don't blend in",
    text: "My mission has always been to help myself and others do exactly that. With belief and strategy, you can win against all odds.",
    ink: "pink",
  },
];

export const AWARDS = [
  {
    name: "Google APAC Solution Challenge 2025",
    result: "Top 1 in Singapore, top 10 in APAC",
    note: "Out of 3,300+ students",
    logo: "/logos/google.svg",
  },
  {
    name: "Dell Cloud Native Awards",
    result: "1st place, twice",
    note: "Professional Software Development and Cloud Computing",
    logo: "/logos/dell.svg",
  },
  {
    name: "Dell InnovateFest 2025",
    result: "Finalist",
    note: "Featured in The Business Times",
    logo: "/logos/dell.svg",
  },
];

export const EDUCATION = [
  {
    name: "BSc (Hons) Computing Science",
    place: "Singapore Institute of Technology and University of Glasgow",
    note: "In progress",
  },
  {
    name: "Diploma in Business Information Systems",
    place: "Republic Polytechnic",
    note: "Director's Roll of Honour, top 10% of cohort for 3 years running",
  },
];

export const STACK = [
  { group: "Languages", items: ["TypeScript", "Rust", "Python", ".NET"] },
  {
    group: "Front",
    items: ["Next.js", "React", "Tauri", "Expo", "React Native"],
  },
  { group: "Back", items: ["PostgreSQL", "Redis", "SQLite", "Docker"] },
];

export const LANGUAGES = ["English", "Chinese", "Hokkien"];

export const ELSEWHERE = [
  {
    name: "YouTube",
    handle: "@jiaweihq",
    href: "https://youtube.com/@jiaweihq",
  },
  { name: "GitHub", handle: "jiaweing", href: "https://github.com/jiaweing" },
  {
    name: "Unsplash",
    handle: "@jiaweing",
    href: "https://unsplash.com/@jiaweing",
  },
];
