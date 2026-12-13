"use client";

import { List } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { TocHeading } from "@/components/blog/TableOfContents";
import { TableOfContents } from "@/components/blog/TableOfContents";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useDrawerMode } from "@/components/ui/drawer-switch";

const TOAST = '[data-sileo-toast]:not([data-exiting="true"])';
const GAP = 12;

/* Toasts sit bottom right on phones and tablets, where this button is, and
   the open-source toast stays until it is dismissed. While a toast is up the
   button rides just above it, so a tap always reaches the button. Returns
   the button's distance from the bottom of the screen, or undefined for its
   own place. */
function useAboveToasts(): number | undefined {
  const [bottom, setBottom] = useState<number>();

  useEffect(() => {
    let frame = 0;
    // Each toast is watched once, as it grows and shrinks
    const watched = new Set<Element>();
    const sizes = new ResizeObserver(() => measure());
    function measure() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const toasts = [...document.querySelectorAll<HTMLElement>(TOAST)];
        for (const toast of watched) {
          if (!toasts.includes(toast as HTMLElement)) {
            sizes.unobserve(toast);
            watched.delete(toast);
          }
        }
        for (const toast of toasts) {
          if (!watched.has(toast)) {
            sizes.observe(toast);
            watched.add(toast);
          }
        }
        if (toasts.length === 0) {
          setBottom(undefined);
          return;
        }
        const top = Math.min(
          ...toasts.map((toast) => toast.getBoundingClientRect().top)
        );
        setBottom(Math.round(window.innerHeight - top + GAP));
      });
    }
    const changes = new MutationObserver(measure);
    changes.observe(document.body, {
      attributeFilter: ["data-exiting"],
      childList: true,
      subtree: true,
    });
    window.addEventListener("resize", measure);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      changes.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return bottom;
}

export function MobileTocSheet({ headings }: { headings: TocHeading[] }) {
  const [open, setOpen] = useState(false);
  const pendingId = useRef<string | null>(null);
  const aboveToasts = useAboveToasts();
  // A bottom drawer on a phone, a side sheet on a tablet
  const phone = useDrawerMode(open);

  useEffect(() => {
    if (!open && pendingId.current) {
      const id = pendingId.current;
      pendingId.current = null;
      window.history.replaceState(null, "", `#${id}`);
      const timer = setTimeout(() => {
        const el = document.getElementById(id);
        if (!el) {
          return;
        }
        const top = el.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top, behavior: "smooth" });
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [open]);

  return (
    <div
      className="fixed right-4 bottom-20 z-[200] transition-[bottom] duration-200 motion-reduce:transition-none xl:hidden"
      style={
        aboveToasts === undefined
          ? undefined
          : { bottom: Math.max(80, aboveToasts) }
      }
    >
      <Drawer
        direction={phone ? "bottom" : "right"}
        onOpenChange={setOpen}
        open={open}
      >
        <DrawerTrigger asChild>
          <button
            className="rounded-full border border-border bg-background p-4 shadow-lg backdrop-blur-sm"
            type="button"
          >
            <List className="h-6 w-6" />
            <span className="sr-only">Table of contents</span>
          </button>
        </DrawerTrigger>
        {/* Same layer as the site's other drawers, above the phone nav bar
            (z-60), so the card's bottom corners are never covered. The title
            stays put while the list scrolls under it. */}
        <DrawerContent
          className={phone ? "z-[240]" : "z-[240] w-72"}
          overlayClassName="z-[240]"
        >
          <DrawerHeader>
            <DrawerTitle>Contents</DrawerTitle>
          </DrawerHeader>
          <DrawerBody className="scroll-fade-effect-y px-4 pb-4">
            <TableOfContents
              alwaysExpanded
              headings={headings}
              onItemClick={(id) => {
                pendingId.current = id;
                setOpen(false);
              }}
            />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
