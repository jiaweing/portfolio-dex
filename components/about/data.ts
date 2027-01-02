// Everything the About page says. The words are Jia Wei's own, from the
// About text (content/pages/about.md), cut into the page's sections.

export const EMAIL = "hey@jiaweing.com";

export const SECTIONS = [
  { id: "story", label: "How it started" },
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
    text: "A community gaming platform for Team Fortress 2, and my first taste of shipping something people used every day. I learned more about product, servers, community and debugging until 4am than any course could teach. I still look after it today.",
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
    title: "Base 7",
    text: "I co-founded Base 7, a software studio for local-first, privacy-trusting products. Technology should give people superpowers, and feel seamless, human and invisible.",
  },
  {
    mark: "Now",
    title: "Ryu",
    text: "AI agents you message from your chat apps, launched in October 2026. It is my main focus, and I use Ryu's own agents to help build Ryu.",
    link: { label: "ryuhq.com", href: "https://ryuhq.com" },
  },
];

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
