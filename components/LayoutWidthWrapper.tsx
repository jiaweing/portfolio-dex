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
  const isProjectsPage = pathname?.startsWith("/projects");
  const isWidePage = pathname === "/2025";
  // The setup pages set their own width and padding (app/setup/layout.tsx)
  const isFullWidthPage =
    pathname?.startsWith("/setup") || pathname === "/analytics";
  // Pages whose content would reach under the fixed wheel nav (220px wide,
  // 236px with a gap) get a left padding on large screens that is just
  // enough for the content to clear it, less the margin the centred column
  // already has. The component docs also need the room for their sidebar.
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
            : isProjectsPage
              ? "max-w-7xl px-6 lg:pl-[max(1.5rem,calc(236px_-_max(0px,calc((100vw_-_80rem)_/_2))))]"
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
