import type { MetadataRoute } from "next";
import { COMPONENT_DOCS } from "@/lib/component-docs";
import { getBlogPosts, getPages, getProjects } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://jiaweing.com";

  const [pages, projects, posts] = await Promise.all([
    getPages(),
    getProjects(),
    getBlogPosts(),
  ]);

  const pageUrls = pages.map((page) => ({
    url: `${baseUrl}/${page.slug}`,
    lastModified: new Date(page.lastEdited),
  }));

  const projectUrls = projects.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    lastModified: new Date(project.lastEdited ?? "2025-01-01"),
  }));

  const postUrls = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.lastEdited ?? post.date),
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date("2025-01-01"),
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: new Date("2025-01-01"),
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: posts[0]?.date
        ? new Date(posts[0].date)
        : new Date("2025-01-01"),
    },
    {
      url: `${baseUrl}/books`,
      lastModified: new Date("2025-01-01"),
    },
    {
      url: `${baseUrl}/setup`,
      lastModified: new Date("2025-01-01"),
    },
    {
      url: `${baseUrl}/components`,
      lastModified: new Date("2026-11-29"),
    },
    ...COMPONENT_DOCS.map((doc) => ({
      url: `${baseUrl}/components/${doc.name}`,
      lastModified: new Date("2026-11-29"),
    })),
    {
      url: `${baseUrl}/guestbook`,
      lastModified: new Date("2026-10-14"),
    },
    {
      url: `${baseUrl}/contributions`,
      lastModified: new Date("2025-01-01"),
    },
    {
      url: `${baseUrl}/2026`,
      lastModified: new Date("2026-11-27"),
    },
    {
      url: `${baseUrl}/2025`,
      lastModified: new Date("2025-12-20"),
    },
    ...pageUrls,
    ...projectUrls,
    ...postUrls,
  ];
}
