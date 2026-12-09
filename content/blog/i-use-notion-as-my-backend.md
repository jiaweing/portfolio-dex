---
title: "I use Notion as my backend"
date: "2026-03-10T13:53:00.000+08:00"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Guide"]
tagColors: {"Guide":"yellow"}
postTags: []
---

Most personal blogs run on a traditional CMS or render from markdown files in a Git repo. Mine doesn't. I use Notion as my content management system, Next.js as the frontend, and Vercel for hosting. There's no separate backend, no markdown files to manage, and no redeployment needed when I publish a new post. Even this post was written in Notion with help from Notion AI and published straight to this site.
This is how and why I set it up.
## Why Notion as a CMS
I already spend most of my day in Notion for notes, planning, and project management. Writing blog posts in yet another tool made no sense. Traditional CMS platforms like WordPress bring their own dashboards, editors, and maintenance. Markdown-in-Git is lightweight, but it adds friction: open an editor, commit, push, wait for a build.
Notion removes all of that. I write in a rich-text editor I already know. I can draft from my phone or laptop. When I'm ready to publish, I change a status field in my database. No redeploy, no terminal commands.
So **Notion is my backend**.
## The tech stack
The setup is small:
- **Notion** as the content database and editor
- **Next.js** as the frontend framework
- **Vercel** for deployment and hosting
- **Notion API** (`@notionhq/client`) to fetch content at build or request time
There's no backend server, no database to maintain, and no hosting cost. Vercel's free tier covers everything I need.
## How the Notion database works
In Notion, I have a database called "Blog" with properties like **Title**, **Slug**, **Status**, **Date**, **Tag**, and **Author**. Each row is a blog post page where I write the actual content.
**Status** is the one that matters. It controls the publishing workflow:
- **Post Idea** for rough concepts
- **Draft** while I'm writing
- **Ready for Review** when I want to proofread
- **Published** when it's live
My Next.js app only fetches posts marked "Published," so drafts and ideas can sit in the same database without showing up on the site.
## Connecting Notion to Next.js
Pulling content from the Notion API into Next.js is simple. The general approach:
**1. Create a Notion Integration**
Create an internal integration in the Notion developer portal. That gives you an API token. Then share your blog database with the integration so it has access.
**2. Install the Notion Client**
```javascript
npm install @notionhq/client
```
**3. Query the Database**
The client queries your database with filters and sorts. For example, only published posts, newest first:
```javascript
const { Client } = require("@notionhq/client");

const notion = new Client({ auth: process.env.NOTION_TOKEN });

const response = await notion.databases.query({
  database_id: process.env.DATABASE_ID,
  filter: {
    property: "Status",
    status: { equals: "Published" },
  },
  sorts: [{ property: "Date", direction: "descending" }],
});
```
**4. Convert Blocks to Renderable Content**
Notion stores content as blocks (paragraphs, headings, lists, code blocks, images, etc.), and your frontend needs something it can render. A common approach: use `notion-to-md` to turn Notion blocks into Markdown, then `react-markdown` or `markdown-to-jsx` to render that Markdown as React components.
```javascript
const { NotionToMarkdown } = require("notion-to-md");
const n2m = new NotionToMarkdown({ notionClient: notion });

const mdBlocks = await n2m.pageToMarkdown(pageId);
const markdown = n2m.toMarkdownString(mdBlocks);
```
Two steps, Notion blocks to Markdown to React. It stays simple and you control all the styling.
## Deploying on Vercel
Deployment is the easy part. Push the Next.js project to GitHub, connect it to Vercel, add your environment variables (`NOTION_TOKEN` and `DATABASE_ID`), done.
Vercel handles builds, CDN, and HTTPS for you. With **Incremental Static Regeneration (ISR)**, pages revalidate on a schedule, say every 60 seconds, so new or updated posts show up without a full rebuild.
```javascript
export const getStaticProps = async () => {
  const posts = await getAllPublished();
  return {
    props: { posts },
    revalidate: 60,
  };
};
```
So I write a post in Notion, set the status to "Published," and within a minute it's live. No git push, no CI pipeline, no waiting.

