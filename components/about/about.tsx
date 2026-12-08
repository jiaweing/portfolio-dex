import { Background, Contact } from "@/components/about/background";
import { Builds, North, Now } from "@/components/about/builds";
import { SECTIONS, stats } from "@/components/about/data";
import { AboutHero } from "@/components/about/hero";
import { Numbers, Story } from "@/components/about/sections";
import { Beliefs, type PostLine, Writing } from "@/components/about/writing";
import "./about.css";
import "./about-slabs.css";
import "./about-classic.css";

/** The About page. `posts` is the number of blog posts, rounded down to
    the ten; `thisYear` how many of them are from `year`; `latest` the
    newest few; `ventures` the venture count the home page shows. */
export function About({
  posts,
  thisYear,
  year,
  latest,
  ventures,
}: {
  posts: number;
  ventures: number;
  thisYear: number;
  year: number;
  latest: PostLine[];
}) {
  return (
    <div className="ab pt-4 pb-16">
      <AboutHero />

      <nav aria-label="Sections" className="mt-10 flex flex-wrap gap-2">
        {SECTIONS.map((section) => (
          <a
            className="rounded-full bg-muted px-3.5 py-1.5 font-medium text-foreground text-sm transition-colors hover:bg-foreground hover:text-background"
            href={`#${section.id}`}
            key={section.id}
          >
            {section.label}
          </a>
        ))}
      </nav>

      <Numbers stats={stats(posts, ventures)} />
      <Story />
      <Builds ventures={ventures} />
      <Now />
      <North />
      <Writing latest={latest} posts={posts} thisYear={thisYear} year={year} />
      <Beliefs ventures={ventures} />
      <Background />
      <Contact />
    </div>
  );
}
