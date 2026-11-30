"use client";

import { motion } from "framer-motion";
import { Menu01Icon as Menu } from "hugeicons-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { type ComponentProps, type ReactNode, useState } from "react";
import { shimmer } from "@/components/wrapped/shimmer";
import { WRAPPED_COLORS } from "@/components/wrapped/wrapped-colors";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "./ui/drawer";
import { ProgressiveBlur } from "./ui/skiper-ui/progressive-blur";

const MENU_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Writing" },
  { href: "/projects", label: "Projects" },
  { href: "/setup", label: "Setup" },
  { href: "/books", label: "Books" },
];

const THEMES = [
  { theme: "light", label: "Light" },
  { theme: "dark", label: "Dark" },
  { theme: "system", label: "System" },
];

interface MobileNavProps {
  className?: string;
}

export function MobileNav({ className }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();
  const { setTheme } = useTheme();

  if (!isMobile) {
    return null;
  }

  return (
    <>
      {/* Floating Menu Button - Bottom Right */}
      <div className={`fixed right-6 bottom-6 z-[100] lg:hidden ${className}`}>
        <Drawer onOpenChange={setOpen} open={open}>
          <DrawerTrigger asChild>
            <Button
              className="inset-shadow-2xs h-14 w-14 rounded-full border border-white/10 bg-background/20 shadow-2xl ring-0.5 backdrop-blur-xl transition-all duration-200 hover:bg-background/30"
              size="icon"
            >
              <Menu className="size-6 text-foreground" />
              <span className="sr-only">Toggle Menu</span>
            </Button>
          </DrawerTrigger>
          <DrawerContent className="max-h-[100vh]">
            <ProgressiveBlur
              blurAmount="50px"
              className="z-10 rounded-t-4xl"
              height="50px"
              position="top"
              useThemeBackground
            />
            <div className="flex flex-col gap-12 overflow-auto px-6 py-6 pb-20">
              <MenuSection title="Menu">
                <MobileLink href="/2026" onOpenChange={setOpen}>
                  <span className="flex items-center gap-3">
                    <motion.span {...shimmer(WRAPPED_COLORS)}>
                      2026 Wrapped!
                    </motion.span>
                  </span>
                </MobileLink>
                {MENU_LINKS.map(({ href, label }) => (
                  <MobileLink href={href} key={href} onOpenChange={setOpen}>
                    {label}
                  </MobileLink>
                ))}
              </MenuSection>

              <MenuSection title="Theme">
                {THEMES.map(({ theme, label }) => (
                  <MobileLink
                    href="#"
                    key={theme}
                    onClick={() => setTheme(theme)}
                    onOpenChange={setOpen}
                  >
                    {label}
                  </MobileLink>
                ))}
              </MenuSection>
            </div>
            <ProgressiveBlur
              blurAmount="50px"
              className="z-10 rounded-b-4xl"
              height="100px"
              position="bottom"
              useThemeBackground
            />
          </DrawerContent>
        </Drawer>
      </div>
    </>
  );
}

function MenuSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="font-medium text-muted-foreground text-sm">{title}</div>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

// Closes the drawer on click; a caller's own onClick replaces that
function MobileLink({
  href,
  onOpenChange,
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & {
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      className={cn("font-medium text-2xl", className)}
      href={href}
      onClick={() => onOpenChange?.(false)}
      {...props}
    >
      {children}
    </Link>
  );
}
