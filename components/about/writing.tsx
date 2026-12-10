import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { beliefs, TOPICS } from "@/components/about/data";
import { BeliefDeck, CountUp } from "@/components/about/interactive";
import { Section, TEXT_LINK } from "@/components/about/parts";
import { postDay } from "@/lib/content-values";

export interface PostLine {
  slug: string;
  title: string;
  date: string;
}

const day = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** The writing: the live count, what I keep coming back to, and the latest */
export function Writing({
  posts,
  thisYear,
  year,
  latest,
}: {
  /** Blog posts in all, rounded down to the ten */
  posts: number;
  /** How many of them are from `year` */
  thisYear: number;
  year: number;
  latest: PostLine[];
}) {
  return (
    <Section
      id="writing"
      index={6}
      lede="I write a lot. If I've figured something out the hard way, I want to make the path shorter for the next person."
      title="The writing"
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div
          className="ab-tile flex flex-col justify-between gap-8 p-6 sm:p-8"
          data-ink="lime"
        >
          <div>
            <p className="ab-count">
              <span className="ab-number block">
                <CountUp suffix="+" value={posts} />
              </span>
            </p>
            <p className="mt-2 font-bold text-2xl leading-tight">
              blog posts published
            </p>
            <p className="mt-3 max-w-xs leading-snug opacity-80">
              {thisYear}+ of them in {year}. At one point I published 15 posts
              in 3 days.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="ab-cta" data-on="ink" href="/blog">
              Read the blog
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>

        <div className="ab-tile bg-muted p-6 sm:p-8">
          <p className="ab-hand text-2xl text-muted-foreground">
            topics I keep coming back to
          </p>
          <ol className="mt-4 space-y-5">
            {TOPICS.map((topic, index) => (
              <li className="flex gap-4" key={topic.name}>
                <span className="ab-display w-8 shrink-0 text-2xl text-[var(--ab-pink)] leading-tight">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-bold text-foreground text-xl leading-tight">
                    {topic.name}
                  </h3>
                  <p className="mt-1 text-muted-foreground leading-relaxed">
                    {topic.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {latest.length > 0 && (
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {latest.map((post) => (
            <Link
              className="ab-tile ab-lift group flex flex-col gap-3 bg-muted p-6"
              href={`/blog/${post.slug}`}
              key={post.slug}
            >
              <span className="ab-hand text-muted-foreground text-xl leading-none">
                {day.format(postDay(post.date))}
              </span>
              <span className="font-bold text-foreground text-lg leading-snug">
                {post.title}
              </span>
              <span className="mt-auto inline-flex items-center gap-1 font-semibold text-foreground text-sm">
                Read it
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover:translate-x-1"
                />
              </span>
            </Link>
          ))}
        </div>
      )}

      <p className="mt-8 max-w-2xl text-lg text-muted-foreground leading-relaxed">
        I also write &quot;WTF Is&quot; explainers, BTO guides, credit card
        strategies and guides to student developer tools, because complex things
        deserve to be made understandable. And I make videos on{" "}
        <a
          className={TEXT_LINK}
          href="https://youtube.com/@jiaweihq"
          rel="noopener"
          target="_blank"
        >
          YouTube
          <ArrowUpRight aria-hidden="true" className="inline size-4" />
        </a>{" "}
        about building a tech startup in Singapore.
      </p>
    </Section>
  );
}

/** `ventures` is the venture count the home page shows */
export function Beliefs({ ventures }: { ventures: number }) {
  return (
    <Section
      id="beliefs"
      index={7}
      lede="Six of them, on cards. Press the top one for the next."
      title="Some things I believe"
    >
      <BeliefDeck beliefs={beliefs(ventures)} />
    </Section>
  );
}
