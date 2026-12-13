"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import type * as React from "react";
import { createContext, useContext } from "react";
import {
  Drawer,
  DrawerBody,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  DrawerSwitchContent,
  DrawerSwitchTrigger,
  domProps,
  type SwitchTriggerProps,
  useDrawerMode,
  useOpenState,
} from "@/components/ui/drawer-switch";
import { cn } from "@/lib/utils";

/* A popover on tablet and desktop, a bottom drawer on phones (under 768px),
   with the same parts and props, like Credenza does for dialogs. Every
   popover on the site goes through here, so none of them floats on a phone
   where it would be cramped or hang off screen. */

type ChangeDetails = Parameters<
  NonNullable<PopoverPrimitive.Root.Props["onOpenChange"]>
>[1];

interface PopoverContextValue {
  mobile: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const PopoverContext = createContext<PopoverContextValue>({
  mobile: false,
  open: false,
  setOpen: () => undefined,
});

type PopoverProps = Omit<
  PopoverPrimitive.Root.Props,
  "open" | "defaultOpen" | "onOpenChange" | "children"
> & {
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, eventDetails?: ChangeDetails) => void;
};

function Popover({
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: PopoverProps) {
  const [isOpen, setOpen] = useOpenState(open, defaultOpen, onOpenChange);
  const mobile = useDrawerMode(isOpen);

  return (
    <PopoverContext.Provider value={{ mobile, open: isOpen, setOpen }}>
      {mobile ? (
        <Drawer onOpenChange={setOpen} open={isOpen}>
          {children}
        </Drawer>
      ) : (
        <PopoverPrimitive.Root
          data-slot="popover"
          {...props}
          onOpenChange={(next, details) => setOpen(next, details)}
          open={isOpen}
        >
          {children}
        </PopoverPrimitive.Root>
      )}
    </PopoverContext.Provider>
  );
}

function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
  const { mobile, open, setOpen } = useContext(PopoverContext);
  if (mobile) {
    return (
      <DrawerSwitchTrigger
        data-slot="popover-trigger"
        {...(props as SwitchTriggerProps)}
        onOpenChange={setOpen}
        open={open}
        popup="dialog"
      />
    );
  }
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  anchor,
  side = "bottom",
  sideOffset = 4,
  children,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    "align" | "alignOffset" | "anchor" | "side" | "sideOffset"
  >) {
  const { mobile } = useContext(PopoverContext);

  if (mobile) {
    const label = props["aria-label"];
    // Where the panel hangs means nothing in a drawer, so only the
    // content's look and its data and aria attributes carry over. The drawer
    // keeps its half-screen cap and the body scrolls inside it.
    return (
      <DrawerSwitchContent {...domProps(props)}>
        {label ? <DrawerTitle className="sr-only">{label}</DrawerTitle> : null}
        <DrawerBody
          className={cn(
            "scroll-fade-effect-y flex flex-col gap-4 p-4 text-popover-foreground text-sm",
            typeof className === "string" ? className : undefined,
            "w-full max-w-none"
          )}
          data-slot="popover-content"
        >
          {children as React.ReactNode}
        </DrawerBody>
      </DrawerSwitchContent>
    );
  }

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
        side={side}
        sideOffset={sideOffset}
      >
        <PopoverPrimitive.Popup
          className={cn(
            "t-pop z-50 flex w-72 origin-(--transform-origin) flex-col gap-4 rounded-3xl bg-popover p-4 text-popover-foreground text-sm shadow-lg outline-hidden ring-1 ring-foreground/5 dark:ring-foreground/10",
            className
          )}
          data-slot="popover-content"
          {...props}
        >
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-1 text-sm", className)}
      data-slot="popover-header"
      {...props}
    />
  );
}

function PopoverTitle({
  className,
  children,
  ...props
}: PopoverPrimitive.Title.Props) {
  const { mobile } = useContext(PopoverContext);
  if (mobile) {
    return (
      <DrawerTitle
        className={cn(
          "font-medium text-base",
          typeof className === "string" ? className : undefined
        )}
        data-slot="popover-title"
        {...domProps(props)}
      >
        {children as React.ReactNode}
      </DrawerTitle>
    );
  }
  return (
    <PopoverPrimitive.Title
      className={cn("font-medium text-base", className)}
      data-slot="popover-title"
      {...props}
    >
      {children}
    </PopoverPrimitive.Title>
  );
}

function PopoverDescription({
  className,
  children,
  ...props
}: PopoverPrimitive.Description.Props) {
  const { mobile } = useContext(PopoverContext);
  if (mobile) {
    return (
      <DrawerDescription
        className={cn(
          "text-muted-foreground",
          typeof className === "string" ? className : undefined
        )}
        data-slot="popover-description"
        {...domProps(props)}
      >
        {children as React.ReactNode}
      </DrawerDescription>
    );
  }
  return (
    <PopoverPrimitive.Description
      className={cn("text-muted-foreground", className)}
      data-slot="popover-description"
      {...props}
    >
      {children}
    </PopoverPrimitive.Description>
  );
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
};
