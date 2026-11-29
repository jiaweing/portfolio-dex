"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  WRAPPED_2026_COLORS,
  WrappedPageBorder,
} from "@/components/wrapped/wrapped-page-border";
import {
  body as u26Body,
  display as u26Display,
  hand as u26Hand,
} from "@/components/wrapped-2026/fonts";
import { cn } from "@/lib/utils";
import "./wrapped-banner-2026.css";

// A four point spark, drawn like the doodles in the margins of the 2026 page
function Spark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24">
      <path
        d="M12 1.5c.9 5.6 3.4 8.4 10.5 10.5-7.1 2.1-9.6 4.9-10.5 10.5C11.1 16.9 8.6 14.1 1.5 12 8.6 9.9 11.1 7.1 12 1.5Z"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
}

/**
 * The 2026 Wrapped announcement as a full width bar at the top of the page,
 * printed like the page it opens. It sits in the page flow, so the content
 * starts under it. The header controls are fixed, so the bar publishes how
 * much of it is still on screen as --site-bar and they move down by that.
 */
export function WrappedBar2026({
  before,
  highlight,
  after,
  href,
  onDismiss,
}: {
  before: string;
  highlight: string;
  after: string;
  href: string;
  onDismiss: (e: React.MouseEvent) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const root = document.documentElement;
    let frame = 0;
    const update = () => {
      frame = 0;
      const visible = Math.max(0, el.getBoundingClientRect().bottom);
      root.style.setProperty("--site-bar", `${Math.round(visible)}px`);
    };
    const queue = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };
    update();
    const observer = new ResizeObserver(queue);
    observer.observe(el);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      root.style.removeProperty("--site-bar");
    };
  }, []);

  return (
    <>
      <motion.div
        animate={{ height: "auto" }}
        className={cn(
          "relative z-[110] overflow-hidden",
          u26Display.variable,
          u26Body.variable,
          u26Hand.variable
        )}
        initial={{ height: 0 }}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
      >
        <div className="u26-bar" data-wrapped-banner="2026" ref={ref}>
          <Link
            className="u26-bar-link"
            href={href}
            onBlur={() => setHovered(false)}
            onFocus={() => setHovered(true)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <Spark className="u26-bar-spark u26-bar-spark-pink" />
            <span>{before}</span>
            <span className="u26-bar-name">{highlight}</span>
            <span className="u26-bar-aside">{after}</span>
            <span className="u26-bar-cta">
              open it
              <ArrowRight aria-hidden className="size-4" strokeWidth={2.75} />
            </span>
            <Spark className="u26-bar-spark u26-bar-spark-cyan" />
          </Link>
          <button
            aria-label="Dismiss banner"
            className="u26-bar-close"
            onClick={onDismiss}
            type="button"
          >
            <XIcon className="size-3.5" strokeWidth={3} />
          </button>
        </div>
      </motion.div>

      {/* The page edge glows in the 2026 foil while the bar is hovered */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 50,
              pointerEvents: "none",
            }}
            transition={{ duration: 0.5 }}
          >
            <WrappedPageBorder colors={WRAPPED_2026_COLORS} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
