"use client";

import { type ReactNode, useCallback, useEffect, useState } from "react";
import { SeasonalCardAccent } from "@/components/SeasonalCardAccent";
import type { SnowLook } from "@/components/SeasonalSnow";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/* The passport and the guestbook on the home page: two tiles that carry on
   straight from the At a glance grid, in its fill, its type and its
   corners, with the shut book lying on each one at a tilt. Pressing a tile
   lifts the book off the page into a window of its own, where it swings
   open, so the home page never has to hold a whole open book. */

export function HomeBookTile({
  id,
  icon,
  caption,
  children,
  actions,
  cover,
  openLabel,
  onOpen,
  tilt = "right",
  snow = "cap",
  className,
}: {
  /** The anchor the tile answers to, such as "passport" */
  id: string;
  icon: ReactNode;
  /** The tile's small heading, at the top like every glance tile */
  caption: ReactNode;
  /** The numbers and words at the foot of the tile */
  children: ReactNode;
  /** Buttons of their own, which sit over the press that opens the book */
  actions?: ReactNode;
  /** The book's front cover, drawn to fill its box */
  cover: ReactNode;
  openLabel: string;
  onOpen: () => void;
  tilt?: "left" | "right";
  snow?: SnowLook;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn(
        "home-book-tile home-slot-book glance-tile group relative flex scroll-mt-24 flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-muted/30 p-5 transition-colors hover:bg-muted/50",
        className
      )}
      data-tilt={tilt}
      id={id}
    >
      <SeasonalCardAccent className="z-0" snow={snow} />
      <h3
        className="glance-quiet relative z-[1] flex items-center gap-1.5 text-muted-foreground"
        id={`${id}-title`}
      >
        <span className="glance-icon flex">{icon}</span>
        <span className="flex items-center gap-1 font-normal text-xs">
          {caption}
        </span>
      </h3>
      {/* No z-index here: it would trap the actions under the button that
          covers the tile, and they need to sit above it */}
      <div className="relative max-w-[55%]">
        {children}
        {actions && (
          <div className="relative z-[3] mt-4 flex flex-wrap items-center gap-2">
            {actions}
          </div>
        )}
      </div>
      {/* The shut book, lying on the tile: a block of pages under the cover */}
      <div aria-hidden="true" className="home-book-cover">
        <span className="home-book-cover-pages" />
        <span className="home-book-cover-face">{cover}</span>
      </div>
      {/* The whole tile opens the book */}
      <button
        aria-label={openLabel}
        className="absolute inset-0 z-[2] cursor-pointer rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onOpen}
        type="button"
      />
    </section>
  );
}

/** A number in the At a glance face, with its label under it */
export function HomeBookFigure({
  value,
  label,
}: {
  value: ReactNode;
  label: string;
}) {
  return (
    <div className="flex flex-col">
      <span className="glance-loud font-semibold text-4xl text-foreground leading-none md:text-5xl">
        {value}
      </span>
      <span className="glance-quiet mt-2 text-muted-foreground text-sm">
        {label}
      </span>
    </div>
  );
}

/** The window the book opens in, with its name and anything to do with it */
export function HomeBookDialog({
  open,
  onOpenChange,
  title,
  description,
  actions,
  children,
  className,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent
        className={cn(
          "home-book max-h-[calc(100dvh-1rem)] w-[min(68rem,calc(100%-1rem))] max-w-none gap-3 overflow-y-auto overflow-x-hidden bg-background p-4 sm:max-w-none sm:p-7",
          className
        )}
      >
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pr-10">
          <div className="space-y-1">
            <DialogTitle className="flex items-center gap-1.5 font-semibold text-base">
              {title}
            </DialogTitle>
            <DialogDescription aria-live="polite">
              {description}
            </DialogDescription>
          </div>
          {actions && (
            <div className="flex min-h-9 flex-wrap items-center gap-2">
              {actions}
            </div>
          )}
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}

/** Whether a book's window is open. A visit that lands on its anchor, such
    as /#guestbook from the room or an old /guestbook link, opens it at
    once; shutting it takes the anchor back off the address. */
export function useBookWindow(id: string) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const check = () => {
      if (window.location.hash === `#${id}`) {
        setOpen(true);
      }
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, [id]);
  const change = useCallback(
    (next: boolean) => {
      setOpen(next);
      if (!next && window.location.hash === `#${id}`) {
        window.history.replaceState(
          window.history.state,
          "",
          window.location.pathname + window.location.search
        );
      }
    },
    [id]
  );
  return [open, change] as const;
}

/** Calls `then` once the window has had time to settle in, so the book
    swings open in front of the reader rather than during the fade */
export function useWhenShown(open: boolean, then: () => void) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: only the opening counts, not a new `then` on every render
  useEffect(() => {
    if (!open) {
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wait = window.setTimeout(then, reduce.matches ? 0 : 380);
    return () => window.clearTimeout(wait);
  }, [open]);
}
