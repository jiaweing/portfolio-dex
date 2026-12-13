"use client";

import { motion, useDragControls } from "framer-motion";
import { GripHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { PointerEvent as ReactPointerEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { isWrapped2026Path } from "@/components/nav-items";
import { SantaAvatar } from "@/components/SantaAvatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { LivePingDot } from "@/components/youtube-live/icons";
import { YouTubeOfflineTooltip } from "@/components/youtube-live/offline-tooltip";
import { useLiveDuration, useLiveStatus } from "@/lib/use-youtube-live";
import {
  EMBED_ALLOW,
  embedUrl,
  type LiveStatus,
  MUTED_AUTOPLAY_QUERY,
  SIMULATE_VIDEO_ID,
  simulatedStartedAt,
} from "@/lib/youtube-live";

const MIN_W = 240;
const ASPECT = 9 / 16;
const DEFAULT_W = 480;
const PANEL_MARGIN = 16; // px gap from screen edges on mobile
const AVATAR_H = 40; // size-10
const GAP = 8;

function clampWidth(w: number) {
  if (typeof window === "undefined") return w;
  return Math.min(w, window.innerWidth - PANEL_MARGIN);
}

function Embed({
  videoId,
  title,
  show,
  width,
}: {
  videoId: string;
  title: string | null;
  show: boolean;
  width: number;
}) {
  return (
    <div style={{ width, height: Math.round(width * ASPECT) }}>
      {show && (
        <iframe
          allow={EMBED_ALLOW}
          allowFullScreen
          className="h-full w-full"
          src={embedUrl(videoId, MUTED_AUTOPLAY_QUERY)}
          title={title ?? "YouTube video"}
        />
      )}
    </div>
  );
}

function FloatPanel({
  open,
  direction,
  children,
  width,
  onResize,
}: {
  open: boolean;
  direction: "up" | "down";
  children: (width: number) => React.ReactNode;
  width: number;
  onResize: (e: ReactPointerEvent) => void;
}) {
  const controls = useDragControls();
  const height = Math.round(width * ASPECT);
  // up: panel bottom sits GAP above avatar top (y=0)
  // down: panel top sits GAP below avatar bottom
  const initY = direction === "up" ? -(height + GAP) : AVATAR_H + GAP;

  return (
    <div
      className="absolute top-0 left-0"
      style={{
        opacity: open ? 1 : 0,
        pointerEvents: open ? "auto" : "none",
        transition: "opacity 0.15s",
      }}
    >
      <motion.div
        className="group/panel overflow-hidden rounded-lg border bg-popover shadow-lg"
        drag
        dragControls={controls}
        dragListener={false}
        dragMomentum={false}
        initial={{ y: initY }}
        style={{ width, height }}
      >
        {/* Grip, invisible until hover */}
        <div
          className="absolute top-0 right-0 left-0 z-10 flex cursor-grab select-none items-center justify-center bg-muted/50 opacity-0 transition-opacity duration-200 active:cursor-grabbing group-hover/panel:opacity-100"
          onPointerDown={(e) => controls.start(e)}
          style={{ height: 28 }}
        >
          <GripHorizontal className="h-4 w-4 text-muted-foreground" />
        </div>

        {children(width)}

        {/* Bottom-right resize handle */}
        <div
          className="absolute right-0 bottom-0 z-10 h-4 w-4 cursor-se-resize opacity-0 transition-opacity duration-200 group-hover/panel:opacity-100"
          onPointerDown={(e) => {
            e.stopPropagation();
            onResize(e);
          }}
        />
      </motion.div>
    </div>
  );
}

export function YouTubeLiveFloat() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isHome = pathname === "/";
  const simulateLive = searchParams.get("live") === "1";

  const [replayOpen, setReplayOpen] = useState(false);
  const [liveOpen, setLiveOpen] = useState(simulateLive);
  // On wide home pages, open the player as soon as there is something to show.
  const openOnHome = useCallback(
    (data: LiveStatus) => {
      if (isHome && window.innerWidth >= 1024) {
        if (data.isLive) setLiveOpen(true);
        else if (data.latestReplay) setReplayOpen(true);
      }
    },
    [isHome]
  );
  const status = useLiveStatus(simulateLive, openOnHome);
  const [panelWidth, setPanelWidth] = useState(() => clampWidth(DEFAULT_W));
  // The avatar is at the top on every width, so the player opens under it
  const direction = "down" as const;
  const wrapperRef = useRef<HTMLDivElement>(null);

  const effectiveStatus: LiveStatus = simulateLive
    ? {
        isLive: true,
        videoId: SIMULATE_VIDEO_ID,
        title: "Live Stream Preview",
        channelName: null,
        startedAt: simulatedStartedAt(),
        latestReplay: null,
      }
    : status;

  const durationLabel = useLiveDuration(effectiveStatus.startedAt);

  useEffect(() => {
    const update = () => setPanelWidth((w) => clampWidth(w));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setReplayOpen(false);
        setLiveOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleResize = useCallback(
    (e: ReactPointerEvent) => {
      e.preventDefault();
      const startX = e.clientX;
      const startW = panelWidth;
      const onMove = (ev: PointerEvent) =>
        setPanelWidth(
          Math.max(
            MIN_W,
            Math.min(
              startW + (ev.clientX - startX),
              window.innerWidth - PANEL_MARGIN
            )
          )
        );
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    },
    [panelWidth]
  );

  // Sits above the page but under every overlay (the lowest veil is z-50), so
  // a dimmed window dims the avatar too. It also steps out of the way while a
  // phone drawer is up, so it never covers a form. On every width it sits at
  // the top left, level with the controls: on phones and iPads that is the
  // left end of the strip behind them, off the page text.
  const wrapperCls =
    "fixed z-40 top-[calc(1.5rem+var(--site-bar,0px))] left-4 lg:left-9 [.drawer-open_&]:invisible";
  const tooltipSide = "right" as const;

  // 2026 Wrapped: the avatar is the way home, with no stream popover
  if (isWrapped2026Path(pathname)) {
    return (
      <div className={wrapperCls} data-site-chrome="avatar">
        <Link aria-label="Home" className="relative block" href="/">
          <SantaAvatar className="size-10" mark />
        </Link>
      </div>
    );
  }

  // Offline with replay
  if (!effectiveStatus.isLive && effectiveStatus.latestReplay) {
    return (
      <div className={wrapperCls} ref={wrapperRef}>
        <FloatPanel
          direction={direction}
          onResize={handleResize}
          open={replayOpen}
          width={panelWidth}
        >
          {(w) => (
            <Embed
              show={replayOpen}
              title={effectiveStatus.latestReplay!.title}
              videoId={effectiveStatus.latestReplay!.videoId}
              width={w}
            />
          )}
        </FloatPanel>
        <TooltipProvider delay={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                aria-label="Latest stream replay"
                className="relative block"
                onClick={() => setReplayOpen((v) => !v)}
                type="button"
              >
                <SantaAvatar className="size-10" mark />
              </button>
            </TooltipTrigger>
            <YouTubeOfflineTooltip
              replayTitle={effectiveStatus.latestReplay.title}
              side={tooltipSide}
            />
          </Tooltip>
        </TooltipProvider>
      </div>
    );
  }

  // Offline no replay: navigate home
  if (!effectiveStatus.isLive) {
    return (
      <div className={wrapperCls}>
        <TooltipProvider delay={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Link aria-label="Home" href="/">
                <SantaAvatar className="size-10" mark />
              </Link>
            </TooltipTrigger>
            <TooltipContent className="px-2 py-1 text-xs" side={tooltipSide}>
              Currently Offline
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    );
  }

  // Live
  return (
    <div className={wrapperCls} ref={wrapperRef}>
      <FloatPanel
        direction={direction}
        onResize={handleResize}
        open={liveOpen}
        width={panelWidth}
      >
        {(w) => (
          <Embed
            show={liveOpen}
            title={effectiveStatus.title}
            videoId={effectiveStatus.videoId!}
            width={w}
          />
        )}
      </FloatPanel>
      <TooltipProvider delay={300}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              aria-label="Watch live stream"
              className="relative block"
              onClick={() => setLiveOpen((v) => !v)}
              type="button"
            >
              <SantaAvatar className="size-10" mark />
              <LivePingDot
                position="absolute -top-0.5 -right-0.5"
                size="h-3 w-3"
                solidClassName="ring-2 ring-background"
                tone="green"
              />
            </button>
          </TooltipTrigger>
          <TooltipContent className="px-2 py-1 text-xs" side={tooltipSide}>
            Live now on YouTube{durationLabel ? ` · ${durationLabel}` : ""}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
