"use client";

import {
  ComputerIcon as Monitor,
  Moon02Icon as Moon,
  Sun01Icon as Sun,
} from "hugeicons-react";
import { Search } from "lucide-react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState } from "react";
import { createBurst, findEgg } from "@/lib/easter-eggs";
import { cue, sinceCue } from "./site-sounds/cue";
import { SoundToggle } from "./site-sounds/sound-toggle";
import { StyleToggle } from "./style-toggle";
import { Button } from "./ui/button";

// Search is a dialog with its own list, drawer and matching code, and most
// visits never open it. It loads when the button is pointed at or focused,
// or on the first open, not with every page.
const loadSearch = () => import("./search/command-palette");
const CommandPalette = dynamic(
  () => loadSearch().then((m) => m.CommandPalette),
  { ssr: false }
);

// The two counters open in a popover, which is a drawer on a phone: a lot of
// code for two small buttons. They load once the page is up. They stand at the
// left end of a row that hangs from the right, so they move nothing.
const SiteStatsChip = dynamic(
  () => import("./site-stats-chip").then((m) => m.SiteStatsChip),
  { ssr: false }
);
const EggTracker = dynamic(
  () => import("./easter-eggs/EggTracker").then((m) => m.EggTracker),
  { ssr: false }
);

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  // Once opened, search stays in the page so it closes with its animation
  const [searchUsed, setSearchUsed] = useState(false);
  if (isSearchOpen && !searchUsed) {
    setSearchUsed(true);
  }
  const themeBurst = useMemo(
    () => createBurst(6, 10_000, () => findEgg("indecisive")),
    []
  );

  // Under 1024px the controls get a strip of page behind them once the page
  // has moved, so text scrolls under the strip, never under bare buttons
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const ctrl = e.metaKey || e.ctrlKey;
      if (ctrl && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (ctrl && !e.shiftKey && e.key === ".") {
        e.preventDefault();
        window.location.assign("mailto:hey@jiaweing.com");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Search opens from its button and from the keys, so it is heard here.
  // Picking a result has its own cue, so the close after one stays quiet.
  const searchWasOpen = useRef(false);
  useEffect(() => {
    if (isSearchOpen === searchWasOpen.current) {
      return;
    }
    searchWasOpen.current = isSearchOpen;
    if (isSearchOpen) {
      cue("open", { emphasis: "subtle" });
    } else if (sinceCue() > 500) {
      cue("close", { emphasis: "subtle" });
    }
  }, [isSearchOpen]);

  if (!mounted) {
    return null;
  }

  const cycleTheme = () => {
    const next =
      theme === "system" ? "light" : theme === "light" ? "dark" : "system";
    themeBurst();
    if (document.startViewTransition) {
      if (next === "dark") document.documentElement.classList.add("to-dark");
      const transition = document.startViewTransition(() => setTheme(next));
      transition.finished.finally(() => {
        document.documentElement.classList.remove("to-dark");
      });
    } else {
      setTheme(next);
    }
  };

  const getIcon = () => {
    switch (theme) {
      case "light":
        return <Sun className="h-4 w-4" />;
      case "dark":
        return <Moon className="h-4 w-4" />;
      default:
        return <Monitor className="h-4 w-4" />;
    }
  };

  const getLabel = () => {
    switch (theme) {
      case "light":
        return "Light";
      case "dark":
        return "Dark";
      default:
        return "System";
    }
  };

  return (
    <>
      {searchUsed && (
        <CommandPalette onOpenChange={setIsSearchOpen} open={isSearchOpen} />
      )}
      {/* Phones and iPads: the strip behind the controls and the avatar, as
          tall as they are plus a margin, starting under the Wrapped bar */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-[var(--site-bar,0px)] z-[39] h-19 bg-background/80 backdrop-blur-md transition-opacity duration-200 data-[on=false]:pointer-events-none data-[on=false]:opacity-0 lg:hidden"
        data-on={scrolled}
        data-site-chrome="controls-strip"
      />
      {/* Right-aligned on phones, so the avatar has the left end of the strip */}
      <div
        className="fixed top-[calc(1.5rem+var(--site-bar,0px))] right-4 z-50 flex w-fit items-center gap-1 lg:right-6"
        data-site-chrome="controls"
      >
        <SiteStatsChip />
        <EggTracker />
        <button
          aria-label="Search (⌘K)"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          data-site-chrome="button"
          data-site-sounds="off"
          onClick={() => setIsSearchOpen(true)}
          onFocus={loadSearch}
          onPointerEnter={loadSearch}
          type="button"
        >
          <Search className="h-4 w-4" />
        </button>
        <StyleToggle />
        <SoundToggle />
        <Button
          aria-label={`Current theme: ${getLabel()}. Click to change theme.`}
          data-cuelume-toggle=""
          data-site-chrome="button"
          onClick={cycleTheme}
          variant="ghost"
        >
          {getIcon()}
        </Button>
      </div>
    </>
  );
}
