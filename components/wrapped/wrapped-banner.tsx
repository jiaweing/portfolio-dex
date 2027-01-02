"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isWrapped2026Path } from "@/components/nav-items";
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

// A greeting never shows with the page's first paint, so its code can wait
const SeasonalGreeting = dynamic(
  () => import("./seasonal-greeting").then((m) => m.SeasonalGreeting),
  { ssr: false }
);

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

  // Only the Wrapped announcement links anywhere, so what is left is a greeting
  return (
    <SeasonalGreeting
      after={announcement.after}
      before={announcement.before}
      colors={announcement.colors}
      highlight={announcement.highlight}
      onDismiss={handleDismiss}
    />
  );
}
