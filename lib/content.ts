import {
  blog as blogCollection,
  pages as pagesCollection,
  projects as projectsCollection,
} from "collections/server";
import stackData from "@/content/stack.json";
import {
  type Block,
  calculateReadingTime,
  extractDescriptionFromBlocks,
} from "@/lib/blocks";
import { markdownToBlocks } from "@/lib/blocks-markdown";
import { absoluteUrl, decodeSlug, isSiteGone } from "@/lib/content-values";
import {
  galleryPhotos,
  type ProjectPhoto,
  type SiteShotSources,
  siteCoverOf,
  sitePhotosOf,
} from "@/lib/site-shots";

// All content lives in /content as markdown, collected by Fumadocs at build
// time. This module holds the content types and their loaders.

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  date: string;
  lastEdited?: string;
  description: string;
  tags: string[];
  tagColors?: Record<string, string>;
  postTags?: string[];
  cover?: string;
  readingTime: number; // in minutes
  pinned?: boolean;
}

export interface Page {
  id: string;
  slug: string;
  title: string;
  content?: string;
  cover?: string;
  lastEdited: string;
  description?: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  description: string;
  url?: string;
  /** The project's own domain no longer exists, so no link goes to it */
  isSiteGone?: boolean;
  github?: string;
  techStack: string[];
  badges: { name: string; color: string }[];
  status: string;
  /** The project's own cover art */
  cover?: string;
  /** Photo of its own site for the /projects card. Comes before
      the cover art there. */
  siteCover?: SiteShotSources;
  logo?: string;
  /** Dark mode logo for marks that flip with the theme */
  logoDark?: string;
  year: string;
  screenshots: string[];
  /** The gallery on its own page: its site, its cover art, its screenshots */
  photos: ProjectPhoto[];
  lastEdited?: string;
}

export interface StackItem {
  id: string;
  name: string;
  description: string;
  url: string;
  category: string;
  categoryColor: string;
  platforms: { name: string; color: string }[];
  hideFavicon: boolean;
  /** URL segment of the item page, /setup/<slug> */
  slug: string;
  /** Physical gear shows a product photo, software shows its app icon */
  kind: "gear" | "software";
  /** Maker name as written on its own site */
  brand?: string;
  /** Public path of the cut-out photo or icon. Missing means no clean official image exists */
  image?: string;
  /** Set for a bare one-colour logo, so it gets a tile on a card of the same tone */
  imageTone?: "dark" | "light";
}

type Entry = {
  info: { path: string };
  getText: (type: "raw") => Promise<string>;
};

const slugOf = (entry: Entry) => entry.info.path.replace(/\.mdx?$/, "");

const stripFrontmatter = (raw: string) =>
  raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");

async function loadBlocks(entry: Entry): Promise<Block[]> {
  return markdownToBlocks(stripFrontmatter(await entry.getText("raw")));
}

const todayStr = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

// --- Blog Posts ---

type BlogEntry = (typeof blogCollection)[number];

function toPost(entry: BlogEntry): BlogPost {
  const slug = slugOf(entry);
  return {
    id: slug,
    slug,
    title: entry.title,
    date: entry.date,
    lastEdited: entry.lastEdited,
    description: entry.description,
    tags: entry.tags,
    tagColors: entry.tagColors,
    postTags: entry.postTags,
    cover: entry.cover,
    readingTime: 0, // calculated on individual post page
    pinned: entry.pinned,
  };
}

// Drafts and future dated posts stay hidden unless OG generation opts in
function isVisible(entry: BlogEntry, includeHidden: boolean) {
  if (includeHidden) return true;
  if (entry.draft) return false;
  return !entry.date || entry.date.slice(0, 10) <= todayStr();
}

const byDateDesc = (a: BlogEntry, b: BlogEntry) =>
  b.date.localeCompare(a.date) ||
  (b.lastEdited ?? "").localeCompare(a.lastEdited ?? "");

export async function getBlogPosts(options?: {
  includeAll?: boolean;
}): Promise<BlogPost[]> {
  return [...blogCollection]
    .filter((entry) => isVisible(entry, Boolean(options?.includeAll)))
    .sort(byDateDesc)
    .map(toPost);
}

