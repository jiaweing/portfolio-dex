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

function isShown(el: HTMLElement): boolean {
  const box = el.getBoundingClientRect();
  if (box.width === 0 || box.height === 0) return false;
  return el.checkVisibility
    ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    : getComputedStyle(el).visibility !== "hidden";
}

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
        // Only toasts a visitor can see: phones hide some of them
        const shown = toasts.filter(isShown);
        if (shown.length === 0) {
          setBottom(undefined);
          return;
        }
        const top = Math.min(
          ...shown.map((toast) => toast.getBoundingClientRect().top)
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
    // A toast that fades in or out changes no size, so its end counts too
    document.addEventListener("transitionend", measure, true);
    document.addEventListener("animationend", measure, true);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      changes.disconnect();
      window.removeEventListener("resize", measure);
      document.removeEventListener("transitionend", measure, true);
      document.removeEventListener("animationend", measure, true);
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
