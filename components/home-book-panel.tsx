"use client";

import { XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/* The passport and the guestbook on the home page. No card, no fill and
   no words beside them: each shut book lies straight on the page at a
   tilt, the way the photos do. Pressing a book lifts it off the page into
   a window of its own, where it swings open, so the home page never has
   to hold a whole open book. On the home page the books lie among the
   ventures, and are picked up and moved like them: the venture deck's
   hand (projects/drag-item.tsx) holds each book, so it stays where it is
   let go and a drag never opens it. */

export function HomeBookSpot({
  id,
  title,
  cover,
  openLabel,
  onOpen,
  tilt = "left",
  className,
}: {
  /** The anchor the book answers to, such as "passport" */
  id: string;
  /** The book's name, for screen readers only: the cover says the rest */
  title: string;
  /** The book's front cover, drawn to fill its box */
  cover: ReactNode;
  openLabel: string;
  onOpen: () => void;
  tilt?: "left" | "right";
  className?: string;
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn("home-book-spot home-slot-book scroll-mt-24", className)}
      data-tilt={tilt}
      id={id}
    >
      <h3 className="sr-only" id={`${id}-title`}>
        {title}
      </h3>
      {/* The shut book: a block of pages under the cover */}
      <button
        aria-label={openLabel}
        className="home-book-cover cursor-pointer outline-none"
        onClick={onOpen}
        type="button"
      >
        <span className="home-book-cover-pages" />
        <span className="home-book-cover-face">{cover}</span>
      </button>
    </section>
  );
}

/** The book on its own over a dark veil: no panel and no heading on show.
    The name and the hint stay for screen readers only. A close button sits
    in the top right corner of the screen, and a press on the bare veil
    shuts the book too. Anything to do with the book, such as signing the
    guestbook, sits as plain buttons under it. */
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
      <DialogPortal>
        <DialogOverlay className="home-book-veil z-[150] bg-black/80" />
        <DialogPrimitive.Content
          className={cn(
            "home-book home-book-window t-modal fixed inset-0 z-[150] flex flex-col items-center overflow-y-auto overflow-x-hidden px-2 pt-16 pb-8 outline-none sm:px-8",
            className
          )}
          data-lenis-prevent
          onPointerDown={(event) => {
            // Only a press on the bare veil, not on the book or a button
            if (event.target === event.currentTarget) {
              onOpenChange(false);
            }
          }}
        >
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <DialogDescription aria-live="polite" className="sr-only">
            {description}
          </DialogDescription>
          <div className="my-auto flex w-full max-w-[64rem] flex-col gap-4">
            {children}
            {actions && (
              <div className="flex min-h-9 flex-wrap items-center justify-center gap-2">
                {actions}
              </div>
            )}
          </div>
          <DialogClose asChild>
            <Button
              className="home-book-close fixed top-3 right-3 z-10 sm:top-5 sm:right-5"
              size="icon"
              variant="secondary"
            >
              <XIcon />
              <span className="sr-only">Close</span>
            </Button>
          </DialogClose>
        </DialogPrimitive.Content>
      </DialogPortal>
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
