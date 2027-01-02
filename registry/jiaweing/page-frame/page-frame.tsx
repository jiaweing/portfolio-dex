"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface PageFrameProps {
  /** Fades the frame in when true and out when false */
  show?: boolean;
  /** Colours of the turning gradient, in order */
  colors?: string[];
  /** Frames the nearest positioned parent, where it would otherwise frame the whole screen */
  contained?: boolean;
  /** Width of the soft glow, in pixels. Half of it falls outside the edge and is not seen. */
  glow?: number;
  /** How far the glow is feathered, in pixels */
  blur?: number;
  /** Width of the crisp line on the very edge, in pixels. Half of it is seen. */
  edge?: number;
  /** Corner radius in pixels, to match a rounded box */
  radius?: number;
  /** Seconds for one full turn of the colours */
  duration?: number;
  className?: string;
}

interface FrameArtProps {
  colors: string[];
  glow: number;
  blur: number;
  edge: number;
  radius: number;
  duration: number;
}

const DEFAULT_COLORS = [
  "rgb(59, 130, 246)",
  "rgb(168, 85, 247)",
  "rgb(239, 68, 68)",
  "rgb(249, 115, 22)",
];

// Under this width the glow is drawn thin, so it does not eat a phone screen
const NARROW_WIDTH = 768;
const NOT_ID = /[^a-zA-Z0-9_-]/g;

function FrameArt({
  colors,
  glow,
  blur,
  edge,
  radius,
  duration,
}: FrameArtProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [narrow, setNarrow] = useState(false);
  const [still, setStill] = useState(false);
  // Two frames on one page must not share gradient and mask names
  const id = `pf${useId().replace(NOT_ID, "")}`;

  useEffect(() => {
    const box = boxRef.current;
    if (!box || typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setNarrow(entry.contentRect.width < NARROW_WIDTH);
      }
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const glowWidth = narrow ? glow / 5 : glow;
  const glowBlur = narrow ? (blur * 2) / 3 : blur;
  const last = Math.max(colors.length - 1, 1);

  return (
    <div className="absolute inset-0 overflow-hidden" ref={boxRef}>
      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full"
        focusable="false"
      >
        <defs>
          <linearGradient id={`${id}-grad`} x1="0%" x2="100%" y1="0%" y2="0%">
            {colors.map((color, i) => (
              <stop
                // biome-ignore lint/suspicious/noArrayIndexKey: a colour can appear twice, and the list never reorders
                key={`${color}-${i}`}
                offset={`${Math.round((i / last) * 100)}%`}
                stopColor={color}
              />
            ))}
            {/* The turn is left out for people who ask for less motion */}
            {still ? null : (
              <animateTransform
                attributeName="gradientTransform"
                dur={`${duration}s`}
                from="0 .5 .5"
                repeatCount="indefinite"
                to="360 .5 .5"
                type="rotate"
              />
            )}
          </linearGradient>

          {/* Blurring the mask, not the colours, is what feathers the glow */}
          <filter id={`${id}-blur`}>
            <feGaussianBlur stdDeviation={glowBlur} />
          </filter>

          {/* White shows the gradient, everything else hides it */}
          <mask id={`${id}-glow`}>
            <rect
              className="stroke-white"
              fill="none"
              filter={`url(#${id}-blur)`}
              height="100%"
              rx={radius}
              strokeWidth={glowWidth}
              width="100%"
              x="0"
              y="0"
            />
          </mask>
          <mask id={`${id}-edge`}>
            <rect
              className="stroke-white"
              fill="none"
              height="100%"
              rx={radius}
              strokeWidth={edge}
              width="100%"
              x="0"
              y="0"
            />
          </mask>
        </defs>

        {/* The soft glow, then a crisp line on the very edge */}
        <rect
          fill={`url(#${id}-grad)`}
          height="100%"
          mask={`url(#${id}-glow)`}
          opacity="0.8"
          width="100%"
          x="0"
          y="0"
        />
        <rect
          fill={`url(#${id}-grad)`}
          height="100%"
          mask={`url(#${id}-edge)`}
          width="100%"
          x="0"
          y="0"
        />
      </svg>
    </div>
  );
}

/**
 * A glowing frame of slowly turning colour around the edge of the page, for
 * a moment that should feel special. It never takes a click, and it fades in
 * and out with `show`. With `contained` it frames a box in place of the
 * whole screen; that box needs `position: relative`.
 */
function PageFrame({
  show = true,
  colors = DEFAULT_COLORS,
  contained = false,
  glow = 25,
  blur = 15,
  edge = 5,
  radius = 0,
  duration = 5,
  className,
}: PageFrameProps) {
  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          animate={{ opacity: 1 }}
          aria-hidden="true"
          className={cn(
            "pointer-events-none inset-0 z-50",
            contained ? "absolute" : "fixed",
            className
          )}
          data-slot="page-frame"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <FrameArt
            blur={blur}
            colors={colors}
            duration={duration}
            edge={edge}
            glow={glow}
            radius={radius}
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export { PageFrame, type PageFrameProps };
