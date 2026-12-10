import { About } from "@/components/about/about";
import { ventureCount } from "@/components/projects/project-list";
import { getBlogPosts, getProjects } from "@/lib/content";
import { postDay } from "@/lib/content-values";
import {
  dynamicOgImage,
  generateMetadata as pageMetadata,
} from "@/lib/metadata";

// Rebuilt hourly, so the post count and the latest posts stay current
export const revalidate = 3600;

// The venture count is the home page's, read from the projects, so the
// two pages always say the same number
export async function generateMetadata() {
  const ventures = ventureCount(await getProjects());
  return pageMetadata({
    title: "About Me",
    description: `Jia Wei Ng is a software engineer and founder based in Singapore. He launched titan.tf at 15, has built ${ventures} ventures, and is now building Ryu, a local-first AI runtime.`,
    url: "/about",
    image: dynamicOgImage({
      title: "About Me",
      subtitle: "A founder, designer and engineer based in Singapore",
    }),
  });
}

const LATEST = 3;

/** The ten below a count, so "more than" holds even on a round number */
const tenBelow = (count: number) =>
  Math.floor(Math.max(count - 1, 0) / 10) * 10;

export default async function AboutPage() {
  const [posts, projects] = await Promise.all([getBlogPosts(), getProjects()]);
  // The year of the newest post: the one the writing is busiest in
  const year = posts[0]
    ? new Date(posts[0].date).getFullYear()
    : new Date().getFullYear();
  const thisYear = posts.filter(
    (post) => postDay(post.date).getFullYear() === year
  ).length;

  return (
    <About
      latest={posts
        .slice(0, LATEST)
        .map(({ slug, title, date }) => ({ slug, title, date }))}
      posts={tenBelow(posts.length)}
      thisYear={tenBelow(thisYear)}
      ventures={ventureCount(projects)}
      year={year}
    />
  );
}
