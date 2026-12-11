"use client";

import { useEffect, useRef, useState } from "react";

import {
  LiveBanner,
  LiveFloat,
} from "@/registry/jiaweing/live-banner/live-banner";

/** The demo stream begins when the page loads: its first minute reads "Live now" */
const sinceStart = (duration: string) =>
  duration === "0m" ? "Live now" : `Live for ${duration}`;

/** A still of the room on this site stands in for the stream */
function Still() {
  return (
    // biome-ignore lint/performance/noImgElement: a plain image, as in the component
    <img
      alt="The room on this site during its rocket launch"
      className="object-cover"
      draggable={false}
      src="/images/room-live/launch.webp"
    />
  );
}

function Avatar() {
  return (
    // biome-ignore lint/performance/noImgElement: a plain image, as in the component
    <img alt="" draggable={false} src="/images/avatars/jiawei2-192.webp" />
  );
}

export default function LiveBannerDemo() {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [live, setLive] = useState(true);
  const [startedAt, setStartedAt] = useState<number | null>(null);

  // The clock is read after the page loads, never while rendering
  useEffect(() => {
    setStartedAt(Date.now());
  }, []);

  const toggle = () => {
    setStartedAt(Date.now());
    setLive((on) => !on);
  };

  return (
    <div
      className="relative flex min-h-[460px] w-full flex-col items-center gap-5 px-6 pt-8 pb-20"
      ref={boxRef}
    >
      <button
        aria-pressed={live}
        className="cursor-pointer rounded-full bg-foreground px-4 py-2 font-medium text-background text-sm outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
        onClick={toggle}
        type="button"
      >
        {live ? "End the stream" : "Go live"}
      </button>

      <div className="flex w-full max-w-sm flex-col gap-3">
        <LiveBanner formatLabel={sinceStart} live={live} startedAt={startedAt}>
          <Still />
        </LiveBanner>
        <p className="text-pretty text-muted-foreground text-sm">
          {live
            ? "This demo went live when the page loaded. A still stands in for the stream: pass your own iframe or video."
            : "Offline. The banner renders nothing, and the round button loses its dot."}
        </p>
      </div>

      <LiveFloat
        constraintRef={boxRef}
        defaultWidth={288}
        live={live}
        minWidth={200}
        startedAt={startedAt}
        title="Drag me, or resize from the corner"
        trigger={<Avatar />}
      >
        <Still />
      </LiveFloat>
    </div>
  );
}
