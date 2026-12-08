import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import {
  BUILDS,
  type Build,
  FEATURED_BUILD,
  RYU,
} from "@/components/about/data";
import { NorthStar } from "@/components/about/interactive";
import { Chip, Section, Spark } from "@/components/about/parts";
import { cn } from "@/lib/utils";

/** A project's mark on a rounded tile, on its own fill when it is bare */
function Logo({ build, className }: { build: Build; className?: string }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-2xl",
        build.logoOn === "ink" && "bg-[var(--ab-ink)]",
        build.logoOn === "paper" && "bg-[var(--ab-paper-2)]",
        className
      )}
    >
      <Image
        alt=""
        className={cn(
          "object-contain",
          build.logoInset ? "size-[62%]" : "size-full"
        )}
        height={128}
        sizes="64px"
        src={build.logo}
        unoptimized={build.logo.endsWith(".svg")}
        width={128}
      />
    </span>
  );
}

/** The address a card opens, with the arrow that leans out on hover */
function Site({ build }: { build: Build }) {
  return (
    <span className="mt-auto inline-flex items-center gap-1 pt-2 font-bold text-foreground">
      {build.site}
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </span>
  );
}

function BuildCard({ build }: { build: Build }) {
  return (
    <a
      className="ab-tile ab-lift group flex flex-col gap-4 bg-muted p-6"
      href={build.href}
      rel="noopener"
      target="_blank"
    >
      <div className="flex items-center gap-4">
        <Logo build={build} className="size-14" />
        <div>
          <h3 className="ab-display text-[clamp(1.25rem,6.4vw,1.5rem)] text-foreground leading-none">
            {build.name}
          </h3>
          <p className="mt-1 text-muted-foreground text-sm">{build.kind}</p>
        </div>
      </div>
      <p className="text-foreground/85 leading-relaxed">{build.text}</p>
      <div className="flex flex-wrap gap-1.5">
        {build.facts.map((fact) => (
          <Chip key={fact}>{fact}</Chip>
        ))}
      </div>
      <Site build={build} />
    </a>
  );
}

/** What I've built: titan.tf across the top, the rest two by two.
    `ventures` is the venture count the home page shows */
export function Builds({ ventures }: { ventures: number }) {
  const first = FEATURED_BUILD;
  return (
    <Section
      id="builds"
      index={3}
      lede={`Since titan.tf I've built ${ventures} ventures, and shipped 17 apps in one 3-month stretch at my most intense. Some of them worked. Some didn't. All of them taught me something.`}
      title="What I've built"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <a
          className="ab-tile ab-lift group grid grid-cols-1 gap-6 bg-muted p-6 md:col-span-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center md:p-8"
          href={first.href}
          rel="noopener"
          target="_blank"
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <Logo build={first} className="size-12 shrink-0 sm:size-16" />
              <div className="min-w-0">
                <p className="ab-hand text-muted-foreground text-xl leading-none">
                  where it all began
                </p>
                <h3 className="ab-display mt-1 text-[clamp(1.4rem,7.6vw,1.875rem)] text-foreground leading-none sm:text-4xl">
                  {first.name}
                </h3>
              </div>
            </div>
            <p className="text-foreground/85 text-lg leading-relaxed">
              {first.text}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {first.facts.map((fact) => (
                <Chip key={fact}>{fact}</Chip>
              ))}
            </div>
            <Site build={first} />
          </div>
          <Image
            alt="titan.tf, a Team Fortress 2 community"
            className="aspect-[16/10] w-full rounded-2xl object-cover transition-[rotate] duration-300 group-hover:rotate-0 md:rotate-2"
            height={500}
            sizes="(min-width: 768px) 460px, 90vw"
            src={first.cover}
            width={800}
          />
        </a>
        {BUILDS.map((build) => (
          <BuildCard build={build} key={build.name} />
        ))}
      </div>
    </Section>
  );
}

/** What I'm working on now: Ryu, on the page's one dark slab */
export function Now() {
  return (
    <Section id="now" index={4} title="What I'm building now">
      <div className="ab-slab p-6 sm:p-10" data-ink="ink">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
          <div>
            <p className="ab-hand text-2xl opacity-80">my main focus</p>
            <h3 className="ab-name mt-1" data-size="slab">
              Ryu
            </h3>
            <p className="mt-5 max-w-xl font-bold text-2xl leading-tight">
              {RYU.lede}
            </p>
          </div>
          <Image
            alt="The Ryu app icon"
            className="ab-bob size-28 rounded-[28%] md:size-40"
            height={320}
            sizes="160px"
            src="/logos/ryu-ghost.png"
            width={320}
          />
        </div>
        <div className="mt-6 grid gap-x-10 gap-y-4 md:grid-cols-2">
          {RYU.text.map((paragraph) => (
            <p className="text-lg leading-relaxed opacity-85" key={paragraph}>
              {paragraph}
            </p>
          ))}
        </div>
        <ul className="mt-8 grid gap-3 md:grid-cols-3">
          {RYU.facts.map((fact) => (
            <li className="rounded-2xl bg-background/10 p-4" key={fact.name}>
              <p className="flex items-center gap-2 font-bold text-lg">
                <Spark className="size-4" fill="var(--ab-lime)" />
                {fact.name}
              </p>
              <p className="mt-1 text-sm leading-snug opacity-75">
                {fact.note}
              </p>
            </li>
          ))}
        </ul>
        <a
          className="ab-cta mt-8"
          data-on="slab"
          href={RYU.href}
          rel="noopener"
          target="_blank"
        >
          See Ryu
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </a>
      </div>
    </Section>
  );
}

export function North() {
  return (
    <Section
      id="north"
      index={5}
      lede="What I'm building toward, and why. Pick one."
      title="Where I'm headed"
    >
      <NorthStar />
    </Section>
  );
}
