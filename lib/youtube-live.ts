// Shape of the /api/youtube/live response and the values the live widgets share.

export const LIVE_STATUS_URL = "/api/youtube/live";
export const LIVE_POLL_MS = 120_000;
export const CHANNEL_URL = "https://www.youtube.com/@jiaweihq";

export interface VideoMeta {
  videoId: string;
  title: string | null;
  channelName: string | null;
}

export interface LiveCheck {
  isLive: boolean;
  videoId: string | null;
  title: string | null;
  channelName: string | null;
  startedAt: string | null;
}

export interface LiveStatus extends LiveCheck {
  latestReplay: VideoMeta | null;
}

export const NOT_LIVE: LiveCheck = {
  isLive: false,
  videoId: null,
  title: null,
  channelName: null,
  startedAt: null,
};

export const OFFLINE_STATUS: LiveStatus = { ...NOT_LIVE, latestReplay: null };

export const EMBED_ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
export const EMBED_ALLOW_SHARE = `${EMBED_ALLOW}; web-share`;
// Muted autoplay with captions and controls, for the live and replay players.
export const MUTED_AUTOPLAY_QUERY =
  "autoplay=1&mute=1&rel=0&playsinline=1&cc_load_policy=1&color=white&controls=1";

export function embedUrl(videoId: string | null, query: string) {
  return `https://www.youtube.com/embed/${videoId}?${query}`;
}

// `?live=1` previews a stream with this video, started this many minutes ago.
export const SIMULATE_VIDEO_ID = "jfKfPfyJRdk";
const SIMULATED_MINUTES_LIVE = 47;

export function simulatedStartedAt() {
  return new Date(
    Date.now() - SIMULATED_MINUTES_LIVE * 60 * 1000
  ).toISOString();
}

// Whole minutes since `startedAt`, as "1h 5m" or "47m".
export function liveDurationLabel(startedAt: string) {
  const mins = Math.floor(
    (Date.now() - new Date(startedAt).getTime()) / 60_000
  );
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
