import { getBlogPosts, getProjects, withSummaries } from "@/lib/content";
import { blogPostUrl } from "@/lib/metadata";

// What the portfolio MCP server (/mcp, its server card and the /api/mcp
// routes) tells agents: who it is, its profile tool and content summaries.

export const MCP_SERVER = { name: "jiaweing-portfolio", version: "1.0.0" };

export const PROFILE_TOOL_DESCRIPTION =
  "Get Jia Wei Ng's profile: name, bio, current roles, and social links";

// Content that fails to load reads as an empty list.

export async function projectSummaries() {
  const projects = await getProjects().catch(() => []);
  return projects.map((p) => ({
    title: p.title,
    description: p.description,
    year: p.year,
    techStack: p.techStack,
    url: p.url || undefined,
    github: p.github || undefined,
    status: p.status,
  }));
}

export async function postSummaries() {
  const posts = await getBlogPosts()
    .then(withSummaries)
    .catch(() => []);
  return posts.map((p) => ({
    title: p.title,
    slug: p.slug,
    date: p.date,
    description: p.description,
    tags: p.tags,
    url: blogPostUrl(p.slug),
  }));
}
