import { NextResponse } from "next/server";
import {
  type LiveCheck,
  type LiveStatus,
  NOT_LIVE,
  OFFLINE_STATUS,
  type VideoMeta,
} from "@/lib/youtube-live";

export const revalidate = 60;

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
};

const HANDLE = process.env.YOUTUBE_HANDLE ?? "jiaweihq";
const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID ?? "UCOReq1qWCsrNRvlq8S1n57Q";
const API_KEY = process.env.YOUTUBE_API_KEY;

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

async function getOEmbed(videoId: string): Promise<Omit<VideoMeta, "videoId">> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch%3Fv%3D${videoId}&format=json`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return { title: null, channelName: null };
    const meta = await res.json();
    return {
      title: meta.title ?? null,
      channelName: meta.author_name ?? null,
    };
  } catch {
    return { title: null, channelName: null };
  }
}

// ── YouTube Data API v3 (primary, reliable from datacenter IPs) ──────────────
// Uses playlistItems.list + videos.list: only 2 quota units per check.
// Free quota is 10,000 units/day; at 60s revalidate that's ~2,880 units/day.
async function checkLiveViaAPI(): Promise<LiveCheck | null> {
  if (!API_KEY) return null; // Not configured, fall through to scraping

  try {
    // The uploads playlist ID is the channel ID with UC → UU
    const uploadsPlaylistId = CHANNEL_ID.replace(/^UC/, "UU");

    const playlistRes = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&playlistId=${uploadsPlaylistId}&maxResults=5&key=${API_KEY}`,
      { next: { revalidate: 60 } }
    );
    if (!playlistRes.ok) return NOT_LIVE;

    const playlistData = (await playlistRes.json()) as {
      items?: { contentDetails: { videoId: string } }[];
    };
    const videoIds = playlistData.items?.map((i) => i.contentDetails.videoId);
    if (!videoIds?.length) return NOT_LIVE;

    const videosRes = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet,liveStreamingDetails&id=${videoIds.join(",")}&key=${API_KEY}`,
      { next: { revalidate: 60 } }
    );
    if (!videosRes.ok) return NOT_LIVE;

    const videosData = (await videosRes.json()) as {
      items?: {
        id: string;
        snippet: { title: string; channelTitle: string };
        liveStreamingDetails?: {
          actualStartTime?: string;
          actualEndTime?: string;
        };
      }[];
    };

    for (const video of videosData.items ?? []) {
      const lsd = video.liveStreamingDetails;
      // actualStartTime present + actualEndTime absent = currently live
      if (lsd?.actualStartTime && !lsd.actualEndTime) {
        return {
          isLive: true,
          videoId: video.id,
          title: video.snippet.title ?? null,
          channelName: video.snippet.channelTitle ?? null,
          startedAt: lsd.actualStartTime,
        };
      }
    }

    return NOT_LIVE;
  } catch {
    return NOT_LIVE;
  }
}

// ── Scraping fallback (when no API key is configured) ─────────────────────────

function extractPlayerResponse(html: string): Record<string, unknown> | null {
  const marker = "ytInitialPlayerResponse = ";
  const start = html.indexOf(marker);
  if (start === -1) return null;

  let depth = 0;
  let jsonStart = -1;
  let jsonEnd = -1;
  for (let i = start + marker.length; i < html.length; i++) {
    const ch = html[i];
    if (ch === "{") {
      if (depth === 0) jsonStart = i;
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        jsonEnd = i;
        break;
      }
    }
  }
  if (jsonStart === -1 || jsonEnd === -1) return null;
  try {
    return JSON.parse(html.slice(jsonStart, jsonEnd + 1)) as Record<
      string,
      unknown
    >;
  } catch {
    return null;
  }
}

// The live stream described by a watch or /live page's player data, or null
// when it is not this channel's live stream. `videoId` overrides the id the
// player reports.
function liveFromPlayer(
  playerData: Record<string, unknown> | null,
  videoId?: string
): LiveCheck | null {
  const vd = playerData?.videoDetails as Record<string, unknown> | undefined;
  if (!vd || vd.channelId !== CHANNEL_ID || !vd.isLive) return null;

  const mf = (playerData!.microformat as Record<string, unknown> | undefined)
    ?.playerMicroformatRenderer as Record<string, unknown> | undefined;
  const lbd = mf?.liveBroadcastDetails as Record<string, unknown> | undefined;

  return {
    isLive: true,
    videoId: videoId ?? (vd.videoId as string),
    title: (vd.title as string) ?? null,
    channelName: (vd.author as string) ?? null,
    startedAt: (lbd?.startTimestamp as string) ?? null,
  };
}

async function checkVideoPageIsLive(videoId: string): Promise<LiveCheck> {
  const notLive = { ...NOT_LIVE, videoId };
  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: { "User-Agent": UA },
      next: { revalidate: 60 },
    });
    if (!res.ok) return notLive;

    const html = await res.text();
    return liveFromPlayer(extractPlayerResponse(html), videoId) ?? notLive;
  } catch {
    return notLive;
  }
}

// The <entry> bodies of the channel's RSS feed, or null if the fetch fails.
async function fetchFeedEntries(revalidate: number): Promise<string[] | null> {
  const res = await fetch(
    `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`,
    { next: { revalidate } }
  );
  if (!res.ok) return null;

  const xml = await res.text();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((e) => e[1]);
}

// Text of the first <tag>...</tag> in a feed entry.
function feedTag(entry: string, tag: string): string | undefined {
  return entry.match(new RegExp(`<${tag}>([^<]+)</${tag}>`))?.[1];
}

async function checkLiveViaScraping(): Promise<LiveCheck> {
  try {
    const entries = await fetchFeedEntries(60);
    if (!entries) return NOT_LIVE;

    // Pass 1: RSS explicit liveBroadcastContent=live
    for (const entry of entries) {
      const videoId = feedTag(entry, "yt:videoId");
      if (!videoId) continue;
      if (feedTag(entry, "yt:liveBroadcastContent")?.trim() !== "live") {
        continue;
      }

      const startedAt = feedTag(entry, "published") ?? null;
      const meta = await getOEmbed(videoId);
      return { isLive: true, videoId, startedAt, ...meta };
    }

    // Pass 2: verify top 3 RSS entries via direct video page fetch
    // (handles active streams not yet tagged in RSS)
    const topIds = entries
      .slice(0, 3)
      .map((entry) => feedTag(entry, "yt:videoId"))
      .filter((id): id is string => !!id);

    const checks = await Promise.all(topIds.map(checkVideoPageIsLive));
    for (const check of checks) {
      if (check.isLive) return check;
    }

    // Pass 3: channel /live page with ytInitialPlayerResponse channel verification
    const livePage = await fetch(
      `https://www.youtube.com/channel/${CHANNEL_ID}/live`,
      { headers: { "User-Agent": UA }, next: { revalidate: 60 } }
    );
    if (livePage.ok) {
      const liveHtml = await livePage.text();
      const live = liveFromPlayer(extractPlayerResponse(liveHtml));
      if (live) return live;
    }

    return NOT_LIVE;
  } catch {
    return NOT_LIVE;
  }
}

