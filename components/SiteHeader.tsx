"use client";

import { usePathname } from "next/navigation";
import { isWrapped2026Path } from "@/components/nav-items";
import { ProgressiveBlur } from "@/components/ui/skiper-ui/progressive-blur";
import { WheelSidebarNav } from "@/components/WheelSidebarNav";
import { WrappedBanner } from "@/components/wrapped/wrapped-banner";
import { WrappedPageGlow } from "@/components/wrapped/wrapped-page-border";

export function SiteHeader() {
  const pathname = usePathname();

  // The 2026 Wrapped page is full-bleed art with its own chapter nav, so the
  // banner that advertises it and the wheel stay out of its way
  if (isWrapped2026Path(pathname)) {
    return null;
  }

  return (
    <>
      <div className="fixed top-6 left-1/2 z-[100] w-[calc(100%-2rem)] -translate-x-1/2 md:w-auto">
        <WrappedBanner placement="float" />
      </div>

      <WrappedPageGlow show={pathname === "/2025"} />

      <ProgressiveBlur
        blurAmount="6px"
        className="site-left-fade hidden lg:block"
        position="left"
        useThemeBackground
        width="180px"
        zIndex={40}
      />

      <WheelSidebarNav />
    </>
  );
}
