"use client";

import { usePathname } from "next/navigation";
import { isWrapped2026Path } from "@/components/nav-items";
import { cn } from "@/lib/utils";

export function LayoutWidthWrapper({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const isWidePage = pathname?.startsWith("/projects") || pathname === "/2025";
  const isFullWidthPage =
    pathname?.startsWith("/setup") || pathname === "/analytics";
  // The component docs need room for a sidebar. On large screens the left
  // padding is just enough for the content to clear the fixed wheel nav
  // (220px wide), less the margin the centred column already has.
  // The brand kit, the Skills page and the About page take the same column.
  const isDocsPage =
    pathname?.startsWith("/ui") ||
    pathname === "/skills" ||
    pathname === "/brand" ||
    pathname === "/about";

  // The 2026 Wrapped is a full-bleed update page with its own backdrop
  const isBleedPage = isWrapped2026Path(pathname);

  return (
    <div
      className={cn(
        "relative mx-auto",
        isBleedPage ? "pt-6" : "py-6 pb-20",
        isFullWidthPage || isBleedPage
          ? "max-w-none"
          : isDocsPage
            ? "max-w-[1100px] px-6 lg:pl-[max(1.5rem,calc(236px_-_max(0px,calc((100vw_-_1100px)_/_2))))]"
            : isWidePage
              ? "max-w-7xl px-6"
              : "max-w-2xl px-6",
        className
      )}
    >
      {children}
    </div>
  );
}
