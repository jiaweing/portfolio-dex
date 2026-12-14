import type { Metadata } from "next";
import type { BlogPost, Page, Project } from "@/lib/content";

interface SiteConfig {
  name: string;
  description: string;
  url: string;
  ogImage: string;
  links: {
    twitter: string;
    github: string;
  };
}

export const siteConfig: SiteConfig = {
  name: "Jia Wei Ng",
  description:
    "Jia Wei Ng: founder, designer & engineer in Singapore. CEO at amajor.ai (AI agents), co-founder of ryu. Google APAC Top 1 Singapore 2025.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://jiaweing.com",
  // Drawn by app/api/og, so it never goes stale like a saved screenshot
  ogImage: "https://jiaweing.com/api/og",
  links: {
    twitter: "https://twitter.com/jiaweihq",
    github: "https://github.com/jiaweing",
  },
};

/** The @handle for the twitter:creator tag */
export const twitterCreator = siteConfig.links.twitter.replace(
  "https://twitter.com/",
  "@"
);

/** Base URL of the sitemap, robots.txt and RSS feed links */
export const publicBaseUrl =
  process.env.NEXT_PUBLIC_BASE_URL || "https://jiaweing.com";

const LEADING_SLASH = /^\//;
const SLASHES = /\//g;

/** A route's pre-generated OG image name in public/og: / is index, /foo/bar is foo-bar */
export function ogImageName(route: string) {
  return route === "/"
    ? "index"
    : route.replace(LEADING_SLASH, "").replace(SLASHES, "-");
}

interface MetadataOptions {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  tags?: string[];
  category?: string;
  noIndex?: boolean;
  noFollow?: boolean;
  crawlDelay?: number;
}

export function generateMetadata(options: MetadataOptions = {}): Metadata {
  const {
    title,
    description,
    image,
    url,
    type = "website",
    publishedTime,
    modifiedTime,
    authors,
    tags,
    category,
    noIndex,
    noFollow,
    crawlDelay,
  } = options;

  // When using a template in layout.tsx, we should pass the raw title
  const pageTitle = title || siteConfig.name;

  const pageDescription = description || siteConfig.description;
  const pageUrl =
    url === "/"
      ? siteConfig.url
      : url
        ? new URL(url, siteConfig.url)
        : siteConfig.url;

  // The static OG image scripts/generate-og.ts saved in public/og. The home
  // page (and any page without a url) uses the drawn site card instead
  const staticOgPath = url && url !== "/" ? ogImageName(url) : null;
  const staticOgUrl = staticOgPath
    ? new URL(`/og/${staticOgPath}.png`, siteConfig.url).toString()
    : siteConfig.ogImage;

  // An explicit image wins over the static pre-generated one
  const ogImageUrl = image || staticOgUrl;

  const openGraphImages = [
    {
      url: ogImageUrl,
      width: 1200,
      height: 630,
      alt: title || siteConfig.name,
    },
  ];

  return {
    title, // Next.js will apply the template from layout.tsx
    description: pageDescription,
    metadataBase: new URL(siteConfig.url),
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: pageUrl,
      siteName: siteConfig.name,
      images: openGraphImages,
      locale: "en_US",
      type,
      publishedTime,
      modifiedTime,
      authors,
      tags,
      section: category,
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: [ogImageUrl],
      creator: twitterCreator,
    },
    robots: {
      index: noIndex !== true,
      follow: noFollow !== true,
      googleBot: {
        index: noIndex !== true,
        follow: noFollow !== true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
      ...(crawlDelay && { crawlDelay }),
    },
    other: {
      ...(publishedTime && { "article:published_time": publishedTime }),
      ...(modifiedTime && { "article:modified_time": modifiedTime }),
    },
  };
}

/** The /api/og image, with `params` set in order; undefined ones are left out */
export function dynamicOgImage(params: Record<string, string | undefined>) {
  const og = new URL("/api/og", siteConfig.url);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      og.searchParams.set(key, value);
    }
  }
  return og.toString();
}

/** A path on this site, such as a cover image, as a full URL */
export const siteUrl = (path: string) => `${siteConfig.url}${path}`;

export const blogPostUrl = (slug: string) => siteUrl(`/blog/${slug}`);

export const projectPageUrl = (slug: string) => siteUrl(`/projects/${slug}`);

/** A post or project's saved share card (lib/og-cards.ts), else its cover,
    else its drawn OG card */
function articleImage(
  item: Pick<BlogPost, "cover" | "title" | "description">,
  type: "blog" | "project",
  card: string | undefined
) {
  if (card) {
    return card;
  }
  return item.cover
    ? siteUrl(item.cover)
    : dynamicOgImage({
        title: item.title,
        type,
        subtitle: item.description || undefined,
      });
}

/** `card` is the post's saved share card, from savedOgCard in lib/og-cards.ts */
export function generateBlogMetadata(post: BlogPost, card?: string): Metadata {
  const authorNames = [siteConfig.name];

  return generateMetadata({
    title: post.title,
    description: post.description,
    image: articleImage(post, "blog", card),
    url: `/blog/${post.slug}`,
    type: "article",
    publishedTime: post.date,
    modifiedTime: post.lastEdited ?? post.date,
    authors: authorNames,
    tags: post.tags,
    category: "blog",
  });
}

/** `card` is the project's saved share card, from savedOgCard in
    lib/og-cards.ts */
export function generateProjectMetadata(
  project: Project,
  card?: string
): Metadata {
  return generateMetadata({
    title: project.title,
    description: project.description,
    image: articleImage(project, "project", card),
    url: `/projects/${project.slug}`,
    type: "article",
    category: "project",
    tags: project.techStack,
  });
}

export function generatePageMetadata(page: Page): Metadata {
  return generateMetadata({
    title: page.title,
    description: page.description,
    image: page.cover ? siteUrl(page.cover) : undefined,
    url: `/${page.slug}`, // Assuming generic pages are at root or need adjustment based on route
    modifiedTime: page.lastEdited,
  });
}
