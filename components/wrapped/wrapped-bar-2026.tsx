"use client";

import { ArrowRight, XIcon } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { WRAPPED_2026_COLORS } from "@/components/wrapped/wrapped-colors";
import { WrappedPageGlow } from "@/components/wrapped/wrapped-page-border";
import { FONT_CLASSES } from "@/components/wrapped-2026/fonts";
import { useSiteBar } from "@/lib/use-site-bar";
import { cn } from "@/lib/utils";
import { WRAPPED_BAR_MARK } from "@/lib/wrapped-bar";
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
 * starts under it. It counts as a site bar, so the fixed header controls
 * move down below it (lib/use-site-bar.ts). The bar that comes with the
 * page is simply there; one that shows later (`entering`) slides open, and
 * clears the mark that hid the first one.
 */
export function WrappedBar2026({
  before,
  highlight,
  after,
  href,
  entering,
  onDismiss,
}: {
  before: string;
  highlight: string;
  after: string;
  href: string;
  entering: boolean;
  onDismiss: (e: React.MouseEvent) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  useSiteBar(ref);

  useLayoutEffect(() => {
    const el = slot.current;
    if (!(entering && el)) {
      return;
    }
    delete document.documentElement.dataset[WRAPPED_BAR_MARK];
    const opening = el.animate(
      [{ height: "0px" }, { height: `${el.offsetHeight}px` }],
      { duration: 350, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    );
    return () => opening.cancel();
  }, [entering]);

  return (
    <>
      <div
        className={cn("relative z-[110] overflow-hidden", FONT_CLASSES)}
        data-wrapped-bar-slot=""
        ref={slot}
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
      </div>

      {/* The page edge glows in the 2026 foil while the bar is hovered */}
      <WrappedPageGlow colors={WRAPPED_2026_COLORS} show={hovered} />
    </>
  );
}
