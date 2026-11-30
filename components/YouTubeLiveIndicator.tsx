"use client";

import { ExternalLink, RadioOff } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { YouTubeEmbed } from "@/components/youtube-live/embed";
import { LivePingDot, YouTubeIcon } from "@/components/youtube-live/icons";
import { YouTubeOfflineTooltip } from "@/components/youtube-live/offline-tooltip";
import { useLiveStatus } from "@/lib/use-youtube-live";
import { cn } from "@/lib/utils";
import { CHANNEL_URL } from "@/lib/youtube-live";

const SCHEDULE_URL = "https://amajor.link/live";

const popoverContentClass = "w-[480px] overflow-hidden !p-0";
const popoverProps = {
  align: "end" as const,
  side: "bottom" as const,
  sideOffset: 8,
};
const btnClass =
  "relative inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-accent hover:text-foreground";

function EmbedPopoverContent({
  videoId,
  title,
  autoplay,
}: {
  videoId: string | null;
  title: string | null;
  autoplay: boolean;
}) {
  return (
    <PopoverContent className={popoverContentClass} {...popoverProps}>
      <YouTubeEmbed
        query="autoplay=1&mute=0"
        show={autoplay}
        title={title ?? "YouTube video"}
        videoId={videoId}
      />
    </PopoverContent>
  );
}

export function YouTubeLiveIndicator() {
  const status = useLiveStatus();
  const [replayOpen, setReplayOpen] = useState(false);
  const [liveOpen, setLiveOpen] = useState(false);

  // Offline with replay
  if (!status.isLive && status.latestReplay) {
    return (
      <TooltipProvider delay={200}>
        <Tooltip>
          <Popover onOpenChange={setReplayOpen} open={replayOpen}>
            <TooltipTrigger asChild>
              <PopoverTrigger
                aria-label="Latest YouTube video"
                className={cn(btnClass, "cursor-pointer text-muted-foreground")}
              >
                <RadioOff className="h-4 w-4" />
              </PopoverTrigger>
            </TooltipTrigger>
            <YouTubeOfflineTooltip
              replayTitle={status.latestReplay.title}
              side="bottom"
            >
              <Link
                className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
                href={SCHEDULE_URL}
                rel="noopener noreferrer"
                target="_blank"
              >
                view stream schedule
                <ExternalLink className="h-3 w-3" />
              </Link>
            </YouTubeOfflineTooltip>
            <EmbedPopoverContent
              autoplay={replayOpen}
              title={status.latestReplay.title}
              videoId={status.latestReplay.videoId}
            />
          </Popover>
        </Tooltip>
      </TooltipProvider>
    );
  }

  // Offline without replay
  if (!status.isLive) {
    return (
      <TooltipProvider delay={200}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Link
              aria-label="YouTube channel (offline)"
              className={cn(btnClass, "text-muted-foreground")}
              href={CHANNEL_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              <RadioOff className="h-4 w-4" />
            </Link>
          </TooltipTrigger>
          <TooltipContent className="px-2 py-1 text-xs" side="bottom">
            currently offline · YouTube
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  // Live
  return (
    <TooltipProvider delay={200}>
      <Tooltip>
        <Popover onOpenChange={setLiveOpen} open={liveOpen}>
          <TooltipTrigger asChild>
            <PopoverTrigger
              aria-label="Watching live on YouTube"
              className={cn(btnClass, "cursor-pointer text-red-500")}
            >
              <YouTubeIcon className="h-4 w-4" />
              <LivePingDot
                position="absolute top-1 right-1"
                size="h-2 w-2"
                tone="red"
              />
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent className="px-2 py-1 text-xs" side="bottom">
            Live now · YouTube
          </TooltipContent>
          <EmbedPopoverContent
            autoplay={liveOpen}
            title={status.title}
            videoId={status.videoId}
          />
        </Popover>
      </Tooltip>
    </TooltipProvider>
  );
}
