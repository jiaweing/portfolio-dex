---
title: "How I do OG images"
date: "2026-03-17T17:10:00.000+08:00"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Guide"]
tagColors: {"Guide":"yellow"}
postTags: []
---

When you share a link on social media, the preview image that appears is called the Open Graph (OG) image. It's free advertising, a chance to catch someone's eye before they click. Most sites use a generic logo or a paid service to generate these dynamically. I do neither. I screenshot every page on my website and use that as the OG image, for free.
## What are OG images and why they matter
Open Graph images are the visual previews that show up when a URL is shared on platforms like X, Facebook, LinkedIn, or messaging apps like WhatsApp and iMessage. They're defined by a `<meta>` tag in the page's HTML:
```html
<meta property="og:image" content="https://yoursite.com/og/page-name.png" />
```
A good OG image can decide whether someone scrolls past your link or clicks it. People take under two seconds to decide whether a post is worth their attention.
## The typical approaches (and what they cost)
There are a handful of common ways to handle OG images:
**Static, one-size-fits-all image.** Many sites put their logo on a solid background and call it a day. Every page looks the same when shared.
**Dynamic generation with a framework.** Tools like Vercel's `@vercel/og` library let you generate images on the fly using JSX-like templates. This is powerful but needs API routes and designing templates in code. If you're using a static export (`output: 'export'` in Next.js), you can't use API routes at all.
**Third-party OG image services.** There's a growing market of SaaS tools that handle OG image generation for you:
- [**OpenGraph.xyz**](http://OpenGraph.xyz) starts at \$29/month for 1,000 image generations
- **OG Kit** ranges from free (25 pages) to \$299/year (10,000 pages)
- **OGSocial** starts at \$9/month
- **Bannerbear** offers dynamic image and video generation with Zapier integrations
- **Cloudinary** can handle OG images as part of its broader image platform, with paid plans starting at \$99/month
- **og:screen** takes live screenshots on demand when a social media bot requests the image
These services work, but they cost money and are hard to justify for a personal site.
## My approach: screenshot everything at build time
I have a build script that uses a headless browser to visit every page on my site, take a screenshot, and save it to a folder. Then each page references its own screenshot as the OG image.
The command is just:
```bash
bun run build:og
```
The script spins up a headless browser (think Puppeteer or Playwright), navigates to each page including dynamic ones like individual blog posts, captures a screenshot at the right dimensions (typically 1200x630px, the recommended OG image size), and saves it.
You can see how this is wired up in the [source code for my portfolio site](https://github.com/jiaweing/portfolio-dex).
### Why screenshots work so well
The OG image is a live preview of what the page looks like. Someone who sees the link shared gets a real glimpse of the content and design instead of a generic template.
If your site has a clean design, the screenshots are enticing. Even if it isn't award-winning, it gives people a concrete sense of what they're clicking into, which beats a plain logo.
### The technical flow
Here's a simplified breakdown:
1. **Collect all routes.** The script gathers every page URL on the site, both static pages and dynamic ones (like `/blog/some-post`).
2. **Launch a headless browser.** Using a tool like Puppeteer or Playwright, a headless Chrome instance spins up.
3. **Visit each page.** The browser navigates to each URL, waits for the page to fully render, then takes a screenshot.
4. **Resize and save.** The screenshot is cropped or resized to 1200x630px and saved to an output folder (e.g., `/public/og/`).
5. **Reference in meta tags.** Each page's `<head>` includes an `og:image` meta tag pointing to its corresponding screenshot file.
```mermaid
flowchart LR
  A[Collect all routes] --> B[Launch headless browser]
  B --> C[Visit each page]
  C --> D[Resize and save to /public/og/]
  D --> E[Reference in og:image meta tag]
```
The process runs in the build pipeline, so the images match the site at deploy time.
### Tools that make this possible
Two libraries dominate:
- **Puppeteer** is the original Node.js library for controlling headless Chrome. It's battle-tested and widely used for screenshot automation.
- **Playwright** is a newer alternative from Microsoft that supports Chromium, Firefox, and WebKit. It has a clean API and solid documentation for taking full-page or element-level screenshots.
Both support setting custom viewport sizes, waiting for elements to load, and saving screenshots in various formats. A basic Playwright screenshot looks like this:
```javascript
const { chromium } = require('playwright');

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 1200, height: 630 });
await page.goto('https://yoursite.com/some-page');
await page.screenshot({ path: 'og/some-page.png' });
await browser.close();
```
Since the script runs with Bun, the execution is fast and integrates neatly into the existing build toolchain.
## The trade-off: dynamic pages need advance builds
Because the screenshots are generated at build time, any new content that hasn't been built yet won't have an OG image.
For a blog, this means if you publish a new post but don't rebuild and redeploy, that post will be missing its OG image until the next build. Pages created after the last build, like a brand new blog entry, won't have a screenshot yet. A few options:
- **Always rebuild before publishing.** Make it part of your workflow to run the OG build step before deploying new content.
- **Set a fallback image.** Use a default OG image as a fallback so new pages still have *something* when shared.
- **Automate it in CI/CD.** Add the `bun run build:og` step to your deployment pipeline so it runs automatically on every deploy.
If rebuilding every time feels like too much friction, paid services help. og:screen generates screenshots on demand when a social bot requests the image, so there's no build step, at a cost.
## When this makes sense
It suits:
- **Personal sites and portfolios** where you control the build and deploy pipeline
- **Blogs with a manageable number of pages** where build times stay reasonable
- **Sites with a strong visual design** where the screenshot itself is compelling
- **Projects where you want zero ongoing costs** for OG image generation
It is less ideal for large-scale sites with thousands of pages (build times add up), sites with frequently changing content that can't always be rebuilt, or teams where the build process is complex and adding a headless browser step isn't practical.
## Wrapping up
If you have a personal site with a decent design, screenshots of your own pages are a free, effective way to get OG images. You get real page previews, no third-party dependency and full control. The only cost is a few extra seconds in your build step, which I'm happy to pay.
## References
1. Open Graph Protocol specification, [https://ogp.me/](https://ogp.me/)
2. Vercel OG Image Generation documentation, [https://vercel.com/docs/og-image-generation](https://vercel.com/docs/og-image-generation)
3. Playwright Screenshots documentation, [https://playwright.dev/docs/screenshots](https://playwright.dev/docs/screenshots)
4. Puppeteer documentation, [https://pptr.dev/](https://pptr.dev/)
5. [OpenGraph.xyz](http://OpenGraph.xyz) pricing, [https://www.opengraph.xyz/pricing](https://www.opengraph.xyz/pricing)
6. OG Kit pricing, [https://ogkit.dev/pricing](https://ogkit.dev/pricing)
7. Generate dynamic OG Images with Puppeteer in Next.js, [https://10xstudio.ai/blog/generate-dynamic-og-images-with-puppeteer-in-next-js](https://10xstudio.ai/blog/generate-dynamic-og-images-with-puppeteer-in-next-js)
8. PostHog, Using Gatsby and Puppeteer to create dynamic Open Graph images, [https://posthog.com/blog/dynamic-open-graph-images](https://posthog.com/blog/dynamic-open-graph-images)
