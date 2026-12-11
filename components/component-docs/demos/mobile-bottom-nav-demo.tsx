"use client";

import { BookOpen, BookText, FolderGit2, Home, User } from "lucide-react";
import { useState } from "react";
import {
  MobileBottomNav,
  type MobileNavItem,
} from "@/registry/jiaweing/mobile-bottom-nav/mobile-bottom-nav";

// The same five places as this site's own bar on a phone
const ITEMS: MobileNavItem[] = [
  { label: "Writing", href: "/blog", icon: <BookOpen /> },
  { label: "Projects", href: "/projects", icon: <FolderGit2 /> },
  { label: "Books", href: "/books", icon: <BookText /> },
  { label: "About", href: "/about", icon: <User /> },
];

const HOME: MobileNavItem = { label: "Home", href: "/", icon: <Home /> };

const PAGES: Record<
  string,
  { title: string; line: string; tint: string; rows: string[] }
> = {
  "/": {
    title: "Home",
    line: "What I'm working on",
    tint: "bg-amber-400",
    rows: ["amajor.ai", "ryu", "supply.tf", "updatenight.com"],
  },
  "/blog": {
    title: "Writing",
    line: "Blog posts",
    tint: "bg-sky-400",
    rows: [
      "Simple is a feature",
      "The real AI moat is taste",
      "Open source is distribution",
      "Startups are made of people",
    ],
  },
  "/projects": {
    title: "Projects",
    line: "Things I've built",
    tint: "bg-emerald-400",
    rows: ["Ryu", "Orchard", "Update Night", "titan.tf"],
  },
  "/books": {
    title: "Books",
    line: "What I've read",
    tint: "bg-rose-400",
    rows: [
      "Rich Dad Poor Dad",
      "Zero to One",
      "Thinking, Fast and Slow",
      "The Psychology of Money",
    ],
  },
  "/about": {
    title: "About",
    line: "Who I am",
    tint: "bg-violet-400",
    rows: [
      "CEO at amajor.ai",
      "Co-Founder of ryu",
      "Founder of supply.tf",
      "Host of Update Night",
    ],
  },
};

export default function MobileBottomNavDemo() {
  const [pathname, setPathname] = useState("/blog");
  const page = PAGES[pathname] ?? PAGES["/"];

  return (
    // A phone sized box. The bar sticks to its bottom, not to the screen.
    <div className="relative h-[440px] w-full max-w-[300px] overflow-hidden rounded-[2rem] bg-background shadow-sm">
      <div className="flex flex-col gap-5 p-6">
        <span className={`h-10 w-10 rounded-xl ${page.tint}`} />
        <div>
          <p aria-live="polite" className="font-semibold text-2xl">
            {page.title}
          </p>
          <p className="mt-1 text-muted-foreground text-sm">{page.line}</p>
        </div>
        <ul className="space-y-2.5 text-sm">
          {page.rows.map((row) => (
            <li className="truncate" key={row}>
              {row}
            </li>
          ))}
        </ul>
      </div>

      <MobileBottomNav
        center={HOME}
        items={ITEMS}
        onSelect={(item, event) => {
          // Stay on the docs page: only the box changes
          event.preventDefault();
          setPathname(item.href);
        }}
        pathname={pathname}
        position="absolute"
      />
    </div>
  );
}
