"use client";

import { type ComponentProps, useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

type ScrollFadeProps = Omit<ComponentProps<"div">, "ref"> & {
  /** The way it scrolls */
  orientation?: "vertical" | "horizontal";
  /** Depth of the fade at an edge, in pixels */
  size?: number;
  /** How far from an edge the fade takes to grow to its full depth, in pixels */
  buffer?: number;
};

// The middle stays solid. Each end fades over a length the component writes
// as it scrolls, and a length of nothing leaves that edge sharp.
const MASKS = {
  vertical:
    "linear-gradient(to bottom, transparent, #000 var(--scroll-fade-start, 0px), #000 calc(100% - var(--scroll-fade-end, 0px)), transparent)",
  horizontal:
    "linear-gradient(to right, transparent, #000 var(--scroll-fade-start, 0px), #000 calc(100% - var(--scroll-fade-end, 0px)), transparent)",
};

/**
 * A scroll box whose edges fade where there is more to scroll to. At the top
 * only the bottom fades, in the middle both do, at the end only the top. A
 * list too short to scroll shows whole, with no fade at all.
 */
function ScrollFade({
  orientation = "vertical",
  size = 64,
  buffer = 32,
  className,
  style,
  ...props
}: ScrollFadeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const vertical = orientation === "vertical";

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    // Sideways, a right to left page starts at the right edge
    const flipped = !vertical && getComputedStyle(el).direction === "rtl";
    const reach = Math.max(1, buffer);
    let frame = 0;

    const measure = () => {
      frame = 0;
      const gone = vertical ? el.scrollTop : Math.abs(el.scrollLeft);
      const room = vertical
        ? el.scrollHeight - el.clientHeight
        : el.scrollWidth - el.clientWidth;
      // Under a pixel of room is rounding, not something to scroll to
      const before = room > 1 ? Math.min(1, gone / reach) * size : 0;
      const after =
        room > 1 ? Math.min(1, Math.max(0, room - gone) / reach) * size : 0;
      const start = flipped ? after : before;
      const end = flipped ? before : after;
      el.style.setProperty("--scroll-fade-start", `${start.toFixed(1)}px`);
      el.style.setProperty("--scroll-fade-end", `${end.toFixed(1)}px`);
    };

    // At most one measure a frame, however fast the scroll events come
    const queue = () => {
      if (!frame) {
        frame = requestAnimationFrame(measure);
      }
    };

    measure();
    el.addEventListener("scroll", queue, { passive: true });

    // The box or anything in it changing size moves the edges too
    const sizes = new ResizeObserver(queue);
    sizes.observe(el);
    for (const child of Array.from(el.children)) {
      sizes.observe(child);
    }
    const kids = new MutationObserver(() => {
      for (const child of Array.from(el.children)) {
        sizes.observe(child);
      }
      queue();
    });
    kids.observe(el, { childList: true });

    return () => {
      el.removeEventListener("scroll", queue);
      sizes.disconnect();
      kids.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [vertical, size, buffer]);

  const mask = MASKS[orientation];

  return (
    <div
      className={cn(
        vertical ? "overflow-y-auto" : "overflow-x-auto",
        className
      )}
      data-orientation={orientation}
      data-slot="scroll-fade"
      ref={ref}
      style={{ maskImage: mask, WebkitMaskImage: mask, ...style }}
      {...props}
    />
  );
}

export { ScrollFade, type ScrollFadeProps };
