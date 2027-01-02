import { AppDeck } from "@/components/AppDeck";
import { HomeWriting } from "@/components/blog/home-writing";
import { AchievementsSection } from "@/components/experience/AchievementsSection";
import {
  PastSection,
  PresentSection,
} from "@/components/experience/experience-list";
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
import { GALLERY_PHOTOS } from "@/lib/gallery-photos";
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
        designer. He is CEO of A Major, the company behind Ryu, AI agents you
        message from your chat apps, launched in October 2026. He also founded
        supply.tf (streetwear), runs Update Night, the social network for
        builders, and previously built titan.tf which reached 470,000 unique
        players and 10,000 monthly active users. Awards: Google APAC Solution
        Challenge 2025 Top 1 Singapore, two-time Dell Cloud Native Award winner
        (1st place), Dell Innovatefest 2025 finalist (featured in Business
        Times), GovTech × OpenAI Hackathon 2024 top 10%. BSc (Hons) Computing
        Science, University of Glasgow / Singapore Institute of Technology.
      </p>
      <div className="relative">
        <div className="relative z-10">
          {/* Temporarily hidden. Restore import when bringing this banner back. */}
          {/* On a wide screen the bio is a hero as tall as the screen, and
              the ventures and books lie scattered all around it. Below
              that they are a pile under the photos (see
              venture-scatter.css). On a wide screen the photos lie in
              among them too, in place of the fan. */}
          <div className="vs-stage">
            <div className="vs-bio">
              <ProfileBio />
            </div>
            <SponsorsSection className="mt-12" />
            <FadeIn className="photo-zone" delay={0.2}>
              <div className="mt-16">
                <PhotoGallery />
              </div>
            </FadeIn>
            {/* The passport and the guestbook lie shut in among the
                ventures, loose like them. A book opens in a window.
                /passport and /guestbook send people here, and land with
                the book open. */}
            <AppDeck
              books={[
                {
                  key: "passport",
                  node: (
                    <LazyMount className="home-slot-book" id="passport">
                      <HomePassport />
                    </LazyMount>
                  ),
                },
                {
                  key: "guestbook",
                  node: (
                    <LazyMount className="home-slot-book" id="guestbook">
                      <GuestbookBook id="guestbook" />
                    </LazyMount>
                  ),
                },
              ]}
              photos={GALLERY_PHOTOS}
              projects={projects}
            />
          </div>
          {/* On a very wide screen the At a glance tiles lie down both
              sides of these lists (components/glance-sides.tsx). Below
              that they are a block under them. The tiles hang off this
              box, so they are not inside a FadeIn of their own. */}
          <div className="glance-sides">
            {/* From 1280px to a very wide screen the lists sit in two
                columns as wide as At a glance, so they reach out to the
                same edges. Narrower, and with the tiles down both sides,
                they are one column. */}
            <div className="home-lists mt-16 mb-8">
              <div className="home-lists-col">
                {recentPosts.length > 0 && (
                  <FadeIn delay={0.3}>
                    <HomeWriting posts={recentPosts} total={allPosts.length} />
                  </FadeIn>
                )}
                <FadeIn delay={0.4}>
                  <PresentSection />
                </FadeIn>
                <FadeIn delay={0.4}>
                  <AchievementsSection />
                </FadeIn>
              </div>
              <div className="home-lists-col">
                <FadeIn delay={0.4}>
                  <PastSection />
                </FadeIn>
              </div>
            </div>
            <div className="glance-block home-wide mt-16 lg:mt-24">
              <FadeIn delay={0.3}>
                <h3 className="glance-head mb-4 font-semibold">at a glance</h3>
              </FadeIn>
              <StatsBento ventures={ventureCount(projects)} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
