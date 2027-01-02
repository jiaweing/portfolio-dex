"use client";

import { Terminal } from "lucide-react";
import { Frame, FramePanel } from "@/components/ui/frame";
import { SlideFrame, SlidePane, TabMark } from "@/components/ui/tab-slide";
import { useTabSlide } from "@/hooks/use-tab-slide";
import {
  PACKAGE_MANAGERS,
  type PackageManager,
} from "@/lib/component-docs/commands";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { usePackageManager } from "./package-manager";

// The fill under the chosen package manager
const PICKED = "bg-background shadow-xs dark:bg-foreground/20";

// A shell command with a tab per package manager and a copy button
export function CommandBlock({
  commands,
  className,
}: {
  commands: Record<PackageManager, string>;
  className?: string;
}) {
  const [pm, setPm] = usePackageManager();
  const slide = useTabSlide({ onTab: setPm, tab: pm });

  return (
    <Frame className={cn("min-w-0", className)} data-slot="command-block">
      <div className="flex items-center justify-between gap-2 py-1 pr-1 pl-3">
        <div className="relative flex items-center gap-1" role="tablist">
          <TabMark className={cn("rounded-md", PICKED)} slide={slide} />
          <Terminal className="mr-1 size-3.5 text-muted-foreground" />
          {PACKAGE_MANAGERS.map((name) => (
            <button
              aria-selected={pm === name}
              className={cn(
                "relative rounded-md in-data-sliding:bg-transparent! px-2 py-0.5 text-xs in-data-sliding:shadow-none! transition-colors max-md:transition-none",
                pm === name
                  ? cn(PICKED, "text-foreground")
                  : "text-muted-foreground hover:text-foreground"
              )}
              data-tab={name}
              key={name}
              onClick={() => slide.to(name)}
              role="tab"
              type="button"
            >
              {name}
            </button>
          ))}
        </div>
        <CopyButton label="Copy command" value={commands[pm]} />
      </div>
      <SlideFrame className="max-md:-mx-1 max-md:px-1" slide={slide}>
        {PACKAGE_MANAGERS.filter(slide.shows).map((name) => (
          <SlidePane key={name} slide={slide} tab={name}>
            <FramePanel className="overflow-x-auto border-0 bg-transparent px-4 pt-1 pb-3 shadow-none before:hidden">
              <code className="whitespace-nowrap font-mono text-[13px]">
                {commands[name]}
              </code>
            </FramePanel>
          </SlidePane>
        ))}
      </SlideFrame>
    </Frame>
  );
}