export async function getBlogPost(
  slug: string
): Promise<{ post: BlogPost | null; blocks: Block[] }> {
  const wanted = decodeSlug(slug);
  const entry = blogCollection.find((e) => slugOf(e) === wanted);
  const includeHidden = process.env.OG_BUILD_INCLUDE_UNPUBLISHED === "true";
  if (!(entry && isVisible(entry, includeHidden))) {
    return { post: null, blocks: [] };
  }
  const blocks = await loadBlocks(entry);
  return {
    post: { ...toPost(entry), readingTime: calculateReadingTime(blocks) },
    blocks,
  };
}

// No post sets a description in its front matter, so lists that show one
// (feed, /markdown, MCP) take it from the post's opening text, as the post
// page does. Worked out once per post per server.
const summaries = new Map<string, string>();
let entriesBySlug: Map<string, BlogEntry> | undefined;

async function summaryOf(slug: string): Promise<string> {
  const known = summaries.get(slug);
  if (known !== undefined) {
    return known;
  }
  entriesBySlug ??= new Map(blogCollection.map((e) => [slugOf(e), e]));
  const entry = entriesBySlug.get(slug);
  // One line: a line break inside a paragraph would break a list item
  const summary = entry
    ? extractDescriptionFromBlocks(await loadBlocks(entry)).replace(/\s+/g, " ")
    : "";
  summaries.set(slug, summary);
  return summary;
}

/** The posts, each with its summary filled in */
export function withSummaries(posts: BlogPost[]): Promise<BlogPost[]> {
  return Promise.all(
    posts.map(async (post) =>
      post.description
        ? post
        : { ...post, description: await summaryOf(post.slug) }
    )
  );
}

// --- Generic Pages ---

type PageEntry = (typeof pagesCollection)[number];

function toPage(entry: PageEntry): Page {
  const slug = slugOf(entry);
  return {
    id: slug,
    slug,
    title: entry.title,
    lastEdited: entry.lastEdited,
    cover: entry.cover,
    description: entry.description,
  };
}

export async function getPages(): Promise<Page[]> {
  return pagesCollection.map(toPage);
}

export async function getPage(
  slug: string
): Promise<{ page: Page | null; blocks: Block[] }> {
  const entry = pagesCollection.find((e) => slugOf(e) === slug);
  if (!entry) return { page: null, blocks: [] };
  return { page: toPage(entry), blocks: await loadBlocks(entry) };
}

// --- Projects ---

type ProjectEntry = (typeof projectsCollection)[number];

function toProject(entry: ProjectEntry): Project {
  const slug = slugOf(entry);
  return {
    id: slug,
    slug,
    title: entry.title,
    description: entry.description,
    url: absoluteUrl(entry.url),
    isSiteGone: isSiteGone(slug),
    github: entry.github,
    techStack: entry.techStack,
    badges: entry.badges,
    status: entry.status,
    year: entry.year,
    logo: entry.logo,
    logoDark: entry.logoDark,
    cover: entry.cover,
    siteCover: siteCoverOf(slug),
    screenshots: entry.screenshots,
    photos: galleryPhotos({
      sitePhotos: sitePhotosOf(slug),
      cover: entry.cover,
      screenshots: entry.screenshots,
    }),
    lastEdited: entry.lastEdited,
  };
}

export async function getProjects(): Promise<Project[]> {
  return projectsCollection
    .filter((entry) => !entry.hidden)
    .toSorted((a, b) => a.order - b.order)
    .map(toProject);
}

export async function getProject(
  slug: string
): Promise<{ project: Project | null; blocks: Block[] }> {
  const entry = projectsCollection.find((e) => slugOf(e) === slug);
  if (!entry || entry.hidden) return { project: null, blocks: [] };
  return { project: toProject(entry), blocks: await loadBlocks(entry) };
}

// --- Stack Items ---

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export async function getStackItems(): Promise<StackItem[]> {
  return (stackData as Omit<StackItem, "id">[]).map((item) => ({
    ...item,
    id: item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    slug: item.slug || slugify(item.name),
    kind: item.kind ?? "software",
  }));
}

export async function getStackItem(slug: string): Promise<StackItem | null> {
  const items = await getStackItems();
  return items.find((item) => item.slug === slug) ?? null;
}
