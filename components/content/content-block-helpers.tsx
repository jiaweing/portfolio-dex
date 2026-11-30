"use client";

import { Link2 } from "lucide-react";
import { sileo } from "sileo";

export const CALLOUT_COLORS: Record<string, { frame: string; panel: string }> =
  {
    gray_background: {
      frame: "bg-gray-200/80 dark:bg-gray-700/40",
      panel: "bg-gray-50 dark:bg-gray-800/60",
    },
    brown_background: {
      frame: "bg-stone-200/80 dark:bg-stone-800/40",
      panel: "bg-stone-50 dark:bg-stone-900/60",
    },
    orange_background: {
      frame: "bg-orange-200/80 dark:bg-orange-900/40",
      panel: "bg-orange-50 dark:bg-orange-950/60",
    },
    yellow_background: {
      frame: "bg-yellow-200/80 dark:bg-yellow-900/40",
      panel: "bg-yellow-50 dark:bg-yellow-950/60",
    },
    green_background: {
      frame: "bg-green-200/80 dark:bg-green-900/40",
      panel: "bg-green-50 dark:bg-green-950/60",
    },
    blue_background: {
      frame: "bg-blue-200/80 dark:bg-blue-900/40",
      panel: "bg-blue-50 dark:bg-blue-950/60",
    },
    purple_background: {
      frame: "bg-purple-200/80 dark:bg-purple-900/40",
      panel: "bg-purple-50 dark:bg-purple-950/60",
    },
    pink_background: {
      frame: "bg-pink-200/80 dark:bg-pink-900/40",
      panel: "bg-pink-50 dark:bg-pink-950/60",
    },
    red_background: {
      frame: "bg-red-200/80 dark:bg-red-900/40",
      panel: "bg-red-50 dark:bg-red-950/60",
    },
  };

export function HeadingAnchor({ id }: { id: string }) {
  return (
    <Link2 className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/heading:opacity-100" />
  );
}

export function handleCopyHeadingLink(id: string) {
  const url = `${window.location.origin}${window.location.pathname}#${id}`;
  navigator.clipboard.writeText(url);
  sileo.success({
    title: "Copied to clipboard",
    description: "Share this link to skip to this point on the page",
  });
}
