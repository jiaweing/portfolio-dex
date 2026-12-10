import { AppDeck } from "@/components/AppDeck";
import { HomeWriting } from "@/components/blog/home-writing";
import { ExperienceSection } from "@/components/ExperienceSection";
import { GuestbookBook } from "@/components/guestbook/guestbook-book";
import { ProfileBio } from "@/components/ProfileBio";
import { HomePassport } from "@/components/passport/home-passport";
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
          {/* The passport and the guestbook, as two wide tiles in the same
              fill as At a glance, words beside the book on a wide screen.
              /passport and /guestbook send people here. They are close to
              half of everything on this page and sit far down it, so each
              is put in when the reader gets near. */}
          <div className="home-wide mt-16 space-y-3 lg:mt-24">
            <LazyMount
              className="h-[700px] sm:h-[640px] lg:h-[730px] min-[1360px]:h-[650px]"
              id="passport"
            >
              <HomePassport />
            </LazyMount>
            <LazyMount
              className="h-[720px] sm:h-[640px] lg:h-[730px] min-[1360px]:h-[640px]"
              id="guestbook"
            >
              <GuestbookBook id="guestbook" />
            </LazyMount>
          </div>
          {recentPosts.length > 0 && (
            <FadeIn delay={0.3}>
              <div className="mt-16">
                <HomeWriting posts={recentPosts} total={allPosts.length} />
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
