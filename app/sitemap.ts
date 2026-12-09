import type { MetadataRoute } from "next";
import { COMPONENT_DOCS } from "@/lib/component-docs";
import {
  getBlogPosts,
  getPages,
  getProjects,
  getStackItems,
} from "@/lib/content";
import { publicBaseUrl } from "@/lib/metadata";
import { sponsoringOpen } from "@/lib/sponsors";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, projects, posts, stackItems] = await Promise.all([
    getPages(),
    getProjects(),
    getBlogPosts(),
    getStackItems(),
  ]);

  const pageUrls = pages.map((page) => ({
    url: `${publicBaseUrl}/${page.slug}`,
    lastModified: new Date(page.lastEdited),
  }));

  const projectUrls = projects.map((project) => ({
    url: `${publicBaseUrl}/projects/${project.slug}`,
    lastModified: new Date(project.lastEdited ?? "2025-01-01"),
  }));

  const postUrls = posts.map((post) => ({
    url: `${publicBaseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.lastEdited ?? post.date),
  }));

  const setupUrls = stackItems.map((item) => ({
    url: `${publicBaseUrl}/setup/${item.slug}`,
    lastModified: new Date("2026-12-01"),
  }));

  return [
    {
      url: publicBaseUrl,
      lastModified: new Date("2025-01-01"),
    },
    {
      url: `${publicBaseUrl}/projects`,
      lastModified: new Date("2025-01-01"),
    },
    {
      url: `${publicBaseUrl}/blog`,
      lastModified: posts[0]?.date
        ? new Date(posts[0].date)
        : new Date("2025-01-01"),
    },
    {
      url: `${publicBaseUrl}/books`,
      lastModified: new Date("2025-01-01"),
    },
    {
      url: `${publicBaseUrl}/setup`,
      lastModified: new Date("2026-12-01"),
    },
    {
      url: `${publicBaseUrl}/ui`,
      lastModified: new Date("2026-11-29"),
    },
    ...COMPONENT_DOCS.map((doc) => ({
      url: `${publicBaseUrl}/ui/${doc.name}`,
      lastModified: new Date("2026-11-29"),
    })),
    {
      url: `${publicBaseUrl}/guestbook`,
      lastModified: new Date("2026-10-14"),
    },
    {
      url: `${publicBaseUrl}/contributions`,
      lastModified: new Date("2025-01-01"),
    },
    {
      url: `${publicBaseUrl}/2026`,
      lastModified: new Date("2026-11-27"),
    },
    {
      url: `${publicBaseUrl}/2025`,
      lastModified: new Date("2025-12-20"),
    },
    // Listed only while checkout is on: the page is hidden otherwise
    ...(sponsoringOpen()
      ? [
          {
            url: `${publicBaseUrl}/sponsor`,
            lastModified: new Date("2026-12-02"),
          },
        ]
      : []),
    {
      url: `${publicBaseUrl}/brand`,
      lastModified: new Date("2026-12-03"),
    },
    ...pageUrls,
    ...projectUrls,
    ...postUrls,
    ...setupUrls,
  ];
}
