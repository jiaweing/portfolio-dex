"use client";

import { motion } from "framer-motion";
import { XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Leader } from "@/components/home-list";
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

/* The passport and the guestbook on the home page. No card and no fill:
   each shut book lies straight on the page at a tilt, the way the photos
   do, with a few plain lines beside it set like the lists below. Pressing
   a book lifts it off the page into a window of its own, where it swings
   open, so the home page never has to hold a whole open book. With a
   mouse a book can be picked up and dragged about; it springs back. */

/** Whether the pointer is a mouse. A finger on a book has to scroll the
    page, so only a mouse may drag it. */
function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const read = () => setFine(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);
  return fine;
}

export function HomeBookSpot({
  id,
  title,
  children,
  cover,
  openLabel,
  onOpen,
  tilt = "left",
  className,
}: {
  /** The anchor the book answers to, such as "passport" */
  id: string;
  /** The book's small label, set like the labels over the lists */
  title: ReactNode;
  /** The lines beside the book */
  children: ReactNode;
  /** The book's front cover, drawn to fill its box */
  cover: ReactNode;
  openLabel: string;
  onOpen: () => void;
  tilt?: "left" | "right";
  className?: string;
}) {
  const canDrag = useFinePointer();
  // A drag ends in a click too; that one must not open the book
  const dragged = useRef(false);
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn(
        "home-book-spot home-slot-book flex scroll-mt-24 flex-col gap-5 md:flex-row md:items-center md:gap-6",
        className
      )}
      data-tilt={tilt}
      id={id}
    >
      {/* The shut book: a block of pages under the cover */}
      <motion.button
        aria-label={openLabel}
        className="home-book-cover cursor-pointer outline-none"
        drag={canDrag}
        dragElastic={1}
        dragSnapToOrigin
        dragTransition={{ bounceStiffness: 260, bounceDamping: 22 }}
        onClick={() => {
          if (dragged.current) {
            return;
          }
          onOpen();
        }}
        onDragEnd={() => {
          window.setTimeout(() => {
            dragged.current = false;
          }, 80);
        }}
        onDragStart={() => {
          dragged.current = true;
        }}
        type="button"
        whileDrag={{ scale: 1.08, zIndex: 40 }}
      >
        <span className="home-book-cover-pages" />
        <span className="home-book-cover-face">{cover}</span>
      </motion.button>
      <div className="min-w-0 flex-1 text-sm leading-relaxed">
        <h3
          className="mb-2 flex items-center gap-1.5 font-medium text-muted-foreground"
          id={`${id}-title`}
        >
          {title}
        </h3>
        {children}
      </div>
    </section>
  );
}

/** A line beside a book, set like a row of the lists: its name, a dotted
    line, then its value */
export function HomeBookRow({
  name,
  value,
}: {
  name: string;
  value: ReactNode;
}) {
  return (
    <p className="group flex items-center gap-2.5 py-0.5">
      <span className="font-medium text-foreground">{name}</span>
      <Leader />
      <span className="text-muted-foreground tabular-nums">{value}</span>
    </p>
  );
}

/** What there is to do with a book, as a plain link under its lines */
export function HomeBookLink({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      className="mt-2 cursor-pointer text-muted-foreground underline-offset-4 outline-none transition-colors hover:text-foreground focus-visible:underline"
      onClick={onClick}
      type="button"
    >
      {children}{" "}
      <span aria-hidden="true" className="t-learn-arrow">
        →
      </span>
    </button>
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
