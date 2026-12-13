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

export function MobileTocSheet({ headings }: { headings: TocHeading[] }) {
  const [open, setOpen] = useState(false);
  const pendingId = useRef<string | null>(null);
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
    <div className="fixed right-4 bottom-20 z-[200] xl:hidden">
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
