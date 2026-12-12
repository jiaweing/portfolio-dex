import { getBlogPosts, withSummaries } from "@/lib/content";
import { publicBaseUrl } from "@/lib/metadata";

export const revalidate = 3600;

export async function GET() {
  const posts = await withSummaries(await getBlogPosts());

  const items = posts
    .map((post) => {
      const postUrl = `${publicBaseUrl}/blog/${post.slug}`;
      const pubDate = post.date ? new Date(post.date).toUTCString() : "";
      const description = post.description
        ? `<![CDATA[${post.description}]]>`
        : "";
      const categories = post.tags
        .map((tag) => `<category>${escape(tag)}</category>`)
        .join("");

      return `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${postUrl}</link>
      <guid isPermaLink="true">${postUrl}</guid>
      ${pubDate ? `<pubDate>${pubDate}</pubDate>` : ""}
      ${post.description ? `<description>${description}</description>` : ""}
      ${categories}
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Blog</title>
    <link>${publicBaseUrl}/blog</link>
    <description>Thoughts on software engineering, design, and technology.</description>
    <language>en-us</language>
    <atom:link href="${publicBaseUrl}/feed.xml" rel="self" type="application/rss+xml"/>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}

function escape(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
