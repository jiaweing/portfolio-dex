"use client";

import {
  type ComponentProps,
  type CSSProperties,
  type RefObject,
  useEffect,
  useState,
} from "react";

import { cn } from "@/lib/utils";

type ScrollProgressProps = Omit<ComponentProps<"div">, "children"> & {
  /** The scroll box to follow. Leave out to follow the page. */
  container?: RefObject<HTMLElement | null>;
  /** Name of the bar for screen readers */
  label?: string;
};

/**
 * A thin bar that fills from the left as the page, or a scroll box, is
 * read. It has no position of its own: pin it with classes such as
 * `fixed inset-x-0 top-0 z-50`, or `sticky top-0` inside a scroll box.
 */
function ScrollProgress({
  container,
  label = "Reading progress",
  className,
  style,
  ...props
}: ScrollProgressProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const box = container?.current ?? null;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const scrolled = box ? box.scrollTop : window.scrollY;
      const furthest = box
        ? box.scrollHeight - box.clientHeight
        : document.documentElement.scrollHeight - window.innerHeight;
      const next = furthest > 0 ? scrolled / furthest : 0;
      setProgress(Math.min(1, Math.max(0, next)));
    };

    // One measure per frame, however often the scroll event fires
    const onScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(measure);
      }
    };

    const target = box ?? window;
    target.addEventListener("scroll", onScroll, { passive: true });
    // A resize changes how far there is to scroll
    window.addEventListener("resize", onScroll);
    measure();
    return () => {
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [container]);

  return (
    <div
      aria-label={label}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={Math.round(progress * 100)}
      className={cn(
        "h-0.5 w-full origin-left bg-primary transition-transform duration-150 ease-out [transform:scaleX(var(--read))] motion-reduce:transition-none",
        className
      )}
      data-slot="scroll-progress"
      role="progressbar"
      style={{ "--read": progress, ...style } as CSSProperties}
      {...props}
    />
  );
}

export { ScrollProgress, type ScrollProgressProps };
