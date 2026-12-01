"use client";

import Image from "next/image";
import { useEffect } from "react";
import { sileo } from "sileo";
import { loadItem, saveItem } from "@/lib/storage";

const GITHUB_URL = "https://github.com/jiaweing/portfolio-dex";
const STORAGE_KEY = "has-seen-open-source-toast";
const markSeen = () => saveItem(STORAGE_KEY, "true");

// The toast stays open while people move between pages, so nothing here is
// picked once when it opens. Its colours follow the theme and the page in
// CSS: app/styles/sileo.css on the site, u26-chrome/styles/toasts.css on
// 2026 Wrapped. The GitHub marks are white and turn dark there wherever the
// toast or the button under them is light.
const GITHUB_BTN_CLASS =
  "flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-white/15 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/25 dark:bg-black/10 dark:text-black dark:hover:bg-black/20";
const DISMISS_BTN_CLASS =
  "flex cursor-pointer items-center justify-center rounded-full bg-transparent px-3 py-1.5 text-xs font-medium text-muted-foreground transition-opacity hover:opacity-70";

export function OpenSourceToast() {
  useEffect(() => {
    if (loadItem(STORAGE_KEY)) return;

    const timer = setTimeout(() => {
      let id: string;

      const dismiss = (e?: React.MouseEvent | React.KeyboardEvent) => {
        e?.stopPropagation();
        sileo.dismiss(id);
        markSeen();
      };

      id = sileo.show({
        title: "This site is open source",
        description: (
          <span className="flex flex-col gap-3">
            <span>
              Built in public. Explore the code, learn from it, or give it a
              star if you find it useful ⭐
            </span>
            <span className="flex items-center justify-center gap-2">
              <a
                className={GITHUB_BTN_CLASS}
                data-os-toast="github"
                href={GITHUB_URL}
                onClick={(e) => {
                  e.stopPropagation();
                  markSeen();
                }}
                onPointerDown={(e) => e.stopPropagation()}
                rel="noopener noreferrer"
                target="_blank"
              >
                <Image
                  alt="GitHub"
                  data-os-glyph="button"
                  height={14}
                  src="/logos/github_white.svg"
                  width={14}
                />
                GitHub
              </a>
              <span
                className={DISMISS_BTN_CLASS}
                data-os-toast="dismiss"
                onClick={dismiss}
                onKeyDown={(e) => e.key === "Enter" && dismiss(e)}
                onPointerDown={(e) => e.stopPropagation()}
                role="button"
                tabIndex={0}
              >
                Dismiss
              </span>
            </span>
          </span>
        ),
        duration: null,
        icon: (
          <Image
            alt="GitHub"
            data-os-glyph="icon"
            height={20}
            src="/logos/github_white.svg"
            width={20}
          />
        ),
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return null;
}
