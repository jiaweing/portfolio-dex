"use client";

import { AnimatePresence, motion } from "framer-motion";
import { XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isWrapped2026Path } from "@/components/nav-items";
import { shimmer, toStops } from "@/components/wrapped/shimmer";
import { WrappedBar2026 } from "@/components/wrapped/wrapped-bar-2026";
import { WRAPPED_COLORS } from "@/components/wrapped/wrapped-colors";
import {
  SEASONAL_EVENT,
  type SeasonalEffect,
} from "@/hooks/use-seasonal-effect";
import {
  currentSeason,
  type Season,
  seasonForEffect,
  seasonYear,
} from "@/lib/seasons";
import { loadItem, saveItem } from "@/lib/storage";
import {
  RECENT_DAYS,
  WRAPPED_BAR_KEY,
  WRAPPED_BAR_MARK,
  WRAPPED_RELEASED,
  WRAPPED_YEAR,
} from "@/lib/wrapped-bar";

const GREETINGS: Record<
  Season,
  {
    before: string;
    highlight: (year: number) => string;
    after: TrailingText;
    /** Drives the text shimmer and the icon gradient */
    colors: string[];
  }
> = {
  halloween: {
    before: "Happy",
    highlight: () => "Halloween",
    after: "from the void!",
    // Pumpkin, witch purple, slime green
    colors: ["rgb(249, 115, 22)", "rgb(147, 51, 234)", "rgb(132, 204, 22)"],
  },
  christmas: {
    before: "Merry",
    highlight: () => "Christmas",
    after: "and happy holidays!",
    // Santa red, tree green, tinsel gold
    colors: ["rgb(220, 38, 38)", "rgb(22, 163, 74)", "rgb(234, 179, 8)"],
  },
  newyear: {
    before: "Happy",
    highlight: (year) => `New Year ${year}`,
    after: "and cheers to more!",
    // Champagne gold, firework pink, midnight blue
    colors: ["rgb(250, 204, 21)", "rgb(236, 72, 153)", "rgb(59, 130, 246)"],
  },
  lunarnewyear: {
    before: "Happy",
    highlight: () => "Lunar New Year",
    after: "and huat ah!",
    // Lantern red, gold, mandarin orange
    colors: ["rgb(220, 38, 38)", "rgb(234, 179, 8)", "rgb(249, 115, 22)"],
  },
  valentines: {
    before: "Happy",
    highlight: () => "Valentine's Day",
    after: "and spread the love!",
    // Rose, pink, deep red
    colors: ["rgb(244, 63, 94)", "rgb(236, 72, 153)", "rgb(190, 18, 60)"],
  },
  easter: {
    before: "Happy",
    highlight: () => "Easter",
    after: "and happy egg hunting!",
    // Pastel pink, yellow, sky, lilac
    colors: [
      "rgb(244, 114, 182)",
      "rgb(250, 204, 21)",
      "rgb(56, 189, 248)",
      "rgb(167, 139, 250)",
    ],
  },
};

// Every greeting needs plain words after the gradient so it never ends on the
// highlight alone, which looks cut off
type TrailingText = `${string} ${string}`;

interface Announcement {
  // Each announcement has its own dismiss key, so a new season shows again
  key: string;
  href?: string;
  before: string;
  highlight: string;
  after: string;
  colors: string[];
  isWrapped: boolean;
}

const WRAPPED_ANNOUNCEMENT: Announcement = {
  key: WRAPPED_BAR_KEY,
  href: `/${WRAPPED_YEAR}`,
  before: "My",
  highlight: `${WRAPPED_YEAR} Wrapped`,
  after: "is here!",
  colors: WRAPPED_COLORS,
  isWrapped: true,
};

// `season` comes from the active seasonal effect. A manual pick from the footer
// always shows its greeting, the date based one gives way to a fresh Wrapped.
function pickAnnouncement(
  season: Season | null,
  manual = false,
  now = new Date()
): Announcement {
  const wrapped = WRAPPED_ANNOUNCEMENT;
  const sinceRelease =
    (now.getTime() - WRAPPED_RELEASED.getTime()) / 86_400_000;
  const wrappedIsFresh = sinceRelease >= 0 && sinceRelease < RECENT_DAYS;
  if (!season || (wrappedIsFresh && !manual)) {
    return wrapped;
  }
  const year = seasonYear(season, now);
  const greeting = GREETINGS[season];
  return {
    key: `season-banner-dismissed-${season}-${year}`,
    before: greeting.before,
    highlight: greeting.highlight(year),
    after: greeting.after,
    colors: greeting.colors,
    isWrapped: false,
  };
}