async function checkLive(): Promise<LiveCheck> {
  // Prefer the YouTube Data API when configured: reliable from datacenter IPs
  const apiResult = await checkLiveViaAPI();
  if (apiResult !== null) return apiResult;

  // Fall back to HTML scraping
  return checkLiveViaScraping();
}

async function getLatestReplayFromRss(): Promise<VideoMeta | null> {
  try {
    const entries = await fetchFeedEntries(3600);
    if (!entries) return null;

    for (const entry of entries) {
      const videoId = feedTag(entry, "yt:videoId");
      const viewsMatch = entry.match(/<media:statistics views="(\d+)"/);

      if (!videoId) continue;
      const views = Number.parseInt(viewsMatch?.[1] ?? "0", 10);
      const broadcastContent =
        feedTag(entry, "yt:liveBroadcastContent")?.trim() ?? "none";

      if (broadcastContent === "upcoming" || broadcastContent === "live")
        continue;
      if (views === 0) continue;

      const meta = await getOEmbed(videoId);
      return { videoId, ...meta };
    }
    return null;
  } catch {
    return null;
  }
}

async function getLatestReplayFromStreamsPage(): Promise<VideoMeta | null> {
  try {
    const res = await fetch(`https://www.youtube.com/@${HANDLE}/streams`, {
      headers: { "User-Agent": UA },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;

    const html = await res.text();
    const matches = [...html.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)];
    const seen = new Set<string>();
    for (const m of matches) {
      const videoId = m[1];
      if (seen.has(videoId)) continue;
      seen.add(videoId);
      const meta = await getOEmbed(videoId);
      // oEmbed fails for live/private videos, so a successful response means it's a valid replay
      if (meta.title) return { videoId, ...meta };
    }
    return null;
  } catch {
    return null;
  }
}

async function getLatestReplay(): Promise<VideoMeta | null> {
  const rss = await getLatestReplayFromRss();
  if (rss) return rss;
  return getLatestReplayFromStreamsPage();
}

export async function GET() {
  try {
    const liveResult = await checkLive();

    const result: LiveStatus = {
      ...liveResult,
      latestReplay: liveResult.isLive ? null : await getLatestReplay(),
    };

    return NextResponse.json(result, { headers: CACHE_HEADERS });
  } catch {
    return NextResponse.json(OFFLINE_STATUS, { headers: CACHE_HEADERS });
  }
}
