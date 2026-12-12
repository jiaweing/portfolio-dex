"use client";

import type * as React from "react";
import { useEffect } from "react";
import { Drawer as DrawerPrimitive } from "vaul";

import { cn } from "@/lib/utils";

function Drawer({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />;
}

function DrawerTrigger({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerPortal({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />;
}

function DrawerClose({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

function DrawerOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      className={cn(
        "data-open:fade-in-0 data-closed:fade-out-0 fixed inset-0 z-50 bg-black/30 data-closed:animate-out data-open:animate-in supports-backdrop-filter:backdrop-blur-sm",
        className
      )}
      data-slot="drawer-overlay"
      {...props}
    />
  );
}

/* Marks <html> with drawer-open while any drawer is up, so page chrome (the
   live stream float) can step aside with a plain class rule. A
   body:has([data-vaul-drawer]) rule did the same, but made every change
   anywhere on the page restyle the whole document. */
let openDrawers = 0;
/* Rendered inside the drawer's content, which only mounts while it is open */
function DrawerOpenMark() {
  useEffect(() => {
    openDrawers++;
    document.documentElement.classList.add("drawer-open");
    return () => {
      openDrawers--;
      if (openDrawers === 0) {
        document.documentElement.classList.remove("drawer-open");
      }
    };
  }, []);
  return null;
}

/* Every drawer floats as a card: --drawer-gap (8px on phones, 12px from md
   up, set in app/styles/colors.css) away from each screen edge it would
   otherwise touch, plus the safe area, with all four corners at
   --drawer-radius. The element itself is the card, so a
   drawer that scrolls keeps its background and clips to its corners.
   --initial-transform is vaul's slide distance: the card's own size plus the
   gap, so it starts and ends fully off screen. Vaul paints an ::after in the
   drawer's background past its edge (cover for an overscroll pull); on a
   floating card that would bridge the gap to the screen edge, so it is off.
   A bottom drawer is never taller than half the screen
   (--drawer-max-height, in app/styles/colors.css). A side drawer, left or
   right, runs the full height of its side. The handle, a DrawerHeader and
   a DrawerFooter stay put while a DrawerBody between them scrolls. A drawer
   with no DrawerBody scrolls as a whole, so nothing in it is ever out of
   reach. */
const drawerCard =
  "group/drawer-content fixed z-50 flex h-auto flex-col overflow-y-auto overscroll-contain rounded-(--drawer-radius) border border-border bg-popover p-2 text-sm shadow-xl after:hidden";
const drawerSides = {
  bottom:
    "data-[vaul-drawer-direction=bottom]:inset-x-(--drawer-gap) data-[vaul-drawer-direction=bottom]:bottom-[calc(var(--drawer-gap)_+_env(safe-area-inset-bottom))] data-[vaul-drawer-direction=bottom]:max-h-(--drawer-max-height) data-[vaul-drawer-direction=bottom]:[--initial-transform:calc(100%_+_var(--drawer-gap)_+_env(safe-area-inset-bottom))]",
  top: "data-[vaul-drawer-direction=top]:inset-x-(--drawer-gap) data-[vaul-drawer-direction=top]:top-[calc(var(--drawer-gap)_+_env(safe-area-inset-top))] data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:[--initial-transform:calc(100%_+_var(--drawer-gap)_+_env(safe-area-inset-top))]",
  left: "data-[vaul-drawer-direction=left]:top-[calc(var(--drawer-gap)_+_env(safe-area-inset-top))] data-[vaul-drawer-direction=left]:bottom-[calc(var(--drawer-gap)_+_env(safe-area-inset-bottom))] data-[vaul-drawer-direction=left]:left-(--drawer-gap) data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:sm:max-w-sm data-[vaul-drawer-direction=left]:[--initial-transform:calc(100%_+_var(--drawer-gap))]",
  right:
    "data-[vaul-drawer-direction=right]:top-[calc(var(--drawer-gap)_+_env(safe-area-inset-top))] data-[vaul-drawer-direction=right]:right-(--drawer-gap) data-[vaul-drawer-direction=right]:bottom-[calc(var(--drawer-gap)_+_env(safe-area-inset-bottom))] data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:sm:max-w-sm data-[vaul-drawer-direction=right]:[--initial-transform:calc(100%_+_var(--drawer-gap))]",
};

function DrawerContent({
  className,
  overlayClassName,
  children,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content> & {
  overlayClassName?: string;
}) {
  return (
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay className={overlayClassName} />
      <DrawerPrimitive.Content
        className={cn(
          drawerCard,
          drawerSides.bottom,
          drawerSides.top,
          drawerSides.left,
          drawerSides.right,
          className
        )}
        data-slot="drawer-content"
        {...props}
      >
        <DrawerOpenMark />
        <div
          className="mx-auto mt-4 hidden h-1.5 w-[100px] shrink-0 rounded-full bg-muted group-data-[vaul-drawer-direction=bottom]/drawer-content:block"
          data-slot="drawer-handle"
        />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  );
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-col gap-0.5 p-4 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center md:gap-1.5 md:text-left",
        className
      )}
      data-slot="drawer-header"
      {...props}
    />
  );
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mt-auto flex shrink-0 flex-col gap-2 p-4", className)}
      data-slot="drawer-footer"
      {...props}
    />
  );
}

/* The part of a drawer that scrolls, between a header and a footer that
   stay put */
function DrawerBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain",
        className
      )}
      data-slot="drawer-body"
      {...props}
    />
  );
}

function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      className={cn(
        "font-heading font-medium text-base text-foreground",
        className
      )}
      data-slot="drawer-title"
      {...props}
    />
  );
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      className={cn("text-muted-foreground text-sm", className)}
      data-slot="drawer-description"
      {...props}
    />
  );
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};
