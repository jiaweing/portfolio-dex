"use client";

import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps,
  useTheme,
} from "next-themes";
import { useEffect } from "react";
import { onPageRestore } from "@/lib/page-restore";

/** next-themes reads the saved theme once per page load. A page brought
    back by Back or Forward from the back-forward cache gets no load and no
    storage event, so a theme picked on another page meanwhile would not
    show: this reads the saved theme again then. */
function ThemeRestore({
  storageKey = "theme",
  defaultTheme = "system",
}: {
  storageKey?: string;
  defaultTheme?: string;
}) {
  const { theme, setTheme } = useTheme();
  useEffect(
    () =>
      onPageRestore(() => {
        let saved: string | null;
        try {
          saved = localStorage.getItem(storageKey);
        } catch {
          return;
        }
        const next = saved ?? defaultTheme;
        if (next !== theme) {
          setTheme(next);
        }
      }),
    [storageKey, defaultTheme, theme, setTheme]
  );
  return null;
}

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider {...props}>
      <ThemeRestore
        defaultTheme={props.defaultTheme}
        storageKey={props.storageKey}
      />
      {children}
    </NextThemesProvider>
  );
}
