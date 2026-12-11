"use client";

import { useRef } from "react";

import { TableOfContents } from "@/registry/jiaweing/table-of-contents/table-of-contents";

const SECTIONS = [
  {
    id: "toc-demo-what",
    title: "What is an agent harness?",
    text: "A harness is everything wrapped around a language model that makes it work as an agent. The loop that decides when to call the model again. The tools it can use. The logic for what goes into the context window and when.",
  },
  {
    id: "toc-demo-evidence",
    title: "The Terminal Bench evidence",
    text: "Terminal Bench is a benchmark suite from Stanford and Laude that tests AI agents in real terminal environments. Tasks range from compiling code to training models and setting up servers.",
  },
  {
    id: "toc-demo-why",
    title: "Why harnesses matter more than models",
    text: "Once a model can reliably follow multi-step instructions, use tools correctly and recover from single-step errors, the harness becomes the bottleneck. A few reasons.",
  },
  {
    id: "toc-demo-context",
    sub: true,
    title: "Context is scarce",
    text: "Context windows are finite. How the harness manages the window decides whether the agent remembers the right things at the right time. A naive harness stuffs everything in and hits the limit fast.",
  },
  {
    id: "toc-demo-errors",
    sub: true,
    title: "Error recovery compounds",
    text: "What happens after a mistake decides a lot. Does the harness notice the failure? Does it give the model useful diagnostics? Can it retry with different context, or does the error cascade into every step after it?",
  },
  {
    id: "toc-demo-tools",
    sub: true,
    title: "Tool design shapes behaviour",
    text: "How you describe a tool, which parameters you expose, how errors come back in the response. All of it affects whether the model uses the tool correctly.",
  },
  {
    id: "toc-demo-discipline",
    title: "Harness engineering is its own discipline",
    text: "Harness engineering is becoming a separate job. Prompt engineering is part of it. Context engineering is part of it too. Harness engineering covers the whole runtime system that makes an agent effective.",
  },
  {
    id: "toc-demo-next",
    title: "What to do with this",
    text: "If you build with agents, stop arguing about which model to use and spend the time on the system around it. Treat the context window as scarce, not as an infinite buffer.",
  },
];

export default function TableOfContentsDemo() {
  const article = useRef<HTMLDivElement | null>(null);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-5 sm:flex-row sm:items-start sm:gap-8">
      <div
        className="h-72 min-w-0 flex-1 overflow-y-auto rounded-2xl bg-background px-6 py-5 shadow-sm sm:h-80"
        ref={article}
      >
        <p className="text-muted-foreground text-xs">AI, 10 April 2026</p>
        <p className="mt-1 font-semibold text-xl tracking-tight">
          Agent harnesses
        </p>
        {SECTIONS.map((section) => (
          <section className={section.sub ? "mt-4" : "mt-6"} key={section.id}>
            {section.sub ? (
              <h4 className="font-medium text-sm" id={section.id}>
                {section.title}
              </h4>
            ) : (
              <h3 className="font-semibold text-base" id={section.id}>
                {section.title}
              </h3>
            )}
            <p className="mt-2 text-muted-foreground text-sm leading-6">
              {section.text}
            </p>
          </section>
        ))}
      </div>
      {/* No headings are passed in: the list reads them from the scroll box */}
      <TableOfContents
        className="order-first sm:order-none sm:w-56 sm:shrink-0"
        container={article}
        offset={24}
        selector="h3[id], h4[id]"
        updateHash={false}
      />
    </div>
  );
}
