"use client";

import { type ReactNode, useEffect } from "react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaTitle,
} from "@/components/ui/credenza";
import { cn } from "@/lib/utils";

interface CommandPaletteItem {
  /** Unique across every group */
  id: string;
  /** The name of the row */
  label: string;
  /** A muted line under the label. It is searched too. */
  description?: string;
  /** Any icon, such as one from lucide-react */
  icon?: ReactNode;
  /** A hint at the far end of the row, such as "⌘B" */
  shortcut?: string;
  /** Extra words the search should match */
  keywords?: string[];
  /** Where the row goes. http links open in a new tab. */
  href?: string;
  /** Runs when the row is picked */
  onSelect?: () => void;
  /** Leaves a dialog open after the pick, for a row such as a theme switch */
  keepOpen?: boolean;
  /** Greys the row out and skips it */
  disabled?: boolean;
}

interface CommandPaletteGroup {
  /** Shown over the group and searched too. Keep each one different. */
  heading: string;
  items: CommandPaletteItem[];
}

interface CommandPaletteProps {
  /** The rows, group by group */
  groups: CommandPaletteGroup[];
  /** The hint in the empty search field */
  placeholder?: string;
  /** Shown when the search matches nothing */
  emptyText?: ReactNode;
  /** Called after any row is picked */
  onSelect?: (item: CommandPaletteItem) => void;
  /** Follows a row's href your way, for example with your router */
  onNavigate?: (href: string, item: CommandPaletteItem) => void;
  /** A quiet row under the list, such as a shortcut hint. Hidden on phones. */
  footer?: ReactNode;
  /** Names the palette for screen readers */
  label?: string;
  /** Puts the cursor in the search field when it mounts */
  autoFocus?: boolean;
  className?: string;
  /** Classes for the scrolling list, such as a max height */
  listClassName?: string;
}

interface CommandPaletteDialogProps extends CommandPaletteProps {
  open: boolean;
  /** Called when the dialog wants to open or close */
  onOpenChange: (open: boolean) => void;
  /** Dialog title, for screen readers only */
  title?: string;
  /** Dialog description, for screen readers only */
  description?: string;
}

const WHITESPACE = /\s+/;
const EXTERNAL = /^https?:\/\//;

/**
 * Ranks a row against the search: a straight match first, then every word
 * found in any order, then the letters found in order with gaps between.
 */
function searchFilter(
  value: string,
  search: string,
  keywords?: string[]
): number {
  const needle = search.toLowerCase().trim();
  if (!needle) {
    return 1;
  }
  // Rows are matched on their words, not on their id
  const words = keywords && keywords.length > 0 ? keywords.join(" ") : value;
  const haystack = words.toLowerCase();
  if (haystack.includes(needle)) {
    return 1;
  }
  const parts = needle.split(WHITESPACE);
  if (parts.length > 1 && parts.every((part) => haystack.includes(part))) {
    return 0.8;
  }
  let matched = 0;
  for (const char of haystack) {
    if (matched < needle.length && char === needle.charAt(matched)) {
      matched += 1;
    }
  }
  return matched === needle.length ? 0.5 : 0;
}

function followLink(href: string) {
  if (EXTERNAL.test(href)) {
    window.open(href, "_blank", "noopener,noreferrer");
    return;
  }
  window.location.assign(href);
}

/**
 * A search field over grouped rows, each with an icon, a name and a muted
 * line. Arrow keys move, Enter picks, and the search forgives typos and
 * word order. This is the panel on its own, so it can sit anywhere on a
 * page; CommandPaletteDialog puts it in a dialog.
 */
