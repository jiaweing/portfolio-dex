"use client";

import { useState } from "react";
import { linkTarget } from "@/lib/links";
import { cn } from "@/lib/utils";
import {
  type ExperienceItem,
  ExperienceList,
} from "@/registry/jiaweing/experience-list/experience-list";

// The "present" list from this site's home page
const PRESENT: ExperienceItem[] = [
  {
    name: "amajor.ai",
    role: "CEO",
    description: "the company behind ryu, bringing agents to everyone",
    href: "https://amajor.ai",
    logo: "/logos/amajor.svg",
    invertLogo: "dark",
  },
  {
    name: "ryu",
    role: "Co-Founder",
    description: "ai agents you message from your chat apps",
    href: "https://ryuhq.com",
    logo: "/logos/ryu-ghost.png",
  },
  {
    name: "supply.tf",
    role: "Founder",
    description: "clothing brand, streetwear",
    href: "https://supply.tf",
    logo: "/logos/supply.png",
  },
  {
    name: "updatenight.com",
    role: "Podcast Host & Writer",
    description: "handpicked tools & underrated news",
    href: "https://updatenight.com",
    logo: "/logos/updatenight.png",
  },
];

const MODES = [
  { value: "plain", label: "All on show" },
  { value: "folding", label: "Opens for detail" },
] as const;

type Mode = (typeof MODES)[number]["value"];

export default function ExperienceListDemo() {
  // Opens on the list as this site shows it; folding is the other way to use it
  const [mode, setMode] = useState<Mode>("plain");

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex justify-center gap-1.5">
        {MODES.map((item) => (
          <button
            aria-pressed={mode === item.value}
            className={cn(
              "rounded-full px-3 py-1.5 font-medium text-xs transition-colors",
              mode === item.value
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
            key={item.value}
            onClick={() => setMode(item.value)}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-background p-5 sm:p-6">
        <ExperienceList
          collapsible={mode === "folding"}
          defaultOpen={["amajor.ai"]}
          items={PRESENT}
          // A new key per mode, so the folding list starts from its defaults
          key={mode}
          renderLink={({ href, className, children }) => (
            <a className={className} href={href} {...linkTarget(href)}>
              {children}
            </a>
          )}
          title="present"
        />
      </div>
    </div>
  );
}