```mermaid
flowchart LR
  W["Write in Notion"] --> S["Status: Published"]
  S --> A["Notion API query"]
  A --> M["notion-to-md"]
  M --> R["React components"]
  R --> V["Vercel ISR, every 60s"]
  V --> L[Live site]
```

## Things to watch out for
There are trade-offs. A few things I've learned:
**Image URL expiration.** Notion serves images from temporary S3 URLs that expire after about an hour. If you statically generate pages, those image URLs will break eventually. Download the images to your own storage or use a proxy that refreshes the URLs.
**API rate limits.** Notion's API has rate limits, so cache responses aggressively. A simple in-memory cache with a "stale while revalidate" pattern is enough for most personal blogs.
**Rendering fidelity.** Not every Notion block type maps perfectly to Markdown. Tables, for instance, need the `remark-gfm` plugin if you're using `react-markdown`. Some block types like synced blocks or databases within pages may need custom handling.
**API response speed.** The Notion API is slower than a local database. Caching and static generation help, but expect first builds to take longer than a pure markdown blog.
## Why I love this workflow
I've always loved writing, and this setup made me enjoy it more because **it removes friction**. I don't switch between "writing mode" and "publishing mode." I write where I already think and plan, and the plumbing stays out of sight.
What makes it nice:
- **Writing in Notion feels natural.** The editor is fast, supports rich formatting, and works great on mobile.
- **Notion AI helps with drafting.** I can brainstorm, outline, and polish posts without leaving the app.
- **No deployment step.** Publishing is just a status change. The site updates itself.
- **Everything lives in one place.** My blog ideas, drafts, and published posts are all in the same database, easy to search, filter, and organize.
## If you want to try it
If you're thinking about using Notion as a CMS for your own site, this is what I'd do:
1. **Start with a clean database schema.** Define your properties upfront: title, slug, status, date, tags. Keep it simple.
2. **Use the official Notion API and client.** The `@notionhq/client` package is well-maintained and straightforward.
3. **Convert Notion content to Markdown as an intermediate step.** It gives you flexibility and avoids vendor lock-in.
4. **Cache aggressively.** Don't hit the Notion API on every page request. Use ISR or server-side caching.
5. **Handle images separately.** Download them to your own hosting to avoid expiration issues.
6. **Deploy on Vercel or Netlify.** Both offer free tiers that are more than enough for a personal blog.
And if you ever want to leave Notion, you can export your content to Markdown files. You're not locked in.
## References
1. Notion API documentation, [https://developers.notion.com](https://developers.notion.com)
2. Jordan Eldredge, "Using Notion as my CMS with Next.js," [https://jordaneldredge.com/notion-cms/](https://jordaneldredge.com/notion-cms/)
3. Mary Gathoni, "How to Create Next.js Blog Using Notion as a CMS," Bejamas, [https://bejamas.com/hub/guides/how-to-create-next-js-blog-using-notion-as-a-cms](https://bejamas.com/hub/guides/how-to-create-next-js-blog-using-notion-as-a-cms)
4. ppaanngggg, "Notion as a Headless CMS for Next.js 15 in 2025," Medium, [https://ppaanngggg.medium.com/notion-as-a-headless-cms-for-next-js-15-in-2025-f08207280e67](https://ppaanngggg.medium.com/notion-as-a-headless-cms-for-next-js-15-in-2025-f08207280e67)
5. Vercel, "Notion-Powered Next.js Blog Template," [https://vercel.com/templates/next.js/notion-powered-blog](https://vercel.com/templates/next.js/notion-powered-blog)
6. notion-to-md package, [https://github.com/souvikinator/notion-to-md](https://github.com/souvikinator/notion-to-md)
