"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { LazyMount } from "@/registry/jiaweing/lazy-mount/lazy-mount";

// Photos of two landing pages, as the home page prints them. They are only
// fetched once the part is put in.
const PRINTS = [
  { name: "titan.tf", year: "2015", src: "/content/projects/titan/site.webp" },
  { name: "Ryu", year: "2026", src: "/content/projects/ryu/site.webp" },
];

export default function LazyMountDemo() {
  const box = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  // A new key puts the empty box back, to try it again
  const [round, setRound] = useState(0);

  const again = () => {
    box.current?.scrollTo({ top: 0 });
    setMounted(false);
    setRound((n) => n + 1);
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p
          aria-live="polite"
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-3 py-1 font-medium text-sm transition-colors",
            mounted
              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              : "bg-background text-muted-foreground"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-2 rounded-full",
              mounted ? "bg-emerald-500" : "bg-muted-foreground/50"
            )}
          />
          {mounted ? "Ventures are on the page" : "Ventures are held back"}
        </p>
        <button
          className="rounded-full px-3 py-1 text-muted-foreground text-sm transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-0"
          disabled={!mounted}
          onClick={again}
          type="button"
        >
          Try again
        </button>
      </div>

      <div
        className="h-64 overflow-y-auto overscroll-contain rounded-2xl bg-background shadow-sm"
        ref={box}
      >
        <div className="flex min-h-72 flex-col justify-between gap-6 p-5">
          <div>
            <p className="font-semibold text-lg">Shipping since I was 15</p>
            <p className="mt-1 text-muted-foreground text-sm leading-relaxed">
              From titan.tf to Ryu. Further down this box is a heavy part: two
              photos that the browser has not built or fetched yet. An empty box
              of the same height keeps their place.
            </p>
          </div>
          <p className="text-muted-foreground text-sm">Scroll down to it</p>
        </div>

        <LazyMount
          className="h-44"
          key={round}
          onMount={() => setMounted(true)}
          root={box}
          rootMargin="0px"
        >
          <ul className="grid h-44 grid-cols-2 gap-3 px-5 pb-5">
            {PRINTS.map((print) => (
              <li
                className="flex flex-col gap-2 rounded-xl bg-muted/60 p-2"
                key={print.name}
              >
                {/* biome-ignore lint/performance/noImgElement: plain image for the demo */}
                <img
                  alt={`${print.name} landing page`}
                  className="min-h-0 w-full flex-1 rounded-lg object-cover object-top"
                  height={500}
                  src={print.src}
                  width={800}
                />
                <p className="flex items-baseline justify-between gap-2 px-1 text-sm">
                  <span className="truncate font-medium">{print.name}</span>
                  <span className="text-muted-foreground text-xs tabular-nums">
                    {print.year}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </LazyMount>
      </div>
    </div>
  );
}
