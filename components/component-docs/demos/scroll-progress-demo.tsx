"use client";

import { useRef } from "react";

import { ScrollProgress } from "@/registry/jiaweing/scroll-progress/scroll-progress";

const INTRO = [
  "Every year products get bigger. More tabs, more settings, more onboarding flows. Teams ship feature after feature hoping something sticks.",
  "Simplicity is a feature, and one of the hardest to build.",
];

const SECTIONS = [
  {
    title: "The rise of one-feature products",
    text: [
      "More and more products launch with one core feature and nothing else. Dropbox started as a folder that syncs. Calendly lets you book a meeting. Craigslist is a list.",
      "People understood them in seconds, described them to friends in one sentence, and got value almost straight away.",
    ],
  },
  {
    title: "It's harder to subtract than to add",
    text: [
      "Adding features feels productive. Every new button, toggle or dashboard looks like progress. Each one also brings hidden costs, including more support tickets, edge cases, testing, documentation and mental load for the user.",
      "The discipline is in subtraction. Deciding what not to build is harder than deciding what to build.",
    ],
  },
  {
    title: "Simplicity builds trust",
    text: [
      "In complex environments trust is fragile. Users want to know a tool will behave predictably. Simple products give them that, because there's less to go wrong and less to misunderstand.",
    ],
  },
  {
    title: "Simplicity scales",
    text: [
      "There's a practical case too. Simple products are easier to maintain, document, localise and support. They throw up fewer edge cases and need less onboarding.",
    ],
  },
];

export default function ScrollProgressDemo() {
  const box = useRef<HTMLDivElement | null>(null);

  return (
    <div className="relative h-80 w-full max-w-md overflow-hidden rounded-2xl bg-background shadow-sm">
      {/* The site pins this to the top of the page. Here it follows the box. */}
      <ScrollProgress
        className="absolute inset-x-0 top-0 z-10 h-1 bg-[#0090FF]"
        container={box}
      />
      <div className="h-full overflow-y-auto px-6 py-7" ref={box}>
        <p className="text-muted-foreground text-xs">Thoughts, 15 May 2026</p>
        <h3 className="mt-1 font-semibold text-xl tracking-tight">
          Simple is a feature
        </h3>
        {INTRO.map((line) => (
          <p
            className="mt-3 text-muted-foreground text-sm leading-6"
            key={line}
          >
            {line}
          </p>
        ))}
        {SECTIONS.map((section) => (
          <section className="mt-6" key={section.title}>
            <h4 className="font-medium text-sm">{section.title}</h4>
            {section.text.map((line) => (
              <p
                className="mt-2 text-muted-foreground text-sm leading-6"
                key={line}
              >
                {line}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
