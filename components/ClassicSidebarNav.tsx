"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NavHoverLabel } from "@/components/nav-hover-label";
import { isNavItemActive, NAV_ITEMS } from "@/components/nav-items";
import { shimmer } from "@/components/wrapped/shimmer";
import { WRAPPED_COLORS } from "@/components/wrapped/wrapped-colors";
import { cn } from "@/lib/utils";

// Original hover-to-expand icon rail. Kept around as an alternative to the wheel.
export function ClassicSidebarNav() {
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <header className="fixed top-1/2 left-6 z-[100] hidden -translate-y-1/2 lg:block">
      <nav
        className="flex flex-col items-start gap-8 rounded-3xl bg-transparent p-2 transition-all duration-300"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {NAV_ITEMS.map((item) => (
          <Link
            className={cn(
              "group flex items-center gap-3 rounded-full px-3 py-2 transition-all duration-300",
              isNavItemActive(pathname, item.href)
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
            href={item.href}
            key={item.href}
          >
            <item.icon className="size-5 shrink-0" strokeWidth={3} />
            <NavHoverLabel show={isHovered}>
              {item.label === "2025 Wrapped!" ? (
                <motion.span {...shimmer(WRAPPED_COLORS)}>
                  {item.label}
                </motion.span>
              ) : (
                item.label
              )}
            </NavHoverLabel>
          </Link>
        ))}
      </nav>
    </header>
  );
}
