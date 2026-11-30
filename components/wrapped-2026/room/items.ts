import { formatDay, MONTH_NAMES, nf } from "@/lib/format";
import {
  CODE_STATS,
  HOOK,
  LINKEDIN,
  MILESTONES,
} from "@/lib/wrapped-2026-data";
import { summarise } from "../days";
import type { WrappedData } from "../types";

/* What there is to find in the room. Every card is built from the same facts
   as the page: the static ones in lib/wrapped-2026-data.ts and the live ones
   the page already loads. Nothing here is new information. */

export interface RoomStat {
  value: string;
  label: string;
}

export interface RoomItem {
  id: string;
  /** The thing in the room, as it is named on its tag */
  thing: string;
  kicker: string;
  title: string;
  body: string;
  stats: RoomStat[];
  href?: string;
  go?: string;
  /** Spot ink, a CSS variable of the page */
  ink: string;
  tier: "Common" | "Rare" | "Legendary";
}

/** A card's words, and its link if it has one, from a milestone of the year */
function fromMilestone(id: string) {
  const m = MILESTONES.find((x) => x.id === id);
  if (!m) {
    throw new Error(`No milestone called ${id}`);
  }
  const { kicker, title, body, href } = m;
  return href ? { kicker, title, body, href } : { kicker, title, body };
}

export function roomItems(data: WrappedData): RoomItem[] {
  const { best, longest, active, total } = summarise(data.days);
  const contributions = total || CODE_STATS.contributionsFallback;
  const times = (contributions / CODE_STATS.contributions2025).toFixed(1);
  const peak = Math.max(0, ...data.perMonth);
  const peakMonth = MONTH_NAMES[data.perMonth.indexOf(peak)];

  const channels = data.social
    .filter((s) => s.values.length > 0)
    .map((s) => ({ label: s.label, last: s.values.at(-1) ?? 0 }))
    .sort((a, b) => b.last - a.last);

  const codeStats: RoomStat[] = [
    { value: `${times}x`, label: "last year" },
    { value: nf.format(CODE_STATS.pullRequests), label: "pull requests" },
    { value: nf.format(CODE_STATS.issues), label: "issues" },
  ];
  if (best) {
    codeStats.push({
      value: nf.format(best.count),
      label: `best day, ${formatDay(best.date)}`,
    });
  }
  if (longest > 0) {
    codeStats.push({ value: `${longest} days`, label: "longest streak" });
  }
  if (active > 0) {
    codeStats.push({
      value: nf.format(active),
      label: "days with a contribution",
    });
  }

  return [
    {
      id: "mail",
      thing: "The stack of mail",
      kicker: "Matchmaking failed",
      title: `${nf.format(HOOK.applied)} applications`,
      body: `I applied to ${nf.format(HOOK.applied)} jobs and got ${HOOK.interviews} interviews. So I started my own company.`,
      stats: [
        { value: nf.format(HOOK.applied), label: "jobs applied to" },
        { value: String(HOOK.interviews), label: "interviews" },
        { value: String(HOOK.companies), label: "company started" },
      ],
      href: HOOK.href,
      go: `The post, ${HOOK.likes} likes`,
      ink: "var(--pink)",
      tier: "Legendary",
    },
    {
      id: "diploma",
      thing: "The frame on the wall",
      ...fromMilestone("graduated"),
      stats: [],
      ink: "var(--cyan)",
      tier: "Rare",
    },
    {
      id: "phone",
      thing: "The phone",
      ...fromMilestone("better-age"),
      stats: [],
      ink: "var(--green)",
      tier: "Common",
    },
    {
      id: "chair",
      thing: "The boss chair",
      ...fromMilestone("ceo"),
      stats: [
        {
          value: nf.format(CODE_STATS.amajorRepos),
          label: "new repos at A Major",
        },
      ],
      go: "amajor.ai",
      ink: "var(--amber)",
      tier: "Legendary",
    },
    {
      id: "light",
      thing: "The SM7B on its boom arm",
      ...fromMilestone("live"),
      stats: [],
      go: "The channel",
      ink: "var(--pink)",
      tier: "Rare",
    },
    {
      id: "cup",
      thing: "The cup on the shelf",
      ...fromMilestone("block71"),
      stats: [],
      ink: "var(--lime)",
      tier: "Rare",
    },
    {
      id: "plaque",
      thing: "The plaque on the shelf",
      ...fromMilestone("anthropic"),
      stats: [],
      go: "amajor.ai",
      ink: "var(--amber)",
      tier: "Rare",
    },
    {
      id: "medal",
      thing: "The medal on the shelf",
      ...fromMilestone("comebck"),
      stats: [],
      ink: "var(--indigo)",
      tier: "Common",
    },
    {
      id: "bed",
      thing: "The bed",
      ...fromMilestone("grind"),
      stats: [],
      go: "Follow along on X",
      ink: "var(--magenta)",
      tier: "Common",
    },
    {
      id: "crate",
      thing: "The supply crate",
      ...fromMilestone("ryu"),
      stats: [
        { value: String(CODE_STATS.ryuApps), label: "apps" },
        { value: `${CODE_STATS.models}+`, label: "models" },
        { value: `${CODE_STATS.mcpTools}+`, label: "MCP tools" },
        { value: String(CODE_STATS.ryuStars), label: "stars on GitHub" },
      ],
      go: "ryuhq.com",
      ink: "var(--cyan)",
      tier: "Legendary",
    },
    {
      id: "monitors",
      thing: "The monitors",
      kicker: "The grind",
      title: `${nf.format(contributions)} contributions`,
      body: `Most of this year was written on GitHub, one contribution at a time. Last year it was ${nf.format(CODE_STATS.contributions2025)}.`,
      stats: codeStats,
      href: "https://github.com/jiaweing",
      go: "GitHub",
      ink: "var(--lime)",
      tier: "Legendary",
    },
    {
      id: "drawers",
      thing: "The drawers",
      kicker: "Open source",
      title: "DropDrawer",
      body: "A responsive dropdown and drawer component for shadcn/ui. Still picking up stars.",
      stats: [
        {
          value: String(CODE_STATS.dropDrawerStars),
          label: "stars on GitHub",
        },
      ],
      href: "https://github.com/jiaweing/DropDrawer",
      go: "DropDrawer on GitHub",
      ink: "var(--cyan)",
      tier: "Rare",
    },
    {
      id: "posts",
      thing: "The second screen",
      kicker: "On air",
      title: `${nf.format(data.postTotal)} posts on the blog`,
      body:
        peak > 0
          ? `${nf.format(peak)} of them went out in ${peakMonth}.`
          : "Every one of them written this year.",
      stats: [],
      href: "/blog",
      go: "The blog",
      ink: "var(--amber)",
      tier: "Common",
    },
    {
      id: "tv",
      thing: "The TV",
      kicker: "Channels",
      title: `Followers, since ${data.socialSince}`,
      body: `${nf.format(LINKEDIN.impressions)} impressions on LinkedIn, and ${nf.format(LINKEDIN.reached)} people reached.`,
      stats: channels.map((c) => ({
        value: nf.format(c.last),
        label: c.label,
      })),
      ink: "var(--magenta)",
      tier: "Rare",
    },
  ];
}
