"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { Suspense, useCallback, useEffect, useState } from "react";
import type { Activity } from "@/components/contribution-graph/types";
import { useSweepPush } from "@/components/page-transition/use-sweep-push";
import {
  type HoverState,
  REVEAL_DURATION,
  SWEEP_EDGE_PCT,
} from "./contributions-banner/grid";
import { HoverTooltip } from "./contributions-banner/hover-tooltip";
import { BannerContent } from "./contributions-banner/wallpaper";

// Fades the cells out at the left and right edges of the screen
// From 1024 wide the wheel nav sits in the left 10rem, so the full page grid
// starts to its right (see the className on the full page wrapper)
const SIDE_FADE_MASK =
  "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)";
const SIDE_FADE = {
  maskImage: SIDE_FADE_MASK,
  WebkitMaskImage: SIDE_FADE_MASK,
};

export function ContributionsBanner({
  contributions,
  fullPage = false,
}: {
  contributions: Promise<Activity[]>;
  fullPage?: boolean;
}) {
  const reduced = useReducedMotion();
  const push = useSweepPush();
  const [hovered, setHovered] = useState<HoverState>(null);
  const onHoverChange = useCallback(
    (state: HoverState) => setHovered(state),
    []
  );

  const progress = useMotionValue(reduced ? 1 : 0);

  useEffect(() => {
    if (reduced) return;
    const controls = animate(progress, 1, {
      duration: REVEAL_DURATION,
      ease: "easeOut",
    });
    return controls.stop;
  }, [progress, reduced]);

  const sweepMask = useTransform(progress, (p) => {
    const leftEdge = 50 - p * 50;
    const rightEdge = 50 + p * 50;
    const leftFade = Math.max(0, leftEdge - SWEEP_EDGE_PCT);
    const rightFade = Math.min(100, rightEdge + SWEEP_EDGE_PCT);
    return `linear-gradient(to right, transparent ${leftFade.toFixed(1)}%, black ${leftEdge.toFixed(1)}%, black ${rightEdge.toFixed(1)}%, transparent ${rightFade.toFixed(1)}%)`;
  });

  const content = (
    <Suspense fallback={null}>
      <BannerContent
        contributions={contributions}
        fullPage={fullPage}
        hovered={hovered}
        onHoverChange={onHoverChange}
        reduced={reduced ?? false}
      />
    </Suspense>
  );

  if (fullPage) {
    return (
      <>
        <motion.div
          className="ml-[calc(-50vw+50%)] w-screen lg:ml-[calc(-50vw+50%+10rem)] lg:w-[calc(100vw-10rem)]"
          style={{
            position: "relative",
            marginTop: 0,
            marginBottom: "-4.5rem",
            zIndex: 0,
            maskImage: sweepMask,
            WebkitMaskImage: sweepMask,
          }}
        >
          <div style={SIDE_FADE}>{content}</div>
        </motion.div>
        <HoverTooltip hovered={hovered} />
      </>
    );
  }

  return (
    <>
      <motion.div
        onClick={() => push("/contributions")}
        style={{
          position: "absolute",
          top: "-6.5rem",
          left: "50%",
          transform: "translateX(-50%)",
          width: "100vw",
          height: "22rem",
          overflow: "hidden",
          zIndex: 0,
          cursor: "pointer",
          maskImage: sweepMask,
          WebkitMaskImage: sweepMask,
        }}
      >
        <div className="absolute inset-0" style={SIDE_FADE}>
          {content}
        </div>
        {/* Bottom fade */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0"
          style={{
            height: "90%",
            background:
              "linear-gradient(to bottom, transparent 0%, var(--background) 65%)",
          }}
        />
        {/* Click-blocker covers faded area */}
        <div
          className="absolute inset-x-0 bottom-0"
          style={{ height: "45%" }}
        />
      </motion.div>

      <HoverTooltip hovered={hovered} />
    </>
  );
}
