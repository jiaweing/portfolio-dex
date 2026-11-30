"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { NavHoverLabel } from "@/components/nav-hover-label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { YouTubeEmbed } from "@/components/youtube-live/embed";
import { LivePingDot, YouTubeIcon } from "@/components/youtube-live/icons";
import { useLiveStatus } from "@/lib/use-youtube-live";
import { cn } from "@/lib/utils";
import { CHANNEL_URL } from "@/lib/youtube-live";

export function YouTubeLiveBadge({ isHovered }: { isHovered: boolean }) {
  const status = useLiveStatus();

  const iconWithDot = (
    <span className="relative shrink-0">
      <YouTubeIcon className="size-5" />
      {status.isLive ? (
        <LivePingDot
          position="absolute -right-0.5 -bottom-0.5"
          size="h-2.5 w-2.5"
          tone="red"
        />
      ) : (
        <span className="absolute -right-0.5 -bottom-0.5 h-2 w-2 rounded-full bg-muted-foreground/30" />
      )}
    </span>
  );

  const label = (
    <NavHoverLabel show={isHovered}>
      {status.isLive ? "Live Now" : "YouTube"}
    </NavHoverLabel>
  );

  const baseClass = cn(
    "flex items-center gap-3 rounded-full px-3 py-2 transition-all duration-300",
    status.isLive
      ? "text-red-500 hover:text-red-400"
      : "text-muted-foreground hover:text-foreground"
  );

  if (!status.isLive) {
    return (
      <Link
        className={baseClass}
        href={CHANNEL_URL}
        rel="noopener noreferrer"
        target="_blank"
      >
        {iconWithDot}
        {label}
      </Link>
    );
  }

  return (
    <Popover>
      <PopoverTrigger className={cn(baseClass, "cursor-pointer")}>
        {iconWithDot}
        {label}
      </PopoverTrigger>
      <PopoverContent
        className="!p-0 w-80 overflow-hidden"
        side="right"
        sideOffset={16}
      >
        <YouTubeEmbed
          query="autoplay=0"
          title={status.title ?? "Live stream"}
          videoId={status.videoId}
        />
        <div className="p-3">
          {status.title && (
            <p className="line-clamp-2 font-medium text-sm">{status.title}</p>
          )}
          <Link
            className="mt-1 flex items-center gap-1 text-muted-foreground text-xs hover:text-foreground"
            href={`https://www.youtube.com/watch?v=${status.videoId}`}
            rel="noopener noreferrer"
            target="_blank"
          >
            open in YouTube
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
