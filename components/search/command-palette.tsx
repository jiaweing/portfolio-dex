"use client";

import {
  AtSign,
  BookOpen,
  BookText,
  Briefcase,
  Camera,
  Code2,
  Gift,
  Globe,
  Info,
  Laptop,
  LayoutGrid,
  type LucideIcon,
  Mail,
  Monitor,
  Moon,
  Palette,
  PenLine,
  Puzzle,
  ScrollText,
  Square,
  Sun,
  SwatchBook,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useTheme } from "next-themes";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { useSweepPush } from "@/components/page-transition/use-sweep-push";
import { ScrollFadeEffect } from "@/components/scroll-fade-effect";
import {
  bestHits,
  type SearchHit,
  useSearchContent,
} from "@/components/search/search-content";
import {
  cue,
  hush,
  sinceCue,
  switchSounds,
} from "@/components/site-sounds/cue";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { useSiteSounds } from "@/hooks/use-site-sounds";
import { useSiteStyle } from "@/hooks/use-site-style";
import { findEgg } from "@/lib/easter-eggs";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PAGES = [
  { name: "Home", href: "/", icon: Globe, description: "Back to homepage" },
  {
    name: "2026 Wrapped",
    href: "/2026",
    icon: Gift,
    description: "Year in review",
  },
  {
    name: "2025 Wrapped",
    href: "/2025",
    icon: Gift,
    description: "Year in review",
  },
  { name: "About", href: "/about", icon: Info, description: "Who I am" },
  { name: "Writing", href: "/blog", icon: BookOpen, description: "Blog posts" },
  {
    name: "Projects",
    href: "/projects",
    icon: LayoutGrid,
    description: "Things I've built",
  },
  {
    name: "Books",
    href: "/books",
    icon: BookText,
    description: "What I've read",
  },
  {
    name: "Setup",
    href: "/setup",
    icon: Laptop,
    description: "My gear & tools",
  },
  {
    name: "UI",
    href: "/ui",
    icon: Puzzle,
    description: "Install them with shadcn",
  },
  {
    name: "Skills",
    href: "/skills",
    icon: ScrollText,
    description: "Claude skills for clean UI and logos",
  },
  {
    name: "Guestbook",
    href: "/#guestbook",
    icon: PenLine,
    description: "Sign the book",
  },
  {
    name: "Brand kit",
    href: "/brand",
    icon: SwatchBook,
    description: "Wordmark, photos, colours & bio",
  },
];

const ACTIONS = [
  {
    name: "Send an Email",
    href: "mailto:hey@jiaweing.com",
    icon: Mail,
    description: "hey@jiaweing.com",
  },
];

const SOCIAL = [
  {
    name: "X / Twitter",
    href: "https://x.com/jiaweihq",
    icon: AtSign,
    description: "@jiaweihq",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/jiaweing",
    icon: Briefcase,
    description: "linkedin.com/in/jiaweing",
  },
  {
    name: "GitHub",
    href: "https://github.com/jiaweing",
    icon: Code2,
    description: "github.com/jiaweing",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/jiaweihq",
    icon: Camera,
    description: "@jiaweihq",
  },
];

const THEMES = [
  {
    theme: "light",
    name: "Light Mode",
    icon: Sun,
    description: "Switch to light theme",
    value: "theme light mode appearance",
  },
  {
    theme: "dark",
    name: "Dark Mode",
    icon: Moon,
    description: "Switch to dark theme",
    value: "theme dark mode appearance",
  },
  {
    theme: "system",
    name: "System Theme",
    icon: Monitor,
    description: "Follow system preference",
    value: "theme system mode appearance auto",
  },
];

const STYLES = [
  {
    style: "wrapped",
    name: "Y2K Style",
    icon: Palette,
    description: "Paper, ink and the year's colours",
    value: "style y2k wrapped 2026 print theme appearance",
  },
  {
    style: "classic",
    name: "Classic Style",
    icon: Square,
    description: "The plain grey look",
    value: "style classic plain minimal theme appearance",
  },
] as const;

const SOUNDS_OFF = {
  name: "Turn Sounds Off",
  icon: VolumeX,
  description: "Clicks and menus go quiet",
};
const SOUNDS_ON = {
  name: "Turn Sounds On",
  icon: Volume2,
  description: "Clicks and menus make a sound",
};

/** A row picked by a click has just made its sound */
const PICK_HEARD_MS = 300;

interface PaletteEntry {
  name: string;
  description: string;
  icon: LucideIcon;
}

// One row: icon, name and a muted description, plus any trailing `children`
function PaletteItem({
  item,
  value,
  onSelect,
  quiet = false,
  children,
}: {
  item: PaletteEntry;
  value: string;
  onSelect: () => void;
  /** A row that changes page: page changes make no sound */
  quiet?: boolean;
  children?: ReactNode;
}) {
  const Icon = item.icon;
  return (
    <CommandItem
      className="gap-3 py-2"
      data-site-sounds={quiet ? "off" : undefined}
      onSelect={() => {
        if (quiet) {
          hush();
        } else if (sinceCue("select") > PICK_HEARD_MS) {
          // A click on the row has sounded already; Enter has not
          cue("select");
        }
        onSelect();
      }}
      value={value}
    >
      <Icon className="size-4 shrink-0 text-muted-foreground" />
      <div className="flex min-w-0 flex-col">
        <span className="truncate">{item.name}</span>
        <span className="truncate text-muted-foreground text-xs">
          {item.description}
        </span>
      </div>
      {children}
    </CommandItem>
  );
}

