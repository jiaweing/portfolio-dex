"use client";

import { useEffect, useState } from "react";

type ProgressiveBlurProps = {
  className?: string;
  backgroundColor?: string;
  position?: "top" | "bottom" | "left" | "right";
  height?: string;
  width?: string;
  blurAmount?: string;
  useThemeBackground?: boolean;
  zIndex?: number;
};

const ProgressiveBlur = ({
  className = "",
  backgroundColor,
  position = "top",
  height = "150px",
  width = "180px",
  blurAmount = "4px",
  useThemeBackground = false,
  zIndex = 50,
}: ProgressiveBlurProps) => {
  const isTop = position === "top";
  const isLeft = position === "left";
  const isRight = position === "right";
  const isHorizontal = isLeft || isRight;

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // The page colour comes from the --background token, so the fade follows
  // light and dark and the site style without reading either here
  const getBackgroundColor = () => {
    if (backgroundColor) return backgroundColor;
    if (useThemeBackground) return "var(--background)";
    return "#ffffff"; // default
  };

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return null;
  }

  const bgColor = getBackgroundColor();

  const horizontalStyle = isHorizontal
    ? {
        top: 0,
        [isLeft ? "left" : "right"]: 0,
        width,
        height: "100%",
        background: isLeft
          ? `linear-gradient(to right, ${bgColor}, transparent)`
          : `linear-gradient(to left, ${bgColor}, transparent)`,
        maskImage: isLeft
          ? `linear-gradient(to right, ${bgColor} 50%, transparent)`
          : `linear-gradient(to left, ${bgColor} 50%, transparent)`,
      }
    : {
        [isTop ? "top" : "bottom"]: 0,
        left: 0,
        width: "100%",
        height,
        background: isTop
          ? `linear-gradient(to top, transparent, ${bgColor})`
          : `linear-gradient(to bottom, transparent, ${bgColor})`,
        maskImage: isTop
          ? `linear-gradient(to bottom, ${bgColor} 50%, transparent)`
          : `linear-gradient(to top, ${bgColor} 50%, transparent)`,
      };

  return (
    <div
      className={`pointer-events-none fixed select-none ${className}`}
      style={{
        ...horizontalStyle,
        zIndex,
        WebkitUserSelect: "none",
        userSelect: "none",
      }}
    />
  );
};

export { ProgressiveBlur };

/**
 * Skiper 41 Canvas_Landing_004 — React + framer motion
 * Inspired by and adapted from https://devouringdetails.com/
 * We respect the original creators. This is an inspired rebuild with our own taste and does not claim any ownership.
 * These animations aren’t associated with the devouringdetails.com . They’re independent recreations meant to study interaction design
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI is required when using the free version.
 * - No attribution required with Skiper UI Pro.
 *
 * Feedback and contributions are welcome.
 *
 * Author: @gurvinder-singh02
 * Website: https://gxuri.in
 * Twitter: https://x.com/Gur__vi
 */
