"use client";

import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, useState } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface StackedFaviconItem {
  /** Shown in the tooltip and read out as the icon's name */
  name: string;
  /** The icon image. Left out, the favicon of href is used instead. */
  src?: string;
  /** Where the icon links to. It opens in a new tab unless external is false. */
  href?: string;
  /** False when the link is one of your own sites: it opens in the same tab */
  external?: boolean;
  /** Turns a dark mark white in the dark theme */
  invertDark?: boolean;
  /** Turns a light mark dark in the light theme */
  invertLight?: boolean;
  /** A letter in a small corner badge, to tell two of the same icon apart */
  badge?: string;
}

interface StackedFaviconsProps {
  /** The icons, first at the back of the stack */
  items: StackedFaviconItem[];
  /** Icon size in pixels */
  size?: number;
  /** How far each icon sits over the one before, in pixels. Negative leaves a gap. */
  overlap?: number;
  /** Gap between the icons once the row has spread out, in pixels */
  spread?: number;
  /** Degrees each icon leans away from the middle of the row */
  fan?: number;
  /** Classes for each icon image, such as a corner radius */
  iconClassName?: string;
  className?: string;
}

const SPRING = { type: "spring", stiffness: 300, damping: 20 } as const;
const INSTANT = { duration: 0 } as const;

/** Google's favicon for the host of a link, or null when it is not a full URL */
function faviconOf(href: string | undefined) {
  if (!href) {
    return null;
  }
  try {
    const host = new URL(href).hostname;
    return `https://www.google.com/s2/favicons?domain=${host}&sz=64`;
  } catch {
    return null;
  }
}

/** A new tab, unless the link is marked as one of your own sites */
function newTabProps(external = true) {
  return external ? { rel: "noopener noreferrer", target: "_blank" } : {};
}

function FaviconImage({
  item,
  size,
  className,
}: {
  item: StackedFaviconItem;
  size: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = item.src ?? faviconOf(item.href);

  // No picture to show: the first letter stands in for it
  if (!src || failed) {
    return (
      <span
        className="text-(length:--letter) flex size-full items-center justify-center rounded-[22%] bg-muted font-semibold text-muted-foreground leading-none"
        style={{ "--letter": `${Math.round(size * 0.5)}px` } as CSSProperties}
      >
        <span aria-hidden="true">{item.name.charAt(0).toUpperCase()}</span>
        <span className="sr-only">{item.name}</span>
      </span>
    );
  }

  return (
    // biome-ignore lint/performance/noImgElement: a small icon from any host
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: onError swaps in a letter
    <img
      alt={item.name}
      className={cn(
        "size-full object-contain",
        item.invertDark && "dark:brightness-0 dark:invert",
        item.invertLight && "invert dark:invert-0",
        className
      )}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
      src={src}
      width={size}
    />
  );
}

/**
 * A row of small overlapping icons, fanned like cards in a hand. Hover or
 * focus straightens them and spreads them apart, and each one names itself
 * in a tooltip. It is inline, so it can sit in the middle of a sentence.
 */
function StackedFavicons({
  items,
  size = 20,
  overlap = 8,
  spread = 8,
  fan = 15,
  iconClassName,
  className,
}: StackedFaviconsProps) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion() ?? false;
  const middle = (items.length - 1) / 2;

  return (
    <TooltipProvider delay={0}>
      <motion.span
        animate={open ? "spread" : "rest"}
        className={cn("mx-1 inline-flex items-center", className)}
        data-slot="stacked-favicons"
        initial={false}
        onBlur={(event) => {
          // Focus moving from one icon to the next keeps the row open
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setOpen(false);
          }
        }}
        onFocus={() => setOpen(true)}
        onPointerEnter={(event) => {
          // A finger has no hover: a tap goes straight to the link
          if (event.pointerType !== "touch") {
            setOpen(true);
          }
        }}
        onPointerLeave={() => setOpen(false)}
      >
        {items.map((item, index) => {
          const icon = (
            <span
              className="relative flex size-(--icon) items-center justify-center"
              style={{ "--icon": `${size}px` } as CSSProperties}
            >
              <FaviconImage className={iconClassName} item={item} size={size} />
              {item.badge ? (
                <span
                  aria-hidden="true"
                  className="absolute -right-1.5 -bottom-1 flex size-3 items-center justify-center rounded-full bg-muted font-bold text-[7px] text-muted-foreground leading-none ring-1 ring-background"
                >
                  {item.badge}
                </span>
              ) : null}
            </span>
          );

          return (
            <motion.span
              className="relative inline-flex"
              key={`${item.name}:${item.href ?? item.src ?? ""}`}
              transition={reduced ? INSTANT : SPRING}
              variants={{
                rest: {
                  rotate: (index - middle) * fan,
                  marginLeft: index === 0 ? 0 : -overlap,
                  zIndex: index,
                },
                spread: {
                  rotate: 0,
                  marginLeft: index === 0 ? 0 : spread,
                  zIndex: 10,
                },
              }}
            >
              <Tooltip>
                <TooltipTrigger render={<span className="inline-flex" />}>
                  {item.href ? (
                    <a
                      className="rounded-sm focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
                      href={item.href}
                      {...newTabProps(item.external)}
                    >
                      {icon}
                    </a>
                  ) : (
                    icon
                  )}
                </TooltipTrigger>
                <TooltipContent className="px-2 py-1 text-xs" side="top">
                  {item.name}
                </TooltipContent>
              </Tooltip>
            </motion.span>
          );
        })}
      </motion.span>
    </TooltipProvider>
  );
}

export { type StackedFaviconItem, StackedFavicons, type StackedFaviconsProps };
