import type { ReactNode } from "react";
import { TooltipContent } from "@/components/ui/tooltip";

// Tooltip body shown while offline with a replay: the offline notice, the
// replay title and any extra content after it.
export function YouTubeOfflineTooltip({
  side,
  replayTitle,
  children,
}: {
  side: "top" | "right" | "bottom";
  replayTitle: string | null;
  children?: ReactNode;
}) {
  return (
    <TooltipContent
      className="flex flex-col gap-0.5 px-2 py-1.5 text-xs"
      side={side}
    >
      <span className="font-medium">Currently Offline</span>
      {replayTitle && (
        <span className="text-muted-foreground">{replayTitle}</span>
      )}
      {children}
    </TooltipContent>
  );
}