function CommandPalette({
  groups,
  placeholder = "Search...",
  emptyText = "No results found.",
  onSelect,
  onNavigate,
  footer,
  label = "Command palette",
  autoFocus = false,
  className,
  listClassName,
}: CommandPaletteProps) {
  const run = (item: CommandPaletteItem) => {
    item.onSelect?.();
    if (item.href) {
      if (onNavigate) {
        onNavigate(item.href, item);
      } else {
        followLink(item.href);
      }
    }
    onSelect?.(item);
  };

  return (
    <Command
      className={cn("h-auto w-full p-0", className)}
      filter={searchFilter}
      label={label}
      loop
    >
      <CommandInput autoFocus={autoFocus} placeholder={placeholder} />
      <CommandList
        className={cn(
          "max-h-[min(60vh,420px)] rounded-2xl bg-popover [&_[cmdk-group-heading]]:px-4 [&_[cmdk-group]]:p-0 [&_[cmdk-item]]:rounded-none [&_[cmdk-item]]:px-4",
          listClassName
        )}
      >
        <CommandEmpty>{emptyText}</CommandEmpty>
        {groups.map((group) => (
          <CommandGroup heading={group.heading} key={group.heading}>
            {group.items.map((item) => (
              <CommandItem
                className="gap-3 py-2"
                disabled={item.disabled}
                key={item.id}
                keywords={[
                  item.label,
                  item.description ?? "",
                  group.heading,
                  ...(item.keywords ?? []),
                ]}
                onSelect={() => run(item)}
                value={item.id}
              >
                {item.icon ? (
                  <span
                    aria-hidden="true"
                    className="flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4"
                  >
                    {item.icon}
                  </span>
                ) : null}
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{item.label}</span>
                  {item.description ? (
                    <span className="truncate text-muted-foreground text-xs">
                      {item.description}
                    </span>
                  ) : null}
                </span>
                {item.shortcut ? (
                  <CommandShortcut>{item.shortcut}</CommandShortcut>
                ) : null}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
      {footer ? (
        <div
          className="hidden items-center gap-4 px-4 py-2 text-muted-foreground text-xs sm:flex"
          data-slot="command-palette-footer"
        >
          {footer}
        </div>
      ) : null}
    </Command>
  );
}

/**
 * The palette in a dialog. A pick closes it, unless the row says keepOpen.
 * Open it from a button, or with useCommandPaletteHotkey.
 */
function CommandPaletteDialog({
  open,
  onOpenChange,
  title = "Search",
  description = "Type to filter, then press Enter to pick.",
  onSelect,
  className,
  listClassName,
  ...props
}: CommandPaletteDialogProps) {
  return (
    <Credenza onOpenChange={onOpenChange} open={open}>
      {/* A drawer on phones. The search box is the way out on desktop, so
          the dialog's corner close button is hidden. */}
      <CredenzaContent
        className={cn(
          "gap-0 overflow-hidden rounded-4xl p-0 [&>[data-slot=dialog-close]]:hidden",
          className
        )}
      >
        <CredenzaTitle className="sr-only">{title}</CredenzaTitle>
        <CredenzaDescription className="sr-only">
          {description}
        </CredenzaDescription>
        {/* In the phone drawer the list takes what is left under the search
            field, at half height or full, and scrolls there */}
        <CommandPalette
          className="max-md:min-h-0 max-md:flex-1"
          label={title}
          listClassName={cn(
            "max-md:max-h-none max-md:min-h-0 max-md:flex-1",
            listClassName
          )}
          {...props}
          onSelect={(item) => {
            onSelect?.(item);
            if (!item.keepOpen) {
              onOpenChange(false);
            }
          }}
        />
      </CredenzaContent>
    </Credenza>
  );
}

/**
 * Calls `onToggle` on Cmd or Ctrl plus a key, K by default. Pass a stable
 * function, such as one from useCallback.
 */
function useCommandPaletteHotkey(onToggle: () => void, key = "k") {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const held = event.metaKey || event.ctrlKey;
      if (held && event.key.toLowerCase() === key.toLowerCase()) {
        event.preventDefault();
        onToggle();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onToggle, key]);
}

export {
  CommandPalette,
  CommandPaletteDialog,
  type CommandPaletteDialogProps,
  type CommandPaletteGroup,
  type CommandPaletteItem,
  type CommandPaletteProps,
  useCommandPaletteHotkey,
};
