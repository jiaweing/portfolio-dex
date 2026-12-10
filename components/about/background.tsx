import { ArrowUpRight, Mail } from "lucide-react";
import Link from "next/link";
import { ELSEWHERE, EMAIL, LANGUAGES, STACK } from "@/components/about/data";
import { CopyEmail } from "@/components/about/interactive";
import { Chip, Section, TEXT_LINK } from "@/components/about/parts";

/** The background: the stack, the languages and the work away from code.
    Awards and schools are on the home page, so they are not repeated here */
export function Background() {
  return (
    <Section
      id="background"
      index={5}
      lede="What I build with, and what I do away from the code."
      title="The background"
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="ab-tile bg-muted p-6 sm:p-8">
          <p className="ab-hand text-2xl text-muted-foreground">
            my day-to-day stack
          </p>
          <dl className="mt-4 space-y-4">
            {STACK.map((row) => (
              <div
                className="grid grid-cols-1 gap-2 sm:grid-cols-[6rem_minmax(0,1fr)] sm:items-baseline"
                key={row.group}
              >
                <dt className="font-bold text-foreground">{row.group}</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {row.items.map((item) => (
                    <Chip key={item}>{item}</Chip>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-muted-foreground leading-relaxed">
            AI agents handle my blog publishing, expenses and social posts.
            Every repeatable task gets automated, because manual repetition is a
            bug, not a process.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <div className="ab-tile bg-muted p-6 sm:p-8">
            <p className="ab-hand text-2xl text-muted-foreground">I speak</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {LANGUAGES.map((language) => (
                <Chip className="px-4 py-1.5 text-base" key={language}>
                  {language}
                </Chip>
              ))}
            </div>
          </div>
          <div className="ab-tile p-6 sm:p-8" data-ink="amber">
            <p className="ab-hand text-2xl opacity-80">beyond code</p>
            <h3 className="mt-2 font-bold text-2xl leading-tight">
              Not everything I do lives in a terminal.
            </h3>
            <p className="mt-3 leading-relaxed">
              I&apos;ve worked on deep UX and content rewrites for the Enabling
              Guide by SG Enable: auditing how it&apos;s organised and
              rewriting it for caregivers navigating early intervention, therapy
              and inclusive support, so people can actually find and understand
              the help available to them. It&apos;s one of the most meaningful
              projects I&apos;ve been part of.
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}

/** Get in touch: the closing slab, on the year's gradient */
export function Contact() {
  return (
    <section className="mt-24 scroll-mt-24 sm:mt-28" id="contact">
      <div className="ab-slab ab-foil p-6 sm:p-12">
        <p className="ab-hand text-2xl sm:text-3xl">get in touch</p>
        <h2 className="ab-name mt-1">Say hi</h2>
        <p className="mt-5 max-w-lg font-medium text-xl leading-snug">
          I&apos;m always happy to talk about AI, startups, developer tooling,
          or anything you&apos;re building.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a className="ab-cta" data-on="ink" href={`mailto:${EMAIL}`}>
            <Mail aria-hidden="true" className="size-4" />
            {EMAIL}
          </a>
          <CopyEmail />
        </div>
        <ul className="mt-8 flex flex-wrap gap-2">
          {ELSEWHERE.map((place) => (
            <li key={place.name}>
              <a
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ab-ink)] px-4 py-2 font-semibold text-[var(--ab-paper)] text-sm transition-transform hover:-translate-y-0.5"
                href={place.href}
                rel="noopener"
                target="_blank"
              >
                {place.name}
                <span className="opacity-70">{place.handle}</span>
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-8 text-muted-foreground">
        Or leave a mark in the{" "}
        <Link className={TEXT_LINK} href="/#guestbook">
          guestbook
        </Link>
        . Writing about me? The{" "}
        <Link className={TEXT_LINK} href="/brand">
          brand kit
        </Link>{" "}
        has photos, bios and the wordmark.
      </p>
    </section>
  );
}
