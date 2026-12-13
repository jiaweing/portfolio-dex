import {
  BookOpen02Icon as BookOpen,
  Bookmark02Icon as Computer,
  FolderLibraryIcon,
  Globe02Icon,
  Home01Icon as HomeIcon,
  MagicWand01Icon,
  PuzzleIcon,
  SwatchIcon,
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
  { href: "/ui", icon: PuzzleIcon, label: "UI" },
  { href: "/skills", icon: MagicWand01Icon, label: "Skills" },
  { href: "/brand", icon: SwatchIcon, label: "Brand kit" },
];

// Home matches only itself; every other page also owns the paths under it
export function isNavItemActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** /2026 and its chapter share pages, /2026/<chapter>: one full-bleed page */
export function isWrapped2026Path(pathname: string | null): boolean {
  return pathname === "/2026" || pathname?.startsWith("/2026/") === true;
}