// Projects, posts or setup items that match the search, under one heading
function HitGroup({
  heading,
  hits,
  icon,
  onPick,
}: {
  heading: string;
  hits: SearchHit[];
  icon: LucideIcon;
  onPick: (href: string) => void;
}) {
  if (hits.length === 0) {
    return null;
  }
  return (
    <CommandGroup heading={heading}>
      {hits.map((hit) => (
        <PaletteItem
          item={{ name: hit.name, description: hit.description, icon }}
          key={hit.href}
          onSelect={() => onPick(hit.href)}
          quiet
          value={hit.value}
        />
      ))}
    </CommandGroup>
  );
}

function searchFilter(value: string, search: string): number {
  if (!search.trim()) return 1;
  const v = value.toLowerCase();
  const s = search.toLowerCase().trim();
  if (v.includes(s)) return 1;
  const words = s.split(/\s+/);
  if (words.length > 1 && words.every((w) => v.includes(w))) return 0.8;
  let si = 0;
  for (let i = 0; i < v.length && si < s.length; i++) {
    if (v[i] === s[si]) si++;
  }
  return si === s.length ? 0.5 : 0;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const push = useSweepPush();
  const { setTheme } = useTheme();
  const [, setSiteStyle] = useSiteStyle();
  const [sounds] = useSiteSounds();
  const [isMobile, setIsMobile] = useState(false);
  const [search, setSearch] = useState("");
  const content = useSearchContent(open);

  useEffect(() => {
    if (!open) {
      setSearch("");
    }
  }, [open]);

  useEffect(() => {
    setIsMobile(window.matchMedia("(max-width: 640px)").matches);
  }, []);

  const navigate = useCallback(
    (href: string) => {
      onOpenChange(false);
      push(href);
    },
    [onOpenChange, push]
  );

  const openExternal = useCallback(
    (href: string) => {
      onOpenChange(false);
      window.open(href, "_blank", "noopener,noreferrer");
    },
    [onOpenChange]
  );

  const runTheme = useCallback(
    (theme: string) => {
      setTheme(theme);
    },
    [setTheme]
  );

  return (
    <CommandDialog
      className="site-command"
      commandClassName="p-0"
      description="Search pages, projects, posts and setup"
      filter={searchFilter}
      onOpenAutoFocus={isMobile ? (e) => e.preventDefault() : undefined}
      onOpenChange={onOpenChange}
      open={open}
      title="Search"
    >
      <CommandInput
        onValueChange={(value) => {
          setSearch(value);
          if (value.trim().toLowerCase().includes("ryu")) findEgg("search");
        }}
        placeholder="Search pages, projects, posts..."
        value={search}
      />
      <CommandList className="relative z-10 -mt-4 max-h-none overflow-y-hidden rounded-2xl border-foreground/10 border-t bg-popover bg-clip-padding sm:border-b [&_[cmdk-group-heading]]:px-4 [&_[cmdk-group]]:p-0 [&_[cmdk-item]]:rounded-none [&_[cmdk-item]]:px-4">
        {/* In the phone drawer it shrinks to what the half-screen card has
            left under the search field, and scrolls there */}
        <ScrollFadeEffect className="max-h-[min(60vh,420px)] min-h-0 overscroll-contain">
          <CommandEmpty>No results found.</CommandEmpty>

          <CommandGroup heading="Pages">
            {PAGES.map((page) => (
              <PaletteItem
                item={page}
                key={page.href}
                onSelect={() => navigate(page.href)}
                quiet
                value={`page ${page.name} ${page.description}`}
              />
            ))}
          </CommandGroup>

          <HitGroup
            heading="Projects"
            hits={bestHits(content.projects, search, searchFilter, 5)}
            icon={LayoutGrid}
            onPick={navigate}
          />
          <HitGroup
            heading="Writing"
            hits={bestHits(content.posts, search, searchFilter, 8)}
            icon={BookOpen}
            onPick={navigate}
          />
          <HitGroup
            heading="Setup"
            hits={bestHits(content.setup, search, searchFilter, 5)}
            icon={Laptop}
            onPick={navigate}
          />

          <CommandGroup heading="Actions">
            {ACTIONS.map((action) => (
              <PaletteItem
                item={action}
                key={action.href}
                onSelect={() => openExternal(action.href)}
                value={`action ${action.name} ${action.description}`}
              >
                <CommandShortcut>⌃.</CommandShortcut>
              </PaletteItem>
            ))}
          </CommandGroup>

          <CommandGroup heading="Social">
            {SOCIAL.map((link) => (
              <PaletteItem
                item={link}
                key={link.href}
                onSelect={() => openExternal(link.href)}
                value={`social ${link.name} ${link.description}`}
              />
            ))}
          </CommandGroup>

          <CommandGroup heading="Preferences">
            {THEMES.map((theme) => (
              <PaletteItem
                item={theme}
                key={theme.theme}
                onSelect={() => runTheme(theme.theme)}
                value={theme.value}
              />
            ))}
            {STYLES.map((style) => (
              <PaletteItem
                item={style}
                key={style.style}
                onSelect={() => setSiteStyle(style.style)}
                value={style.value}
              />
            ))}
            <PaletteItem
              item={sounds ? SOUNDS_OFF : SOUNDS_ON}
              onSelect={() => switchSounds(!sounds)}
              value="sound sounds audio mute volume quiet"
            />
          </CommandGroup>
        </ScrollFadeEffect>
      </CommandList>
      <div
        className="hidden items-center gap-4 px-4 py-2 text-muted-foreground sm:flex"
        data-site-chrome="command-footer"
      >
        <span className="flex items-center gap-1 text-muted-foreground text-xs">
          <kbd className="rounded bg-popover px-1 py-0.5 font-sans text-[10px]">
            ⌃.
          </kbd>
          Send an Email
        </span>
      </div>
    </CommandDialog>
  );
}
