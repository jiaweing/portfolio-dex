"use client";

import type * as React from "react";
import { createContext, useContext, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

interface BaseProps {
  children: React.ReactNode;
}

interface RootCredenzaProps extends BaseProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface CredenzaProps extends BaseProps {
  className?: string;
  asChild?: true;
}

// The Dialog or Drawer choice the root made, shared with its parts
const CredenzaMobileContext = createContext<boolean | null>(null);

const useCredenzaMobile = () => {
  const latched = useContext(CredenzaMobileContext);
  const live = useIsMobile();
  return latched ?? live;
};

const Credenza = ({
  children,
  open,
  defaultOpen,
  onOpenChange,
}: RootCredenzaProps) => {
  const isMobile = useIsMobile();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(
    defaultOpen ?? false
  );
  const isOpen = open ?? uncontrolledOpen;
  // Latched while open, so rotating a phone or resizing past the breakpoint
  // never remounts an open form and loses what was typed
  const [latch, setLatch] = useState({ mobile: isMobile, open: isOpen });
  const mobile = isOpen && latch.open ? latch.mobile : isMobile;
  if (latch.open !== isOpen || latch.mobile !== mobile) {
    setLatch({ mobile, open: isOpen });
  }
  const handleOpenChange = (next: boolean) => {
    if (open === undefined) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };
  const Root = mobile ? Drawer : Dialog;

  return (
    <CredenzaMobileContext.Provider value={mobile}>
      <Root onOpenChange={handleOpenChange} open={isOpen}>
        {children}
      </Root>
    </CredenzaMobileContext.Provider>
  );
};

const CredenzaTrigger = ({
  className,
  children,
  asChild,
  ...props
}: CredenzaProps) => {
  const isDesktop = !useCredenzaMobile();

  if (isDesktop) {
    return (
      <DialogTrigger asChild={asChild} className={className} {...props}>
        {children}
      </DialogTrigger>
    );
  }

  return (
    <DrawerTrigger asChild={asChild} className={className} {...props}>
      {children}
    </DrawerTrigger>
  );
};

const CredenzaClose = ({ className, children, ...props }: CredenzaProps) => {
  const isDesktop = !useCredenzaMobile();
  const CredenzaClose = isDesktop ? DialogClose : DrawerClose;

  return (
    <CredenzaClose className={className} {...props}>
      {children}
    </CredenzaClose>
  );
};

const focusDrawer = (event: Event) => {
  (event.target as HTMLElement | null)?.focus?.();
};

const CredenzaContent = ({
  className,
  children,
  showCloseButton,
  ...props
}: CredenzaProps & {
  /** Desktop only: the drawer closes by dragging or tapping outside. */
  showCloseButton?: boolean;
}) => {
  const isDesktop = !useCredenzaMobile();

  return isDesktop ? (
    <DialogContent
      className={className}
      showCloseButton={showCloseButton}
      {...props}
    >
      {children}
    </DialogContent>
  ) : (
    // Above the site's fixed header and docks, like the dialogs these replace.
    // A CredenzaHeader and CredenzaFooter stay put; the CredenzaBody between
    // them scrolls inside the drawer's half-screen cap.
    <DrawerContent
      className="z-[240] outline-none"
      // Move focus into the drawer itself, not a field, so no keyboard pops up
      onOpenAutoFocus={focusDrawer}
      overlayClassName="z-[240]"
    >
      {children}
    </DrawerContent>
  );
};

const CredenzaDescription = ({
  className,
  children,
  ...props
}: CredenzaProps) => {
  const isDesktop = !useCredenzaMobile();
  const CredenzaDescription = isDesktop ? DialogDescription : DrawerDescription;

  return (
    <CredenzaDescription className={className} {...props}>
      {children}
    </CredenzaDescription>
  );
};

const CredenzaHeader = ({ className, children, ...props }: CredenzaProps) => {
  const isDesktop = !useCredenzaMobile();
  const CredenzaHeader = isDesktop ? DialogHeader : DrawerHeader;

  return (
    <CredenzaHeader className={className} {...props}>
      {children}
    </CredenzaHeader>
  );
};

const CredenzaTitle = ({ className, children, ...props }: CredenzaProps) => {
  const isDesktop = !useCredenzaMobile();
  const CredenzaTitle = isDesktop ? DialogTitle : DrawerTitle;

  return (
    <CredenzaTitle className={className} {...props}>
      {children}
    </CredenzaTitle>
  );
};

const CredenzaBody = ({ className, children, ...props }: CredenzaProps) => {
  const isDesktop = !useCredenzaMobile();

  return isDesktop ? (
    <div className={className} {...props}>
      {children}
    </div>
  ) : (
    <DrawerBody
      className={cn("scroll-fade-effect-y px-4 pb-4", className)}
      {...props}
    >
      {children}
    </DrawerBody>
  );
};

const CredenzaFooter = ({ className, children, ...props }: CredenzaProps) => {
  const isDesktop = !useCredenzaMobile();
  const CredenzaFooter = isDesktop ? DialogFooter : DrawerFooter;

  return (
    <CredenzaFooter className={className} {...props}>
      {children}
    </CredenzaFooter>
  );
};

export {
  focusDrawer,
  Credenza,
  CredenzaBody,
  CredenzaClose,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
};
