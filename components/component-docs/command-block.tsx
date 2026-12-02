"use client";

import { Terminal } from "lucide-react";
import { Frame, FramePanel } from "@/components/ui/frame";
import {
  PACKAGE_MANAGERS,
  type PackageManager,
} from "@/lib/component-docs/commands";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { usePackageManager } from "./package-manager";

// A shell command with a tab per package manager and a copy button
export function CommandBlock({
  commands,
  className,
}: {
  commands: Record<PackageManager, string>;
  className?: string;
}) {
  const [pm, setPm] = usePackageManager();
  const command = commands[pm];

  return (
    <Frame className={cn("min-w-0", className)} data-slot="command-block">
      <div className="flex items-center justify-between gap-2 py-1 pr-1 pl-3">
        <div className="flex items-center gap-1" role="tablist">
          <Terminal className="mr-1 size-3.5 text-muted-foreground" />
          {PACKAGE_MANAGERS.map((name) => (
            <button
              aria-selected={pm === name}
              className={cn(
                "rounded-md px-2 py-0.5 font-mono text-xs transition-colors",
                pm === name
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
              key={name}
              onClick={() => setPm(name)}
              role="tab"
              type="button"
            >
              {name}
            </button>
          ))}
        </div>
        <CopyButton label="Copy command" value={command} />
      </div>
      <FramePanel className="overflow-x-auto border-0 bg-transparent px-4 pt-1 pb-3 shadow-none before:hidden">
        <code className="whitespace-nowrap font-mono text-[13px]">
          {command}
        </code>
      </FramePanel>
    </Frame>
  );
}
