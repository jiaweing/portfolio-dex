import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { beliefs, TOPICS } from "@/components/about/data";
import { BeliefDeck } from "@/components/about/interactive";
import { Section, TEXT_LINK } from "@/components/about/parts";

/** The writing: what I keep coming back to. The post count and the
    latest posts are on the home page, so they are not repeated here */
export function Writing() {
  return (
    <Section
      id="writing"
      index={3}
      lede="I write a lot. If I've figured something out the hard way, I want to make the path shorter for the next person."
      title="The writing"
    >
      <div className="ab-tile bg-muted p-6 sm:p-8">
        <p className="ab-hand text-2xl text-muted-foreground">
          topics I keep coming back to
        </p>
        <ol className="mt-4 grid gap-x-10 gap-y-6 md:grid-cols-2">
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
      <Link className="ab-cta mt-6" href="/blog">
        Read the blog
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </Section>
  );
}

/** `ventures` is the venture count the home page shows */
export function Beliefs({ ventures }: { ventures: number }) {
  return (
    <Section
      id="beliefs"
      index={4}
      lede="Six of them, on cards. Press the top one for the next."
      title="Some things I believe"
    >
      <BeliefDeck beliefs={beliefs(ventures)} />
    </Section>
  );
}
