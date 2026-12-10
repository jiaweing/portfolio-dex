import { Background, Contact } from "@/components/about/background";
import { SECTIONS } from "@/components/about/data";
import { AboutHero } from "@/components/about/hero";
import { North, Story } from "@/components/about/sections";
import { Beliefs, Writing } from "@/components/about/writing";
import "./about.css";
import "./about-slabs.css";
import "./about-classic.css";

/** The About page: the story, the reasons and the person, and none of
    what the home page already lists (the numbers, the ventures, the
    latest posts, the awards and the schools). `ventures` is the venture
    count the home page shows. */
export function About({ ventures }: { ventures: number }) {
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

      <Story />
      <North />
      <Writing />
      <Beliefs ventures={ventures} />
      <Background />
      <Contact />
    </div>
  );
}
