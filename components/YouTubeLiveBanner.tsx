"use client";

import { useSearchParams } from "next/navigation";
import { YouTubeEmbed } from "@/components/youtube-live/embed";
import { LivePingDot } from "@/components/youtube-live/icons";
import { useLiveDuration, useLiveStatus } from "@/lib/use-youtube-live";
import {
  MUTED_AUTOPLAY_QUERY,
  SIMULATE_VIDEO_ID,
  simulatedStartedAt,
} from "@/lib/youtube-live";

const SIMULATE_STARTED_AT = simulatedStartedAt();

export function YouTubeLiveBanner() {
  const searchParams = useSearchParams();
  const simulateLive = searchParams.get("live") === "1";
  const status = useLiveStatus(simulateLive);

  const effective = simulateLive
    ? {
        isLive: true,
        videoId: SIMULATE_VIDEO_ID,
        startedAt: SIMULATE_STARTED_AT,
      }
    : status;

  const durationLabel = useLiveDuration(effective.startedAt);

  if (!(effective.isLive && effective.videoId)) return null;

  return (
    <div className="mt-1">
      <div className="mb-8 flex items-center gap-2">
        <LivePingDot position="relative" size="h-2.5 w-2.5" tone="green" />
        <span className="font-semibold text-green-500 text-sm">
          {durationLabel ? `Live for ${durationLabel}` : "Live now"}
        </span>
      </div>
      <YouTubeEmbed
        className="overflow-hidden rounded-lg"
        query={MUTED_AUTOPLAY_QUERY}
        title="Live stream"
        videoId={effective.videoId}
      />
    </div>
  );
}
