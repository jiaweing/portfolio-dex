import { ArrowUpRight } from "lucide-react";
import { CHAPTERS, type Stat } from "@/components/about/data";
import { CountUp } from "@/components/about/interactive";
import { Section, TEXT_LINK } from "@/components/about/parts";
import { cn } from "@/lib/utils";

/** The short version: six numbers on tiles */
export function Numbers({ stats }: { stats: Stat[] }) {
  return (
    <Section
      id="numbers"
      index={1}
      lede="The short version, for anyone in a hurry."
      title="In numbers"
    >
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            className={cn(
              "ab-tile ab-lift flex min-h-52 flex-col justify-between gap-6 p-6",
              stat.wide && "lg:col-span-2"
            )}
            data-ink={stat.ink}
            key={stat.label}
          >
            <dt className="order-2">
              <span className="block font-bold text-xl leading-tight">
                {stat.label}
              </span>
              <span className="mt-1 block max-w-sm text-sm leading-snug opacity-75">
                {stat.note}
              </span>
            </dt>
            <dd className="ab-count order-1">
              <span className="ab-number block">
                <CountUp
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  value={stat.value}
                />
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

/** How it started: one line from 13 years old to now */
export function Story() {
  return (
    <Section
      id="story"
      index={2}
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
                  rel="noopener"
                  target="_blank"
                >
                  {chapter.link.label}
                  <ArrowUpRight aria-hidden="true" className="size-4" />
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
