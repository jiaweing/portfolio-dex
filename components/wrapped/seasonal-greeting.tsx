"use client";

import { AnimatePresence, motion } from "framer-motion";
import { XIcon } from "lucide-react";
import { shimmer, toStops } from "@/components/wrapped/shimmer";

/** The pill in the header that greets the visitor in a season. It shows a few
    weeks a year, so the page loads it only then (wrapped-banner.tsx). */
export function SeasonalGreeting({
  before,
  highlight,
  after,
  colors,
  onDismiss,
}: {
  before: string;
  highlight: string;
  after: string;
  /** Drives the text shimmer and the icon gradient */
  colors: string[];
  onDismiss: (e: React.MouseEvent) => void;
}) {
  return (
    <AnimatePresence>
      <motion.div
        animate={{ height: "auto", opacity: 1 }}
        className="relative overflow-hidden"
        exit={{ height: 0, opacity: 0 }}
        initial={{ height: 0, opacity: 0 }}
      >
        <div className="group relative block w-fit rounded-xl">
          {/* Border Container */}
          <div className="relative overflow-hidden rounded-xl">
            <div className="relative flex w-fit items-center gap-2 rounded-xl px-4 py-3 pr-10 font-medium text-sm transition-colors">
              {/* Icon Shimmer Gradient Definition */}
              <svg className="absolute h-0 w-0">
                <defs>
                  <linearGradient
                    id="icon-shimmer"
                    spreadMethod="repeat"
                    x1="0"
                    x2="1"
                    y1="0"
                    y2="0"
                  >
                    {toStops(colors).map(({ color, offset }) => (
                      <stop key={offset} offset={offset} stopColor={color} />
                    ))}
                    <animateTransform
                      attributeName="gradientTransform"
                      dur="4s"
                      from="-1 0"
                      repeatCount="indefinite"
                      to="0 0"
                      type="translate"
                    />
                  </linearGradient>
                </defs>
              </svg>

              <span className="text-zinc-600 dark:text-zinc-400">{before}</span>
              <motion.div className="font-semibold" {...shimmer(colors)}>
                <span>{highlight}</span>
              </motion.div>
              <span className="text-zinc-600 dark:text-zinc-400">{after}</span>
            </div>

            {/* Dismiss Button */}
            <button
              aria-label="Dismiss banner"
              className="absolute top-1/2 right-3 z-20 -translate-y-1/2 rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              onClick={onDismiss}
              type="button"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
