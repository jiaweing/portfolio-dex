"use client";

import {
  BookOpen,
  BookText,
  Globe,
  Info,
  Laptop,
  LayoutGrid,
  type LucideIcon,
  Monitor,
  Moon,
  Puzzle,
  Sun,
  SwatchBook,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useState } from "react";
import {
  CommandPalette,
  CommandPaletteDialog,
  type CommandPaletteGroup,
  type CommandPaletteItem,
} from "@/registry/jiaweing/command-palette/command-palette";

type Row = [label: string, description: string, key: string, Icon: LucideIcon];

// The pages of this site, as its own search lists them
const PAGES: Row[] = [
  ["Home", "Back to homepage", "/", Globe],
  ["About", "Who I am", "/about", Info],
  ["Writing", "Blog posts", "/blog", BookOpen],
  ["Projects", "Things I've built", "/projects", LayoutGrid],
  ["Books", "What I've read", "/books", BookText],
  ["Setup", "My gear & tools", "/setup", Laptop],
  ["UI", "Install them with shadcn", "/ui", Puzzle],
  ["Brand kit", "Wordmark, photos, colours & bio", "/brand", SwatchBook],
];

const THEMES: Row[] = [
  ["Light Mode", "Switch to light theme", "light", Sun],
  ["Dark Mode", "Switch to dark theme", "dark", Moon],
  ["System Theme", "Follow system preference", "system", Monitor],
];

export default function CommandPaletteDemo() {
  const { setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState("Nothing picked yet");

  const groups: CommandPaletteGroup[] = [
    {
      heading: "Pages",
      items: PAGES.map(([label, description, href, Icon]) => ({
        id: href,
        label,
        description,
        href,
        icon: <Icon />,
      })),
    },
    {
      heading: "Preferences",
      items: THEMES.map(([label, description, theme, Icon]) => ({
        id: `theme-${theme}`,
        label,
        description,
        icon: <Icon />,
        keywords: ["theme", "appearance"],
        // A theme switch leaves the dialog open, to try the next one
        keepOpen: true,
        onSelect: () => setTheme(theme),
      })),
    },
  ];

  const shared = {
    groups,
    placeholder: "Search pages...",
    onSelect: (item: CommandPaletteItem) => setPicked(`Picked ${item.label}`),
    // Stay on the docs page: a pick is only reported, never followed
    onNavigate: () => undefined,
  };

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <CommandPalette
        {...shared}
        className="shadow-sm"
        footer="Arrow keys to move, Enter to pick"
        label="Search this site"
        listClassName="max-h-60"
      />

      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-muted-foreground text-sm">
          {picked}
        </p>
        <button
          className="rounded-full bg-foreground px-3.5 py-1.5 font-medium text-background text-xs"
          onClick={() => setOpen(true)}
          type="button"
        >
          Open as a dialog
        </button>
      </div>

      <CommandPaletteDialog {...shared} onOpenChange={setOpen} open={open} />
    </div>
  );
}
