"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import "./fade-in.css";

const OFFSET = {
  up: ["0", "20px"],
  down: ["0", "-20px"],
  left: ["20px", "0"],
  right: ["-20px", "0"],
} as const;

interface FadeInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: keyof typeof OFFSET;
  fullWidth?: boolean;
}

/* A part comes in once it is a tenth of the screen in from the edge. One
   watcher serves every FadeIn on the page. */
let watcher: IntersectionObserver | undefined;

function onSeen(
  entries: IntersectionObserverEntry[],
  io: IntersectionObserver
) {
  for (const { target, isIntersecting, boundingClientRect } of entries) {
    const { dataset } = target as HTMLElement;
    if (isIntersecting) {
      // On screen from the start, its load animation has it already
      if (dataset.fadeIn === "wait") {
        dataset.fadeIn = "scroll";
      }
      io.unobserve(target);
    } else if (dataset.fadeIn === "load") {
      const { top, bottom } = boundingClientRect;
      if (bottom > 0 && top < window.innerHeight) {
        // At the very edge, but the reader sees it: do not take it away
        io.unobserve(target);
      } else {
        dataset.fadeIn = "wait";
      }
    }
  }
}

function watch(el: HTMLElement) {
  watcher ??= new IntersectionObserver(onSeen, { rootMargin: "-10% 0px" });
  watcher.observe(el);
  return () => watcher?.unobserve(el);
}

/**
 * Fades its children up into place, once. The page's own styles play it, so
 * what is on screen shows from the first paint and never waits for scripts.
 * Parts further down are put back to hidden while nobody can see them, and
 * play when they are scrolled to.
 */
export function FadeIn({
  children,
  className,
  delay = 0,
  duration = 0.5,
  direction = "up",
  fullWidth = false,
}: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => (ref.current ? watch(ref.current) : undefined), []);

  const [x, y] = OFFSET[direction];
  return (
    <div
      className={cn(className, fullWidth && "w-full")}
      data-fade-in="load"
      ref={ref}
      style={
        {
          "--fade-x": x,
          "--fade-y": y,
          "--fade-delay": `${delay}s`,
          "--fade-duration": `${duration}s`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
