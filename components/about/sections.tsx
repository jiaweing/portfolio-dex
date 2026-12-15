import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CHAPTERS } from "@/components/about/data";
import { NorthStar } from "@/components/about/interactive";
import { Section, TEXT_LINK } from "@/components/about/parts";
import { isThirdParty, linkTarget } from "@/lib/links";
import { cn } from "@/lib/utils";

/** How it started: one line from 13 years old to now */
export function Story() {
  return (
    <Section
      id="story"
      index={1}
      lede="I got hooked on building things early, and I never really stopped."
      title="How it started"
    >
      <ol className="ab-line space-y-12">
        {CHAPTERS.map((chapter) => (
          <li
            className="relative grid gap-x-16 gap-y-2 pl-10 md:grid-cols-[9.5rem_minmax(0,1fr)] md:pl-0"
            key={chapter.mark}
          >
            <span aria-hidden="true" className="ab-dot" />
            <p className="md:text-right">
              <span
                className="ab-mark block text-foreground"
                data-long={chapter.mark.length > 2}
              >
                {chapter.mark}
              </span>
              {chapter.unit && (
                <span className="ab-hand block text-muted-foreground text-xl leading-none">
                  {chapter.unit}
                </span>
              )}
            </p>
            <div className="max-w-xl md:pt-1">
              <h3 className="font-bold text-2xl text-foreground leading-tight">
                {chapter.title}
              </h3>
              <p className="mt-2 text-lg text-muted-foreground leading-relaxed">
                {chapter.text}
              </p>
              {chapter.link && (
                <a
                  className={cn(
                    TEXT_LINK,
                    "mt-3 inline-flex items-center gap-1"
                  )}
                  href={chapter.link.href}
                  {...linkTarget(chapter.link.href)}
                >
                  {chapter.link.label}
                  {isThirdParty(chapter.link.href) ? (
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  ) : (
                    <ArrowRight aria-hidden="true" className="size-4" />
                  )}
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-14 flex justify-center px-3">
        <span className="ab-sticker -rotate-2" data-big="" data-ink="lime">
          Build things, ship them, see what happens.
        </span>
      </p>
    </Section>
  );
}

/** Where I'm headed: mission, vision and purpose, one at a time */
export function North() {
  return (
    <Section
      id="north"
      index={2}
      lede="What I'm building toward, and why. Pick one."
      title="Where I'm headed"
    >
      <NorthStar />
    </Section>
  );
}
