"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { linkTarget } from "@/lib/links";
import { cn } from "@/lib/utils";
import { Favicon } from "../ui/Favicon";

export type FaviconItem = {
  url?: string;
  src?: string;
  name: string;
  brandBg?: string;
  invertDark?: boolean;
  invertLight?: boolean;
};

export function StackedFavicons({
  items,
  isProject = false,
}: {
  items: FaviconItem[];
  isProject?: boolean;
}) {
  // Tag duplicate src items with a single-letter badge so they look distinct
  const srcCounts = items.reduce<Record<string, number>>((acc, item) => {
    if (item.src) acc[item.src] = (acc[item.src] ?? 0) + 1;
    return acc;
  }, {});
  const merged = items.map((item) => {
    if (item.src && srcCounts[item.src] > 1) {
      // Extract first letter inside parens, e.g. "YouTube (Tech)" → "T"
      const match = item.name.match(/\((\w)/);
      const letter = match ? match[1] : item.name[0];
      return { ...item, badge: letter };
    }
    return item;
  }) as (FaviconItem & { badge?: string })[];

  return (
    <TooltipProvider delay={0}>
      <motion.span
        className={cn(
          "mx-1 inline-flex items-center transition-all duration-900",
          isProject ? "-space-x-2 hover:space-x-2" : "space-x-1 hover:space-x-2"
        )}
        initial="rest"
        whileHover="hover"
      >
        {merged.map((item, i) => (
          <Tooltip key={item.name + i}>
            <TooltipTrigger asChild>
              <motion.a
                className="relative"
                href={item.url}
                {...linkTarget(item.url)}
                variants={{
                  rest: {
                    rotate:
                      (i - (merged.length - 1) / 2) * (isProject ? 15 : 12),
                    x: isProject ? i * -2 : 0,
                    zIndex: i,
                  },
                  hover: {
                    rotate: 0,
                    x: 0,
                    zIndex: 10,
                    transition: { type: "spring", stiffness: 300, damping: 20 },
                  },
                }}
              >
                {item.src ? (
                  <span
                    className={cn(
                      "relative flex h-5 w-5 items-center justify-center overflow-visible",
                      isProject && "corner-squircle overflow-hidden"
                    )}
                  >
                    <Image
                      alt={item.name}
                      className={cn(
                        "h-full w-full object-contain",
                        isProject && "rounded-sm",
                        (item.invertDark ||
                          (!isProject &&
                            [
                              "X/Twitter",
                              "GitHub",
                              "Threads",
                              "Instagram",
                            ].includes(item.name))) &&
                          "dark:brightness-0 dark:invert",
                        item.invertLight && "invert dark:invert-0"
                      )}
                      height={16}
                      src={item.src}
                      width={16}
                    />
                    {item.badge && (
                      <span className="absolute -right-1.5 -bottom-1 flex h-3 w-3 items-center justify-center rounded-full bg-muted font-bold text-[7px] text-muted-foreground leading-none ring-1 ring-background">
                        {item.badge}
                      </span>
                    )}
                  </span>
                ) : (
                  <Favicon
                    className={cn("corner-squircle h-7 w-7")}
                    invert={item.name === "Base 7" ? "light" : false}
                    url={item.url!}
                  />
                )}
              </motion.a>
            </TooltipTrigger>
            <TooltipContent className="px-2 py-1 text-xs" side="top">
              {item.name}
            </TooltipContent>
          </Tooltip>
        ))}
      </motion.span>
    </TooltipProvider>
  );
}
