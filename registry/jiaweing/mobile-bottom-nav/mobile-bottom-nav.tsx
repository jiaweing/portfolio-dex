"use client";

import type {
  ComponentProps,
  CSSProperties,
  MouseEvent,
  ReactNode,
} from "react";

import { cn } from "@/lib/utils";

interface MobileNavItem {
  /** Shown under the icon, and read out by screen readers */
  label: string;
  /** Where it goes. It is also the link's key, so keep each one different. */
  href: string;
  /** Any icon, such as one from lucide-react */
  icon: ReactNode;
}

/** What a link is given. Pass every one of them on to your own link. */
interface MobileNavLinkProps {
  href: string;
  className: string;
  children: ReactNode;
  "aria-current"?: "page";
  "aria-label"?: string;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}

type MobileBottomNavProps = Omit<
  ComponentProps<"nav">,
  "children" | "onSelect"
> & {
  /** The links in the bar. With a centre button, half sit on each side. */
  items: MobileNavItem[];
  /** A round button that floats over the middle of the bar, such as Home */
  center?: MobileNavItem;
  /** The current path. The link it belongs to is marked as the page. */
  pathname?: string;
  /**
   * "fixed" sticks to the bottom of the screen. "absolute" sticks to the
   * bottom of the nearest positioned box. "static" sits in the flow.
   */
  position?: "fixed" | "absolute" | "static";
  /** Called on a press. Call event.preventDefault() to stay on the page. */
  onSelect?: (
    item: MobileNavItem,
    event: MouseEvent<HTMLAnchorElement>
  ) => void;
  /** Draws each link yourself, for example with your router's Link */
  renderLink?: (link: MobileNavLinkProps) => ReactNode;
};

const POSITION = {
  fixed: "fixed inset-x-0 bottom-0 z-50",
  absolute: "absolute inset-x-0 bottom-0 z-10",
  static: "relative",
};

/** A link is current on its own path and on anything under it */
function isCurrent(pathname: string | undefined, href: string) {
  if (!pathname) {
    return false;
  }
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({
  link,
  renderLink,
}: {
  link: MobileNavLinkProps;
  renderLink?: (link: MobileNavLinkProps) => ReactNode;
}) {
  if (renderLink) {
    return renderLink(link);
  }
  const { children, ...rest } = link;
  return <a {...rest}>{children}</a>;
}

/**
 * A tab bar for the bottom of a phone screen: a few links with an icon and
 * a small label, and an optional round button floating over the middle.
 * Fixed to the screen by default; `position` lets it live inside a box.
 */
function MobileBottomNav({
  items,
  center,
  pathname,
  position = "fixed",
  onSelect,
  renderLink,
  className,
  "aria-label": ariaLabel = "Main",
  ...props
}: MobileBottomNavProps) {
  // The centre button takes the middle column, so the links split round it
  const half = Math.ceil(items.length / 2);
  const before = center ? items.slice(0, half) : items;
  const after = center ? items.slice(half) : [];
  const columns = items.length + (center ? 1 : 0);

  const tab = (item: MobileNavItem) => {
    const current = isCurrent(pathname, item.href);
    return (
      <NavLink
        key={item.href}
        link={{
          href: item.href,
          "aria-current": current ? "page" : undefined,
          className: cn(
            "flex min-w-0 flex-col items-center gap-1 rounded-lg transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-4 [&_svg]:size-5",
            current ? "text-foreground" : "text-muted-foreground"
          ),
          onClick: (event) => onSelect?.(item, event),
          children: (
            <>
              {item.icon}
              <span className="max-w-full truncate text-[10px] leading-none">
                {item.label}
              </span>
            </>
          ),
        }}
        renderLink={renderLink}
      />
    );
  };

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(POSITION[position], className)}
      data-slot="mobile-bottom-nav"
      {...props}
    >
      <div
        className="relative grid grid-cols-[repeat(var(--tabs),minmax(0,1fr))] items-center bg-background/85 px-6 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.18)] backdrop-blur-md"
        style={{ "--tabs": Math.max(columns, 1) } as CSSProperties}
      >
        {before.map(tab)}
        {center ? (
          <>
            {/* An empty column under the floating button */}
            <div aria-hidden="true" />
            {after.map(tab)}
            <NavLink
              link={{
                href: center.href,
                "aria-current": isCurrent(pathname, center.href)
                  ? "page"
                  : undefined,
                "aria-label": center.label,
                className:
                  "absolute top-0 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-foreground text-background shadow-lg transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 active:scale-95 motion-reduce:transition-none [&_svg]:size-6",
                onClick: (event) => onSelect?.(center, event),
                children: center.icon,
              }}
              renderLink={renderLink}
            />
          </>
        ) : null}
      </div>
    </nav>
  );
}

export {
  MobileBottomNav,
  type MobileBottomNavProps,
  type MobileNavItem,
  type MobileNavLinkProps,
};
