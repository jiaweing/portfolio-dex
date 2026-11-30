"use client";

import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Toaster } from "sileo";

export function SileoToaster() {
  const { resolvedTheme } = useTheme();
  const pathname = usePathname();
  const isDark = resolvedTheme === "dark";
  // 2026 Wrapped prints its toasts in u26-chrome/styles/drag-and-toasts.css; the important utility
  // classes below would beat that sheet, so they stay off there
  const printed = pathname?.startsWith("/2026") ?? false;

  return (
    <Toaster
      offset={{ bottom: "var(--sileo-mobile-bottom-offset)" }}
      options={
        printed
          ? {}
          : isDark
            ? {
                styles: {
                  title: "text-neutral-900!",
                  description: "text-neutral-900/75!",
                  badge: "bg-neutral-900/10!",
                  button:
                    "bg-neutral-900/10! hover:bg-neutral-900/15! text-neutral-900!",
                },
              }
            : {
                fill: "#171717",
                styles: {
                  title: "text-white!",
                  description: "text-white/75!",
                  badge: "bg-white/10!",
                  button: "bg-white/10! hover:bg-white/15! text-white!",
                },
              }
      }
      position="bottom-right"
      theme="system"
    />
  );
}
