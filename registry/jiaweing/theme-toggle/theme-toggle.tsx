"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { type ComponentProps, useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

type Theme = "system" | "light" | "dark";

const ORDER: Theme[] = ["system", "light", "dark"];

const ICONS = { system: Monitor, light: Sun, dark: Moon } as const;

const DEFAULT_LABELS: Record<Theme, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

type ThemeToggleProps = Omit<ComponentProps<"button">, "onClick"> & {
  /** Names for each theme, read out to screen readers */
  labels?: Partial<Record<Theme, string>>;
  /** Fade the page between themes with the View Transitions API */
  viewTransition?: boolean;
  /** Called after the theme changes */
  onThemeChange?: (theme: Theme) => void;
};

const subscribeNothing = () => () => undefined;

function nextTheme(current: string | undefined): Theme {
  const index = ORDER.indexOf((current as Theme) ?? "system");
  return ORDER[(index + 1) % ORDER.length] ?? "system";
}

/**
 * One button that cycles system, light and dark. Where the browser has
 * the View Transitions API the page fades between themes; elsewhere it
 * switches at once. Needs next-themes' ThemeProvider above it.
 */
function ThemeToggle({
  className,
  labels: labelsProp,
  viewTransition = true,
  onThemeChange,
  ...props
}: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  // False on the server and during hydration, true after, with no extra render
  const mounted = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  );
  const labels = { ...DEFAULT_LABELS, ...labelsProp };

  const current: Theme = mounted ? ((theme as Theme) ?? "system") : "system";
  const Icon = ICONS[current] ?? Monitor;

  const cycle = () => {
    const next = nextTheme(current);
    const apply = () => {
      setTheme(next);
      onThemeChange?.(next);
    };
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (viewTransition && !reduced && document.startViewTransition) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  };

  return (
    <button
      aria-label={`Theme: ${labels[current]}. Switch to ${labels[nextTheme(current)]}.`}
      className={cn(
        "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
        className
      )}
      data-slot="theme-toggle"
      data-theme={current}
      onClick={cycle}
      type="button"
      {...props}
    >
      <Icon
        aria-hidden="true"
        className={cn("size-4 transition-opacity", !mounted && "opacity-0")}
      />
    </button>
  );
}

export { ThemeToggle, type ThemeToggleProps };
