"use client";

import { useState } from "react";
import { WRAPPED_COLORS } from "@/components/wrapped/wrapped-colors";

/** The glowing page edge, faded in over the whole page while `show` is on */
export function WrappedPageGlow({
  show,
  colors,
}: {
  show: boolean;
  colors?: string[];
}) {
  // Stays in the page after `show` goes off, until it has faded out
  const [kept, setKept] = useState(show);
  if (show && !kept) {
    setKept(true);
  }
  if (!kept) {
    return null;
  }
  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 opacity-0 transition-opacity duration-500 ease-out data-[show=true]:opacity-100 data-[show=true]:starting:opacity-0"
      data-show={show}
      onTransitionEnd={() => {
        if (!show) {
          setKept(false);
        }
      }}
    >
      <WrappedPageBorder colors={colors} />
    </div>
  );
}

function WrappedPageBorder({ colors = WRAPPED_COLORS }: { colors?: string[] }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-[100] h-screen w-screen overflow-hidden">
      <svg className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="page-glow-grad" x1="0%" x2="100%" y1="0%" y2="0%">
            {colors.map((color, i) => (
              <stop
                key={color}
                offset={`${Math.round((i / (colors.length - 1)) * 100)}%`}
                stopColor={color}
              />
            ))}
            <animateTransform
              attributeName="gradientTransform"
              dur="5s"
              from="0 .5 .5"
              repeatCount="indefinite"
              to="360 .5 .5"
              type="rotate"
            />
          </linearGradient>

          {/* Filter to blur the mask (creating the feathering) */}
          <filter id="mask-blur">
            <feGaussianBlur stdDeviation="15" />
          </filter>
          <filter id="mask-blur-mobile">
            <feGaussianBlur stdDeviation="10" />
          </filter>

          {/* The Mask: White = visible, Black = hidden */}
          <mask id="glow-mask">
            {/* Mobile: Thinner stroke, less blur */}
            <rect
              className="block md:hidden"
              fill="none"
              filter="url(#mask-blur-mobile)"
              height="100%"
              stroke="white"
              strokeWidth="5"
              width="100%"
              x="0"
              y="0"
            />
            {/* Desktop: Thicker stroke, more blur */}
            <rect
              className="hidden md:block"
              fill="none"
              filter="url(#mask-blur)"
              height="100%"
              stroke="white"
              strokeWidth="25"
              width="100%"
              x="0"
              y="0"
            />
          </mask>

          {/* Sharp edge mask — no blur */}
          <mask id="sharp-mask">
            <rect
              fill="none"
              height="100%"
              stroke="white"
              strokeWidth="5"
              width="100%"
              x="0"
              y="0"
            />
          </mask>
        </defs>

        {/* Layer 1: Blurred glow */}
        <rect
          fill="url(#page-glow-grad)"
          height="100%"
          mask="url(#glow-mask)"
          opacity="0.8"
          width="100%"
          x="0"
          y="0"
        />

        {/* Layer 2: Sharp crisp edge at the very border */}
        <rect
          fill="url(#page-glow-grad)"
          height="100%"
          mask="url(#sharp-mask)"
          opacity="1"
          width="100%"
          x="0"
          y="0"
        />
      </svg>
    </div>
  );
}
