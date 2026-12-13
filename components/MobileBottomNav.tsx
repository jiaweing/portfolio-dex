"use client";

import {
  BookOpen,
  FolderGit2,
  Home,
  type LucideIcon,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
}

const LEFT_ITEMS: NavItem[] = [
  { name: "Writing", href: "/blog", icon: BookOpen },
  { name: "Projects", href: "/projects", icon: FolderGit2 },
];

const RIGHT_ITEMS: NavItem[] = [
  { name: "Books", href: "/books", icon: BookOpen },
  { name: "About", href: "/about", icon: User },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function navLink(item: NavItem) {
    const Icon = item.icon;
    const active = isActive(item.href);
    return (
      <Link
        aria-current={active ? "page" : undefined}
        className={`flex flex-col items-center gap-1 duration-150 hover:text-accent-foreground ${active ? "text-foreground" : "text-muted-foreground"}`}
        data-site-chrome="mobile-nav-item"
        href={item.href}
        key={item.name}
      >
        <Icon className="h-5 w-5" />
        <span className="text-[10px]">{item.name}</span>
      </Link>
    );
  }

  return (
    <div className="lg:hidden">
      <nav
        className="fixed bottom-0 z-[60] w-full"
        data-site-chrome="mobile-nav"
      >
        {/* A solid bar, so the page never shows through under the links */}
        <div
          className="relative grid items-center bg-background px-6 pt-3 pb-6"
          data-site-chrome="mobile-nav-row"
          style={{
            gridTemplateColumns: `repeat(${LEFT_ITEMS.length + RIGHT_ITEMS.length + 1}, minmax(0, 1fr))`,
          }}
        >
          {LEFT_ITEMS.map(navLink)}

          {/* Center placeholder */}
          <div aria-hidden="true" />

          {RIGHT_ITEMS.map(navLink)}

          {/* Floating center home button */}
          <Link
            aria-label="Home"
            className="absolute top-0 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-foreground text-background shadow-lg duration-150 active:scale-95"
            data-site-chrome="mobile-nav-home"
            href="/"
          >
            <Home className="h-6 w-6" />
          </Link>
        </div>
      </nav>
    </div>
  );
}
