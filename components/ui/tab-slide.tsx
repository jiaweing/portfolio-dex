"use client";

import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
  useState,
} from "react";
import type { TabSlide } from "@/hooks/use-tab-slide";
import { cn } from "@/lib/utils";

/* The parts of sliding tabs (hooks/use-tab-slide.ts). The bar around the tabs
   has position: relative and a TabMark as its first child; each tab has
   data-tab. While things move the bar has data-sliding: the mark shows then,
   and the active tab gives up its own fill. */

const CameSliding = createContext(false);

/** Whether the pane around this came in with a slide. It moves as a whole
    then, so what is in it does not fade or rise into place by itself. */
export const useCameSliding = () => useContext(CameSliding);

type Beside = Pick<TabSlide, "beside">;

/** The fill of the active tab, on its way from one tab to another. Give it
    the looks the active tab has at rest. */
export function TabMark({
  slide,
  className,
}: {
  slide: Pick<TabSlide, "mark">;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute hidden [[data-sliding]>&]:block",
        className
      )}
      data-slot="tab-mark"
      ref={slide.mark}
    />
  );
}

/** What the panes slide in. On a phone, give it negative side margins and the
    same padding, so a pane leaves at the edge of the screen or card. */
export function SlideFrame({
  slide,
  className,
  trackClassName,
  children,
  ...props
}: Omit<ComponentProps<"div">, "ref"> & {
  slide: Pick<TabSlide, "frame">;
  trackClassName?: string;
}) {
  return (
    <div
      className={cn(
        "scroll-mt-28 max-md:[touch-action:pan-y_pinch-zoom]",
        className
      )}
      data-slot="slide-frame"
      {...props}
      ref={slide.frame}
    >
      <div className={trackClassName}>{children}</div>
    </div>
  );
}

function useCame({ beside }: Beside) {
  const [came] = useState(() => beside !== null);
  return came;
}

/** The content of one tab. Only on the page while `slide.shows(tab)`. */
export function SlidePane({
  slide,
  tab,
  children,
  ...props
}: ComponentProps<"div"> & { slide: Beside; tab: string }) {
  const came = useCame(slide);
  return (
    <div data-came={came || undefined} data-pane={tab} {...props}>
      <CameSliding value={came}>{children}</CameSliding>
    </div>
  );
}

/** For a pane that another component draws: the same, without its own box */
export function SlidePaneBody({
  slide,
  children,
}: {
  slide: Beside;
  children: ReactNode;
}) {
  const came = useCame(slide);
  return (
    <div className="contents" data-came={came || undefined}>
      <CameSliding value={came}>{children}</CameSliding>
    </div>
  );
}
