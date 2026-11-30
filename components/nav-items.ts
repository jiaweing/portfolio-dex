import {
  BookEditIcon,
  BookOpen02Icon as BookOpen,
  Bookmark02Icon as Computer,
  FolderLibraryIcon,
  Globe02Icon,
  Home01Icon as HomeIcon,
  PuzzleIcon,
  UserSquareIcon,
} from "hugeicons-react";
import { WrappedGiftIcon } from "@/components/wrapped/wrapped-gift-icon";

export const NAV_ITEMS = [
  { href: "/2026", icon: WrappedGiftIcon, label: "2026 Wrapped!" },
  { href: "/", icon: HomeIcon, label: "Home" },
  { href: "/about", icon: UserSquareIcon, label: "About" },
  { href: "/blog", icon: BookOpen, label: "Writing" },
  { href: "/projects", icon: Globe02Icon, label: "Projects" },

  { href: "/books", icon: FolderLibraryIcon, label: "Books" },
  { href: "/setup", icon: Computer, label: "Setup" },
  { href: "/components", icon: PuzzleIcon, label: "Components" },
  { href: "/guestbook", icon: BookEditIcon, label: "Guestbook" },
];

// Home matches only itself; every other page also owns the paths under it
export function isNavItemActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
