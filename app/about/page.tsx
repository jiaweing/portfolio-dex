import { About } from "@/components/about/about";
import { getBlogPosts } from "@/lib/content";
import { dynamicOgImage, generateMetadata } from "@/lib/metadata";

// Rebuilt hourly, so the post count and the latest posts stay current
export const revalidate = 3600;

export const metadata = generateMetadata({
  title: "About Me",
  description:
    "Jia Wei Ng is a software engineer and founder based in Singapore. He launched titan.tf at 15, has founded 18 startups, and is now building Ryu, a local-first AI runtime.",
  url: "/about",
  image: dynamicOgImage({
    title: "About Me",
    subtitle: "A founder, designer and engineer based in Singapore",
  }),
});

const LATEST = 3;

/** The ten below a count, so "more than" holds even on a round number */
const tenBelow = (count: number) =>
  Math.floor(Math.max(count - 1, 0) / 10) * 10;

export default async function AboutPage() {
  const posts = await getBlogPosts();
  // The year of the newest post: the one the writing is busiest in
  const year = posts[0]
    ? new Date(posts[0].date).getFullYear()
    : new Date().getFullYear();
  const thisYear = posts.filter(
    (post) => new Date(post.date).getFullYear() === year
  ).length;

  return (
    <About
      latest={posts
        .slice(0, LATEST)
        .map(({ slug, title, date }) => ({ slug, title, date }))}
      posts={tenBelow(posts.length)}
      thisYear={tenBelow(thisYear)}
      year={year}
    />
  );
}
