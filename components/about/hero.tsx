import { ArrowRight, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { EMAIL, ROLES } from "@/components/about/data";
import { Spark, Star } from "@/components/about/parts";

const PORTRAITS = "/brand/kit/portrait";

/** One pass of the band: every role with a star after it */
function Roles({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0">
      {ROLES.map((role) => (
        <li
          className="ab-display flex items-center gap-5 py-3 pr-5 text-lg sm:text-xl"
          key={role}
        >
          {role}
          <Spark className="size-4" fill="var(--ab-lime)" />
        </li>
      ))}
    </ul>
  );
}

export function AboutHero() {
  return (
    <header>
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:gap-6">
        <div>
          <p className="ab-hand text-3xl text-foreground sm:text-4xl">
            hi, I&apos;m
          </p>
          <h1 className="ab-name mt-1 text-foreground">
            Jia
            <br />
            Wei
          </h1>
          <ul
            aria-label="What I do"
            className="mt-5 flex flex-wrap gap-x-3 gap-y-3"
          >
            <li className="ab-sticker -rotate-3" data-ink="lime">
              founder
            </li>
            <li className="ab-sticker rotate-2" data-ink="pink">
              designer
            </li>
            <li className="ab-sticker -rotate-1" data-ink="cyan">
              engineer
            </li>
          </ul>
          <p className="mt-7 max-w-xl text-foreground text-lg leading-relaxed">
            A software engineer and founder based in Singapore. I build things
            for the web and desktop, and I write about technology, AI, startups
            and the things I&apos;m trying to figure out along the way.
          </p>
          <p className="mt-4 flex items-start gap-3 font-semibold text-foreground">
            <span
              aria-hidden="true"
              className="mt-[0.45rem] ml-1 size-2.5 shrink-0 rounded-full bg-[var(--ab-green)] ring-4 ring-[var(--ab-green)]/30"
            />
            Currently CEO at A Major, building Ryu and Update Night.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a className="ab-cta" href={`mailto:${EMAIL}`}>
              <Mail aria-hidden="true" className="size-4" />
              Say hi
            </a>
            <Link className="ab-ghost" href="/blog">
              Read my writing
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link className="ab-ghost" href="/projects">
              See my projects
            </Link>
          </div>
        </div>

        <div className="ab-art">
          <div className="ab-print" data-print="back">
            <Image
              alt=""
              className="block aspect-square w-full rounded-[0.2rem] object-cover"
              height={320}
              sizes="180px"
              src={`${PORTRAITS}/jia-wei-ng-garden.jpg`}
              width={320}
            />
          </div>
          <div className="ab-print" data-print="front">
            <span aria-hidden="true" className="ab-tape" />
            <Image
              alt="Jia Wei Ng, smiling under a blue sky"
              className="block aspect-square w-full rounded-[0.2rem] object-cover"
              height={640}
              priority
              sizes="(min-width: 768px) 290px, 70vw"
              src={`${PORTRAITS}/jia-wei-ng-sky.jpg`}
              width={640}
            />
            <span className="ab-print-note">that&apos;s me</span>
          </div>
          <Star
            className="top-0 left-[8%] w-[13%]"
            fill="var(--ab-pink)"
            style={{ animationDelay: "-1s" }}
          />
          <Star
            className="right-0 bottom-[8%] w-[10%]"
            fill="var(--ab-cyan)"
            style={{ animationDelay: "-2.6s" }}
          />
          <Star
            className="bottom-[36%] left-[40%] w-[7%]"
            fill="var(--ab-amber)"
            style={{ animationDelay: "-3.8s" }}
          />
        </div>
      </div>

      <figure className="mt-14 grid grid-cols-1 gap-4 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-8">
        <blockquote className="ab-display text-4xl text-foreground leading-[0.95] sm:text-6xl">
          The Internet
          <br />
          is my <span className="text-[var(--ab-pink)]">canvas.</span>
        </blockquote>
        <figcaption className="max-w-md pb-1 font-medium text-lg text-muted-foreground leading-snug">
          A doctor can operate on one patient at a time, while a line of code
          affects millions of users.
        </figcaption>
      </figure>

      <div className="ab-band -mx-1 mt-12">
        <div className="ab-band-run">
          <Roles />
          <Roles hidden />
        </div>
      </div>
    </header>
  );
}
