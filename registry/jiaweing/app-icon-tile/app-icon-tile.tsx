"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import { GenerativeCover } from "@/registry/jiaweing/generative-cover/generative-cover";

type AppIconProps = Omit<ComponentProps<"div">, "children"> & {
  /** The app's name. It is read out as the icon's label and seeds the drawn fallback. */
  name: string;
  /** Address of the icon image */
  src?: string;
  /** A second image shown in the dark theme, for marks that vanish on dark */
  srcDark?: string;
  /** The app's website. With no image, its favicon is shown on a plain tile. */
  url?: string;
};

type AppIconTileProps = Omit<ComponentProps<"div">, "children"> &
  Pick<AppIconProps, "name" | "src" | "srcDark" | "url"> & {
    /** Makes the tile a link to this address, and turns on the hover and press scale */
    href?: string;
    /** A short word pinned to the corner of the icon, such as Beta */
    badge?: ReactNode;
  };

const HAS_SCHEME = /^https?:\/\//;

/** The host of a website address, with or without https:// in front */
function hostOf(url: string | undefined) {
  if (!url) {
    return null;
  }
  try {
    return new URL(HAS_SCHEME.test(url) ? url : `https://${url}`).hostname;
  } catch {
    return null;
  }
}

/**
 * A square app icon with rounded corners and a soft two layer shadow. It
 * shows the image when there is one, then the favicon of the app's website,
 * then a cover drawn from the name, so no app is ever left blank.
 */
function AppIcon({
  name,
  src,
  srcDark,
  url,
  className,
  ...props
}: AppIconProps) {
  // Remember which address broke, so a new one gets a fresh try
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const [brokenHost, setBrokenHost] = useState<string | null>(null);
  const host = hostOf(url);

  let face: ReactNode = <GenerativeCover seed={name} />;
  if (src && src !== brokenSrc) {
    face = (
      <>
        {/* biome-ignore lint/performance/noImgElement: works outside Next.js too */}
        {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: onError swaps in the fallback */}
        <img
          alt=""
          className={cn(
            "absolute inset-0 size-full object-cover",
            srcDark && "dark:hidden"
          )}
          draggable={false}
          loading="lazy"
          onError={() => setBrokenSrc(src)}
          src={src}
        />
        {srcDark ? (
          // biome-ignore lint/performance/noImgElement: works outside Next.js too
          <img
            alt=""
            className="absolute inset-0 hidden size-full object-cover dark:block"
            draggable={false}
            loading="lazy"
            src={srcDark}
          />
        ) : null}
      </>
    );
  } else if (host && host !== brokenHost) {
    face = (
      <div className="flex size-full items-center justify-center bg-muted">
        {/* biome-ignore lint/performance/noImgElement: a favicon from any host */}
        {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: onError swaps in the fallback */}
        <img
          alt=""
          className="size-2/3 rounded-[18%] object-contain"
          draggable={false}
          loading="lazy"
          onError={() => setBrokenHost(host)}
          src={`https://unavatar.io/${host}?fallback=false`}
        />
      </div>
    );
  }

  return (
    <div
      aria-label={name}
      className={cn(
        "relative aspect-square w-full select-none overflow-hidden rounded-[22%] shadow-[0_2px_8px_rgba(0,0,0,0.18),0_1px_2px_rgba(0,0,0,0.12)]",
        className
      )}
      data-slot="app-icon"
      role="img"
      {...props}
    >
      {face}
    </div>
  );
}

/**
 * An app icon with its name under it, as on a phone's home screen. It fills
 * the width of its parent, so a grid decides how big the icons are.
 */
function AppIconTile({
  name,
  src,
  srcDark,
  url,
  href,
  badge,
  className,
  ...props
}: AppIconTileProps) {
  const body = (
    <>
      <div
        className={cn(
          "relative w-full",
          href &&
            "transition-transform duration-150 group-hover/tile:scale-105 group-active/tile:scale-95 motion-reduce:transition-none"
        )}
      >
        {/* The name is printed just below, so the icon stays silent here */}
        <AppIcon
          aria-hidden="true"
          className="group-focus-visible/tile:outline-2 group-focus-visible/tile:outline-ring group-focus-visible/tile:outline-offset-2"
          name={name}
          src={src}
          srcDark={srcDark}
          url={url}
        />
        {badge === undefined || badge === null ? null : (
          <span className="absolute right-1 bottom-1 inline-flex items-center rounded-full bg-amber-300 px-1.5 font-bold text-[8px] text-amber-950 uppercase leading-[1.6] tracking-[0.08em]">
            {badge}
          </span>
        )}
      </div>
      <div className="mt-1 w-full select-none truncate text-center font-medium text-[11px] text-foreground/80 leading-tight">
        {name}
      </div>
    </>
  );

  return (
    <div
      className={cn("w-full min-w-0", className)}
      data-slot="app-icon-tile"
      {...props}
    >
      {href ? (
        <a className="group/tile block outline-none" href={href}>
          {body}
        </a>
      ) : (
        body
      )}
    </div>
  );
}

export { AppIcon, AppIconTile, type AppIconProps, type AppIconTileProps };