export function WrappedBanner({
  placement = "float",
}: {
  /**
   * "bar" is the full width bar at the top of the page flow, which only shows
   * the Wrapped announcement. "float" is the pill in the header, which shows
   * the seasonal greetings.
   */
  placement?: "bar" | "float";
}) {
  const pathname = usePathname();
  // The bar starts as the Wrapped announcement, on the server too, so it is
  // part of the page from the first paint and nothing under it jumps. The
  // script after it in the root layout hides it before paint when it should
  // not show (lib/wrapped-bar.ts); the effect below then decides for good.
  const [announcement, setAnnouncement] = useState<Announcement | null>(
    placement === "bar" ? WRAPPED_ANNOUNCEMENT : null
  );
  // False for the bar that came with the page, which is simply there. True
  // for every bar after it, which slides open.
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    const show = (next: Announcement, ignoreDismissed: boolean) => {
      // With storage blocked nothing reads as dismissed, so it shows
      if (!ignoreDismissed && loadItem(next.key)) {
        setAnnouncement(null);
        return;
      }
      setAnnouncement(next);
    };

    // The script hid the bar that came with the page: any bar from here on
    // is a new one
    if (document.documentElement.dataset[WRAPPED_BAR_MARK] === "off") {
      setEntering(true);
    }
    show(pickAnnouncement(currentSeason()), false);

    // Follow effects picked from the footer so the greeting matches what's on screen
    const onEffect = (e: Event) => {
      const { effect } = (e as CustomEvent<{ effect: SeasonalEffect }>).detail;
      const season = seasonForEffect(effect);
      show(pickAnnouncement(season, true), Boolean(season));
    };
    window.addEventListener(SEASONAL_EVENT, onEffect);
    return () => window.removeEventListener(SEASONAL_EVENT, onEffect);
  }, []);

  // The 2026 page is the destination, so it shows no announcement at all
  const shown =
    announcement !== null &&
    !isWrapped2026Path(pathname) &&
    announcement.isWrapped === (placement === "bar");

  // Once the first bar is gone, the next one is new
  useEffect(() => {
    if (!shown) {
      setEntering(true);
    }
  }, [shown]);

  const handleDismiss = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!announcement) {
      return;
    }
    // With storage blocked it stays hidden for this visit only
    saveItem(announcement.key, "true");
    setAnnouncement(null);
  };

  if (!(announcement && shown)) {
    return null;
  }

  const href = announcement.href;

  // The Wrapped announcement is a bar printed like the 2026 page it opens
  if (announcement.isWrapped && href) {
    return (
      <WrappedBar2026
        after={announcement.after}
        before={announcement.before}
        entering={entering}
        highlight={announcement.highlight}
        href={href}
        key={entering ? "new" : "page"}
        onDismiss={handleDismiss}
      />
    );
  }

  const wrap = (children: React.ReactNode) =>
    href ? (
      <Link className="group relative block w-fit rounded-xl" href={href}>
        {children}
      </Link>
    ) : (
      <div className="group relative block w-fit rounded-xl">{children}</div>
    );

  return (
    <AnimatePresence>
      <motion.div
        animate={{ height: "auto", opacity: 1 }}
        className="relative overflow-hidden"
        exit={{ height: 0, opacity: 0 }}
        initial={{ height: 0, opacity: 0 }}
      >
        {wrap(
          <>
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
                      {toStops(announcement.colors).map(({ color, offset }) => (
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

                <span className="text-zinc-600 dark:text-zinc-400">
                  {announcement.before}
                </span>
                <motion.div
                  className="font-semibold"
                  {...shimmer(announcement.colors)}
                >
                  <span>{announcement.highlight}</span>
                </motion.div>
                <span className="text-zinc-600 dark:text-zinc-400">
                  {announcement.after}
                </span>
              </div>

              {/* Dismiss Button */}
              <button
                aria-label="Dismiss banner"
                className="absolute top-1/2 right-3 z-20 -translate-y-1/2 rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                onClick={handleDismiss}
                type="button"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
