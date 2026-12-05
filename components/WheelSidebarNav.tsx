"use client";

import { usePathname } from "next/navigation";
import { isNavItemActive, NAV_ITEMS } from "@/components/nav-items";
import { useSweepPush } from "@/components/page-transition/use-sweep-push";
import { useWheelTick } from "@/components/site-sounds/use-wheel-tick";
import { OptionWheel } from "@/components/ui/option-wheel";

const LABELS = NAV_ITEMS.map((item) => item.label);
const HOME_INDEX = NAV_ITEMS.findIndex((item) => item.href === "/");

function activeIndex(pathname: string) {
  return NAV_ITEMS.findIndex((item) => isNavItemActive(pathname, item.href));
}

// Scroll, drag or click the wheel to move between pages
export function WheelSidebarNav() {
  const pathname = usePathname();
  const push = useSweepPush();
  const current = activeIndex(pathname);
  const [nav, tick] = useWheelTick(current);

  return (
    <nav
      aria-label="Main"
      className="fixed top-1/2 left-0 z-[100] hidden h-[420px] w-[220px] -translate-y-1/2 lg:block"
      data-site-sounds="off"
      ref={nav}
    >
      <OptionWheel
        activeColor="var(--foreground)"
        blur={1}
        curve={1}
        defaultSelected={current === -1 ? HOME_INDEX : current}
        fade={0.22}
        fontSize={1.05}
        inset={36}
        items={LABELS}
        minOpacity={0.08}
        onChange={tick}
        onCommit={(index) => {
          const href = NAV_ITEMS[index]?.href;
          if (href && index !== activeIndex(window.location.pathname)) {
            push(href);
          }
        }}
        selected={current === -1 ? undefined : current}
        side="left"
        spacing={2.2}
        textColor="var(--muted-foreground)"
        tilt={9}
      />
    </nav>
  );
}
