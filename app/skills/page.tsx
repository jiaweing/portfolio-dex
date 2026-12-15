import Image from "next/image";
import { Fragment } from "react";
import { CopyButton } from "@/components/component-docs/copy-button";
import { linkTarget } from "@/lib/links";
import { dynamicOgImage, generateMetadata } from "@/lib/metadata";
import {
  SKILLS,
  SKILLS_INSTALL,
  SKILLS_INSTALL_GLOBAL,
  SKILLS_REPO,
  skillUrl,
} from "@/lib/skills";

const DESCRIPTION =
  "Two Claude skills for design work: clean interfaces and simple logos. Install them and Claude follows the rules whenever it designs or reviews.";

export const metadata = generateMetadata({
  title: "Skills",
  description: DESCRIPTION,
  url: "/skills",
  image: dynamicOgImage({
    title: "Skills",
    subtitle: "Claude skills for clean UI and logo design",
  }),
});

const LINK = "text-foreground underline underline-offset-4";

const PER_ROW = 3;
const THIRD = { span: "col-span-2", sizes: "(max-width: 640px) 33vw, 336px" };
const HALF = { span: "col-span-3", sizes: "(max-width: 640px) 50vw, 506px" };

/** Three examples a row. A last row of one or two would leave a hole, so the
 * last two (or the last four, as two rows of two) take half the row each. */
function exampleCell(index: number, count: number) {
  const left = count % PER_ROW;
  const halves = left === 0 ? 0 : (PER_ROW - left) * 2;
  return index >= count - halves ? HALF : THIRD;
}

function Command({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-2xl bg-muted/72 py-1 pr-1 pl-4">
      {/* Wraps between words on phones, never inside a flag like -a */}
      <code className="min-w-0 flex-1 py-2 font-mono text-[13px] sm:overflow-x-auto sm:whitespace-nowrap">
        {value.split(" ").map((word) => (
          <Fragment key={word}>
            <span className="whitespace-nowrap">{word}</span>{" "}
          </Fragment>
        ))}
      </code>
      <CopyButton label={label} value={value} />
    </div>
  );
}

export default function SkillsPage() {
  return (
    <article className="space-y-10 pb-10">
      <header className="space-y-3">
        <h1 className="font-semibold text-3xl tracking-tight">Skills</h1>
        <p className="max-w-prose text-muted-foreground">{DESCRIPTION}</p>
        <p className="max-w-prose text-muted-foreground text-sm">
          Free and open source on{" "}
          <a
            className={LINK}
            href={SKILLS_REPO}
            rel="noopener noreferrer"
            target="_blank"
          >
            GitHub
          </a>{" "}
          under the MIT license.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="font-semibold text-xl tracking-tight">Install</h2>
        <Command label="Copy install command" value={SKILLS_INSTALL} />
        <p className="max-w-prose text-muted-foreground text-sm">
          It asks where to install. To skip the questions and install for every
          project, in{" "}
          <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
            ~/.claude/skills
          </code>
          , run:
        </p>
        <Command
          label="Copy global install command"
          value={SKILLS_INSTALL_GLOBAL}
        />
        <p className="max-w-prose text-muted-foreground text-sm">
          Then start a new Claude Code session. Claude loads a skill by itself
          when the work matches, or you can call one by name.
        </p>
      </section>

      {SKILLS.map((skill) => (
        <section className="space-y-4" id={skill.name} key={skill.name}>
          <div className="space-y-1">
            <h2 className="font-semibold text-xl tracking-tight">
              {skill.title}{" "}
              <span className="font-normal text-base text-muted-foreground">
                {skill.laws.length} laws
              </span>
            </h2>
            <p className="max-w-prose text-muted-foreground">{skill.summary}</p>
          </div>
          <Image
            alt={skill.banner.alt}
            className="h-auto w-full rounded-2xl"
            height={750}
            sizes="(max-width: 1024px) 100vw, 1024px"
            src={skill.banner.src}
            width={2400}
          />
          <ul className="grid grid-cols-6 gap-2 sm:gap-3">
            {skill.examples.map((example, index) => (
              <li
                className={exampleCell(index, skill.examples.length).span}
                key={example.src}
              >
                <a
                  className="group block space-y-1.5"
                  href={example.href}
                  {...linkTarget(example.href)}
                >
                  <Image
                    alt={example.alt}
                    className="h-auto w-full rounded-xl bg-muted"
                    height={600}
                    sizes={exampleCell(index, skill.examples.length).sizes}
                    src={example.src}
                    width={800}
                  />
                  <span className="block font-medium text-sm leading-tight underline-offset-4 group-hover:underline">
                    {example.name}
                  </span>
                  <span className="block text-muted-foreground text-xs leading-snug">
                    {example.note}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <ol className="list-inside list-decimal gap-x-6 rounded-2xl bg-muted/50 p-4 text-sm sm:columns-2">
            {skill.laws.map((law) => (
              <li className="break-inside-avoid py-0.5" key={law}>
                {law}
              </li>
            ))}
          </ol>
          <Command
            label={`Copy the ${skill.name} prompt`}
            value={skill.example}
          />
          <p className="text-sm">
            <a
              className={LINK}
              href={skillUrl(skill.name)}
              rel="noopener noreferrer"
              target="_blank"
            >
              Read the {skill.name} skill on GitHub
            </a>
          </p>
        </section>
      ))}
    </article>
  );
}
