import Link from "next/link";
import { AppDeck } from "@/components/AppDeck";
import { PostTags } from "@/components/blog/PostTags";
import { PostDayBadge } from "@/components/blog/post-day-badge";
import { groupByMonth } from "@/components/blog/post-list/post-months";
import { RssFeedLink } from "@/components/blog/rss-feed-link";
import { ExperienceSection } from "@/components/ExperienceSection";
import { GuestbookBook } from "@/components/guestbook/guestbook-book";
import { ProfileBio } from "@/components/ProfileBio";
import { PassportBook } from "@/components/passport/passport-book";
import { ventureCount } from "@/components/projects/project-list";
import { StatsBento } from "@/components/StatsBento";
import { SponsorsSection } from "@/components/sponsors/sponsor-slots";
import { FadeIn } from "@/components/ui/fade-in";
import { PhotoGallery } from "@/components/ui/gallery";
import { LazyMount } from "@/components/ui/lazy-mount";
import { getBlogPosts, getProjects } from "@/lib/content";
import { generateMetadata } from "@/lib/metadata";
import "@/components/home-wide.css";

export const metadata = generateMetadata({
  title: "a founder, designer & engineer",
  description:
    "Just an ordinary guy who makes software, with unique and original digital experiences.",
  url: "/",
});

export default async function Home() {
  const [projects, allPosts] = await Promise.all([
    getProjects(),
    getBlogPosts(),
  ]);
  const recentPosts = allPosts.slice(0, 5);
  const groups = groupByMonth(recentPosts);

  return (
    <>
      <h1 className="sr-only">Jia Wei Ng</h1>
      <p className="sr-only">
        Jia Wei Ng (Jay) is a Singapore-based founder, software engineer, and
        designer. He is CEO of amajor.ai, building AI agent products including
        ryu, a consumer AI assistant launching in 2026. He also founded
        supply.tf (streetwear), hosts the Update Night podcast, and previously
        built titan.tf which reached 470,000 unique players and 10,000 monthly
        active users. Awards: Google APAC Solution Challenge 2025 Top 1
        Singapore, two-time Dell Cloud Native Award winner (1st place), Dell
        Innovatefest 2025 finalist (featured in Business Times), GovTech ×
        OpenAI Hackathon 2024 top 10%. BSc Computing Science, University of
        Glasgow / Singapore Institute of Technology.
      </p>
      <div className="relative">
        <div className="relative z-10">
          {/* Temporarily hidden. Restore import when bringing this banner back. */}
          <ProfileBio />
          <SponsorsSection className="mt-12" />
          <FadeIn delay={0.2}>
            <div className="mt-16">
              <PhotoGallery />
            </div>
          </FadeIn>
          <FadeIn delay={0.25}>
            <div className="mt-12">
              <AppDeck projects={projects} />
            </div>
          </FadeIn>
          <FadeIn delay={0.3}>
            <div className="home-wide mt-16 lg:mt-24">
              <h3 className="mb-4 font-semibold">at a glance</h3>
              <StatsBento ventures={ventureCount(projects)} />
            </div>
          </FadeIn>
          {/* The 2025 trip as a passport; /passport sends people here. It is
              close to half of everything on this page and sits far down
              it, so it is put in when the reader gets near. */}
          <div className="home-wide mt-16 lg:mt-24">
            <LazyMount className="h-[612px] lg:h-[711px]" id="passport">
              <PassportBook />
            </LazyMount>
          </div>
          {/* The guestbook lives here only, to read and sign right on the
              home page; /guestbook sends people here. Put in when the reader
              gets near, like the passport above it. */}
          <div className="mt-16 lg:mt-24">
            <LazyMount
              className="h-[560px] scroll-mt-24 lg:h-[700px]"
              id="guestbook"
            >
              <GuestbookBook id="guestbook" section />
            </LazyMount>
          </div>
          {recentPosts.length > 0 && (
            <FadeIn delay={0.3}>
              <div className="mt-16">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">writing</h3>
                    <RssFeedLink />
                  </div>
                  <Link
                    className="text-muted-foreground text-sm hover:text-foreground"
                    href="/blog"
                  >
                    all {allPosts.length} posts{" "}
                    <span aria-hidden="true" className="t-learn-arrow">
                      →
                    </span>
                  </Link>
                </div>
                <div className="space-y-6 text-sm leading-relaxed">
                  {groups.map((group) => (
                    <div key={group.label}>
                      <p className="mb-2 font-medium text-muted-foreground">
                        {group.label}
                      </p>
                      <div className="grid gap-1 space-y-1">
                        {group.posts.map((post) => (
                          <article
                            className="group relative flex min-w-0"
                            key={post.id}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              {post.date && <PostDayBadge date={post.date} />}
                              <Link
                                className="min-w-0 truncate font-medium text-foreground leading-relaxed"
                                href={`/blog/${post.slug}`}
                              >
                                {post.title}
                              </Link>
                              <PostTags
                                tagColors={post.tagColors}
                                tags={post.tags}
                              />
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>
          )}
          <FadeIn delay={0.4}>
            <ExperienceSection projects={projects} />
          </FadeIn>
        </div>
      </div>
    </>
  );
}
