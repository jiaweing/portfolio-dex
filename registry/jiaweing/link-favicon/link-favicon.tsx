"use client";

import { type ComponentProps, type CSSProperties, useState } from "react";

import { cn } from "@/lib/utils";

type LinkFaviconProps = Omit<
  ComponentProps<"img">,
  "src" | "alt" | "children" | "ref"
> & {
  /** The link's address. The site is read from it. */
  href?: string;
  /** The site's host, such as "github.com". It wins over href. */
  host?: string;
  /** Hosts of your own site, such as "example.com". Links to them get no icon. */
  ownHosts?: string[];
  /** The icon size to ask the icon service for, in pixels */
  resolution?: number;
  /** Builds the icon address. The default asks Google's favicon service. */
  iconUrl?: (host: string, resolution: number) => string;
  /** Shows a tile with this text's first letter when the icon fails to load */
  fallback?: string;
  /** Flips the icon's colours: always, or only in the light or dark theme */
  invert?: boolean | "light" | "dark";
};

const HTTP = /^https?:$/;
const WWW = /^www\./;

// Tile and letter colours for the fallback, picked by the letter
const TILE_COLORS: [string, string][] = [
  ["#f87171", "#7f1d1d"],
  ["#fb923c", "#7c2d12"],
  ["#facc15", "#713f12"],
  ["#4ade80", "#14532d"],
  ["#34d399", "#064e3b"],
  ["#38bdf8", "#0c4a6e"],
  ["#818cf8", "#1e1b4b"],
  ["#c084fc", "#4a044e"],
  ["#f472b6", "#500724"],
  ["#94a3b8", "#0f172a"],
];

const INVERT_CLASS = {
  always: "invert",
  light: "invert dark:invert-0",
  dark: "dark:invert",
};

const BASE_CLASS =
  "my-0 mr-[0.3em] inline-block size-[1em] shrink-0 rounded-[3px] align-[-0.125em]";

function defaultIconUrl(host: string, resolution: number) {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=${resolution}`;
}

/**
 * The host of a link that leaves your site, or null for anything else:
 * relative links, mail links, broken addresses and the hosts in ownHosts.
 */
function externalLinkHost(
  href: string | undefined,
  ownHosts: string[] = []
): string | null {
  if (!href) {
    return null;
  }
  try {
    const url = new URL(href);
    if (!HTTP.test(url.protocol)) {
      return null;
    }
    const host = url.hostname.replace(WWW, "");
    for (const own of ownHosts) {
      if (host === own.replace(WWW, "")) {
        return null;
      }
    }
    return host;
  } catch {
    return null;
  }
}

/**
 * A site's small icon, sized to the text around it, to put in front of a
 * link. It shows nothing for a link that stays on your site, and nothing
 * when the icon does not load, unless a fallback letter is set.
 */
function LinkFavicon({
  href,
  host: hostProp,
  ownHosts,
  resolution = 32,
  iconUrl = defaultIconUrl,
  fallback,
  invert = false,
  className,
  style,
  ...props
}: LinkFaviconProps) {
  const host = hostProp ?? externalLinkHost(href, ownHosts);
  // The host that failed is kept, so a new link gets a fresh try
  const [failedHost, setFailedHost] = useState<string | null>(null);

  // No outside site to show, such as a link to another page of your own
  if (!host) {
    return null;
  }

  if (failedHost === host) {
    const letter = fallback?.trim().charAt(0).toUpperCase();
    if (!letter) {
      return null;
    }
    const [tile, ink] = TILE_COLORS[letter.charCodeAt(0) % TILE_COLORS.length];
    return (
      <span
        aria-hidden="true"
        className={cn(
          BASE_CLASS,
          "inline-flex items-center justify-center bg-(--favicon-tile) font-semibold text-(--favicon-ink) leading-none",
          className
        )}
        data-slot="link-favicon"
        style={
          {
            "--favicon-tile": tile,
            "--favicon-ink": ink,
            ...style,
          } as CSSProperties
        }
      >
        {/* The smaller text sits inside, so the tile keeps the size of the line */}
        <span className="text-[0.6em]">{letter}</span>
      </span>
    );
  }

  let invertClass = "";
  if (invert === true) {
    invertClass = INVERT_CLASS.always;
  } else if (invert) {
    invertClass = INVERT_CLASS[invert];
  }

  return (
    // biome-ignore lint/performance/noImgElement: a small icon from any host
    <img
      alt=""
      aria-hidden="true"
      className={cn(BASE_CLASS, invertClass, className)}
      data-slot="link-favicon"
      decoding="async"
      height={16}
      loading="lazy"
      onError={() => setFailedHost(host)}
      // An icon can fail before React is listening. This catches that case.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) {
          setFailedHost(host);
        }
      }}
      src={iconUrl(host, resolution)}
      style={style}
      width={16}
      {...props}
    />
  );
}

export { externalLinkHost, LinkFavicon, type LinkFaviconProps };
