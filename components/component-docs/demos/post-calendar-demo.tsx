import {
  type CalendarPost,
  PostCalendar,
} from "@/registry/jiaweing/post-calendar/post-calendar";

// Posts from the site's blog: slug, title, day and category
const ROWS: [string, string, string, string?][] = [
  ["the-terminal-won", "The terminal won", "2026-05-01", "Dev"],
  ["benchmarks-are-a-psyop", "Benchmarks are a psyop", "2026-05-01", "AI"],
  ["github-is-the-issue", "GitHub is the issue", "2026-05-02", "Tech"],
  ["make-specialized-agents", "Make specialized agents", "2026-05-02", "AI"],
  ["nobody-reads-your-readme", "Nobody reads your README", "2026-05-03", "Dev"],
  [
    "stop-building-platforms",
    "Stop building platforms",
    "2026-05-03",
    "Business",
  ],
  ["build-boring-things", "Build boring things", "2026-05-04", "Business"],
  ["open-source-is-distribution", "Open source is distribution", "2026-05-05"],
  [
    "the-real-ai-moat-is-taste",
    "The real AI moat is taste",
    "2026-05-07",
    "Thoughts",
  ],
  ["p-equals-np", "P = NP", "2026-05-12", "Tech"],
  ["the-state-of-serverless", "The state of serverless", "2026-05-13", "Tech"],
  ["the-state-of-vps", "The state of VPS", "2026-05-14", "Tech"],
  ["simple-is-a-feature", "Simple is a feature", "2026-05-15", "Thoughts"],
  ["distribution", "Distribution", "2026-05-17", "Business"],
  [
    "the-state-of-renting-gpus",
    "The state of renting GPUs",
    "2026-05-18",
    "Tech",
  ],
  [
    "the-portfolio-paradox",
    "The portfolio paradox",
    "2026-05-19",
    "Psychology",
  ],
  [
    "startups-are-made-of-people",
    "Startups are made of people",
    "2026-05-20",
    "Business",
  ],
  ["perfect-timings", "Perfect timings", "2026-05-21", "Life"],
  ["the-upside-is-unlimited", "The upside is unlimited", "2026-05-22", "Life"],
  [
    "stop-finding-prompts-online",
    "Stop finding prompts online",
    "2026-05-23",
    "AI",
  ],
  [
    "the-genius-of-ecosystem-lock-ins",
    "The genius of ecosystem lock-ins",
    "2026-05-26",
    "Tech",
  ],
  ["the-lies-of-captcha", "The lies of CAPTCHA", "2026-05-27", "Tech"],
  [
    "comparison-is-a-thief-of-joy",
    "Comparison is a thief of joy",
    "2026-05-30",
    "Psychology",
  ],
  ["clarity-is-the-offer", "Clarity Is the Offer", "2026-06-01", "Business"],
  [
    "building-real-products-in-the-ai-era",
    "Building real products in the AI era",
    "2026-06-22",
  ],
  [
    "how-i-sold-ryu-before-i-built-anything",
    "How I sold Ryu before I built anything",
    "2026-06-22",
    "Business",
  ],
];

const POSTS: CalendarPost[] = ROWS.map(([slug, title, date, tag]) => ({
  id: slug,
  title,
  date,
  href: `/blog/${slug}`,
  tags: tag ? [tag] : [],
}));

// The blog's own category colours
const TAG_COLORS = {
  Dev: "#3b82f6",
  AI: "#a855f7",
  Tech: "#f97316",
  Business: "#ef4444",
  Thoughts: "#6b7280",
  Life: "#22c55e",
  Psychology: "#ec4899",
};

// May 2026 is the fullest month. Without this it opens on the newest post.
const MAY_2026 = new Date(2026, 4, 1);

export default function PostCalendarDemo() {
  return (
    <div className="w-full max-w-sm rounded-2xl bg-background p-4 shadow-sm">
      <PostCalendar
        defaultMonth={MAY_2026}
        posts={POSTS}
        tagColors={TAG_COLORS}
      />
    </div>
  );
}
