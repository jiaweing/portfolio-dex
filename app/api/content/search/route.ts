import profileData from "@/data/profile.json";
import { COMPONENT_DOCS } from "@/lib/component-docs";
import { getBlogPosts, getProjects, getStackItems } from "@/lib/content";
import { postDay } from "@/lib/content-values";
import { type SearchIndex, searchEntry } from "@/lib/search-match";
import { cachedContentJson } from "../cached-json";

// Everything site search can find besides the pages: built with the site and
// refreshed with the other content routes, fetched once when search opens.
export const revalidate = 1800;

const dayOf = (date: string | undefined) =>
  date
    ? postDay(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

interface Book {
  title: string;
  author: string;
  url: string;
}

export async function GET() {
  const [projects, posts, setup] = await Promise.all([
    getProjects(),
    getBlogPosts(),
    getStackItems(),
  ]);
  const index: SearchIndex = {
    project: projects.map((p) =>
      searchEntry(
        "project",
        p.title,
        [p.year, p.description].filter(Boolean).join(", "),
        `/projects/${p.slug}`,
        [p.slug, ...p.techStack]
      )
    ),
    post: posts.map((p) =>
      searchEntry("post", p.title, dayOf(p.date), `/blog/${p.slug}`, [
        p.slug.replace(/-/g, " "),
        ...(p.postTags ?? []),
      ])
    ),
    setup: setup.map((s) =>
      searchEntry("setup", s.name, s.category, `/setup/${s.slug}`, [
        s.brand,
        s.category,
      ])
    ),
    book: (profileData.books as Book[]).map((b) =>
      searchEntry("book", b.title, b.author, b.url, [b.author])
    ),
    ui: COMPONENT_DOCS.map((doc) =>
      searchEntry("ui", doc.title, doc.description, `/ui/${doc.name}`, [
        "component",
        doc.name,
        doc.group,
      ])
    ),
  };
  return cachedContentJson(index);
}
