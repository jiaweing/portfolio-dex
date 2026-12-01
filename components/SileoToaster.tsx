"use client";

import { useTheme } from "next-themes";
import { Toaster } from "sileo";

// Sileo copies these classes onto each toast once, when it opens, and a toast
// can stay open while people change theme or page. So the colours are fixed
// strings that switch in CSS instead: the dark: variant follows the theme, and
// site-toast: keeps them off 2026 Wrapped, which prints its own toasts in
// u26-chrome/styles/toasts.css (important utilities would beat that sheet).
// The blob fill lives in app/styles/sileo.css for the same reason.
const SITE_TOAST_OPTIONS = {
  styles: {
    title: "site-toast:text-white! dark:site-toast:text-neutral-900!",
    description:
      "site-toast:text-white/75! dark:site-toast:text-neutral-900/75!",
    badge: "site-toast:bg-white/10! dark:site-toast:bg-neutral-900/10!",
    button:
      "site-toast:bg-white/10! site-toast:hover:bg-white/15! site-toast:text-white! dark:site-toast:bg-neutral-900/10! dark:site-toast:hover:bg-neutral-900/15! dark:site-toast:text-neutral-900!",
  },
};

export function SileoToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      offset={{ bottom: "var(--sileo-mobile-bottom-offset)" }}
      options={SITE_TOAST_OPTIONS}
      position="bottom-right"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
    />
  );
}
