"use client";

import { useRender } from "@base-ui/react/use-render";
import type * as React from "react";
import { useState } from "react";
import { DrawerContent } from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

/* What Credenza, the popover and DropDrawer share: on a phone (under 768px)
   each opens as a bottom drawer, on a tablet or desktop as itself. */

/** Whether to show the phone drawer. Latched while open, so rotating a
    phone or resizing past the breakpoint never swaps an open popup for the
    other kind and loses what was typed in it. */
export function useDrawerMode(open: boolean) {
  const isMobile = useIsMobile();
  const [latch, setLatch] = useState({ mobile: isMobile, open });
  const mobile = open && latch.open ? latch.mobile : isMobile;
  if (latch.open !== open || latch.mobile !== mobile) {
    setLatch({ mobile, open });
  }
  return mobile;
}

/** Open state that works whether the caller controls it or not */
export function useOpenState<Details = undefined>(
  open: boolean | undefined,
  defaultOpen: boolean | undefined,
  onOpenChange: ((open: boolean, details?: Details) => void) | undefined
) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(
    defaultOpen ?? false
  );
  const isOpen = open ?? uncontrolledOpen;
  const setOpen = (next: boolean, details?: Details) => {
    if (open === undefined) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next, details);
  };
  return [isOpen, setOpen] as const;
}

/** Keeps only the props a plain element can take (data-*, aria-*, id), so a
    desktop popup's own props never reach the drawer's DOM */
export function domProps(props: object) {
  return Object.fromEntries(
    Object.entries(props).filter(
      ([key]) =>
        key.startsWith("data-") || key.startsWith("aria-") || key === "id"
    )
  ) as { id?: string };
}

/** Moves focus into the drawer itself, not a field, so no keyboard pops up */
export const focusDrawer = (event: Event) => {
  (event.target as HTMLElement | null)?.focus?.();
};

/** The phone drawer every switching popup opens: above the site's fixed
    header and docks (z 240, like the dialogs), capped at half the screen by
    DrawerContent, with a DrawerBody inside that scrolls */
export function DrawerSwitchContent({
  className,
  ...props
}: React.ComponentProps<typeof DrawerContent>) {
  return (
    <DrawerContent
      className={cn("z-[240] outline-none", className)}
      onOpenAutoFocus={focusDrawer}
      overlayClassName="z-[240]"
      {...props}
    />
  );
}

// A type, not an interface: useRender needs it to fit Record<string, unknown>
// biome-ignore lint/style/useConsistentTypeDefinitions: see above
type TriggerState = { open: boolean; disabled: boolean };

/** The trigger props base-ui's Popover and Menu triggers take */
export type SwitchTriggerProps = Omit<
  React.ComponentPropsWithRef<"button">,
  "className" | "style"
> & {
  className?: string | ((state: TriggerState) => string | undefined);
  style?:
    | React.CSSProperties
    | ((state: TriggerState) => React.CSSProperties | undefined);
  render?: useRender.ComponentProps<"button", TriggerState>["render"];
  nativeButton?: boolean;
  /* base-ui only: hover opening has no meaning on a touch screen */
  openOnHover?: boolean;
  delay?: number;
  closeDelay?: number;
  handle?: unknown;
  payload?: unknown;
};

/** The phone's trigger: the same element and look as the desktop trigger
    (base-ui's render prop works the same way), and a tap toggles the
    drawer. Plain click, so it opens on touch with no hover step. */
export function DrawerSwitchTrigger({
  open,
  onOpenChange,
  popup,
  className,
  style,
  render,
  nativeButton,
  disabled,
  onClick,
  openOnHover: _openOnHover,
  delay: _delay,
  closeDelay: _closeDelay,
  handle: _handle,
  payload: _payload,
  ref,
  ...props
}: SwitchTriggerProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  popup: "dialog" | "menu";
}) {
  const state: TriggerState = { open, disabled: Boolean(disabled) };
  return useRender({
    defaultTagName: "button",
    render,
    state,
    ref,
    props: {
      ...props,
      type: nativeButton === false ? undefined : "button",
      disabled,
      "aria-haspopup": popup,
      "aria-expanded": open,
      "data-popup-open": open ? "" : undefined,
      className: typeof className === "function" ? className(state) : className,
      style: typeof style === "function" ? style(state) : style,
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          onOpenChange(!open);
        }
      },
    },
  });
}
