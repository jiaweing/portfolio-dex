"use client";

import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  DropDrawer,
  DropDrawerContent,
  DropDrawerGroup,
  DropDrawerItem,
  DropDrawerLabel,
  DropDrawerSeparator,
  DropDrawerTrigger,
} from "@/components/ui/dropdrawer";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Tag colours, named like Notion's so an exported database maps over */
export type SetupTagColor =
  | "default"
  | "gray"
  | "brown"
  | "orange"
  | "yellow"
  | "green"
  | "blue"
  | "purple"
  | "pink"
  | "red";

export interface SetupTag {
  name: string;
  color?: SetupTagColor;
}

export interface SetupTableItem {
  name: string;
  description?: string;
  /** Opens in a new tab when the row is clicked, and gives the favicon */
  url?: string;
  category?: SetupTag;
  platforms?: SetupTag[];
  /** Leave out the favicon, for sites whose icon reads badly */
  hideFavicon?: boolean;
}

export interface SetupTableProps {
  items: SetupTableItem[];
  /** Shows a search field above the table */
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: ReactNode;
  noMatchText?: ReactNode;
  className?: string;
}

const TAG_COLORS: Record<SetupTagColor, string> = {
  default: "bg-muted text-muted-foreground",
  gray: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  brown: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  orange:
    "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  yellow:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
  green: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  purple:
    "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  pink: "bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300",
  red: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};

const WWW = /^www\./;

const colorClass = (color?: SetupTagColor) =>
  TAG_COLORS[color ?? "default"] ?? TAG_COLORS.default;

function Chip({ tag }: { tag: SetupTag }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-3 py-1 font-medium text-sm leading-relaxed",
        colorClass(tag.color)
      )}
    >
      {tag.name}
    </span>
  );
}

function Favicon({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    return null;
  }
  if (failed) {
    return (
      <span className="flex size-7 shrink-0 items-center justify-center rounded-[22%] bg-muted font-semibold text-muted-foreground text-xs">
        {host.replace(WWW, "").charAt(0).toUpperCase()}
      </span>
    );
  }
  return (
    // biome-ignore lint/performance/noImgElement: a 28px favicon from any host
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: onError swaps in a letter
    <img
      alt=""
      className="size-7 shrink-0 rounded-[22%] object-contain"
      height={28}
      loading="lazy"
      onError={() => setFailed(true)}
      src={`https://www.google.com/s2/favicons?domain=${host}&sz=64`}
      width={28}
    />
  );
}

/** Every distinct tag name with its first colour, sorted A to Z */
function facets(tags: SetupTag[]) {
  const colors = new Map<string, SetupTagColor | undefined>();
  for (const tag of tags) {
    if (!colors.has(tag.name)) {
      colors.set(tag.name, tag.color);
    }
  }
  return [...colors.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, color]) => ({ name, color }));
}

/** A column heading that opens a multi-select filter, or plain text with nothing to filter */
function FilterMenu({
  label,
  options,
  selected,
  onToggle,
  onClear,
}: {
  label: string;
  options: SetupTag[];
  selected: string[];
  onToggle: (option: string) => void;
  onClear: () => void;
}) {
  if (options.length === 0) {
    return <span>{label}</span>;
  }
  return (
    <DropDrawer>
      <DropDrawerTrigger className="flex items-center gap-1.5 font-semibold leading-relaxed transition-colors hover:text-foreground">
        {label}
        {selected.length > 0 && (
          <Badge
            className="h-4 rounded-sm px-1.5 text-[10px]"
            variant="secondary"
          >
            {selected.length}
          </Badge>
        )}
        <ChevronDownIcon className="size-3.5" />
      </DropDrawerTrigger>
      <DropDrawerContent className="max-h-[300px] w-56 overflow-y-auto">
        <DropDrawerGroup>
          <DropDrawerLabel>Filter by {label.toLowerCase()}</DropDrawerLabel>
          <DropDrawerSeparator />
          {options.map((option) => {
            const on = selected.includes(option.name);
            return (
              <DropDrawerItem
                aria-checked={on}
                key={option.name}
                // Stays open, so several can be picked in a row
                onSelect={(event) => {
                  event.preventDefault();
                  onToggle(option.name);
                }}
                role="menuitemcheckbox"
              >
                <span
                  className={cn(
                    "mr-2 size-2 rounded-full",
                    colorClass(option.color)
                  )}
                />
                {option.name}
                <CheckIcon
                  aria-hidden="true"
                  className={cn("ml-auto size-4", on ? "" : "invisible")}
                />
              </DropDrawerItem>
            );
          })}
        </DropDrawerGroup>
        {selected.length > 0 && (
          <>
            <DropDrawerSeparator />
            <DropDrawerItem onSelect={onClear}>Clear filters</DropDrawerItem>
          </>
        )}
      </DropDrawerContent>
    </DropDrawer>
  );
}

const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

/**
 * A setup or uses table: name with favicon, description, a category and
 * platform tags. Category and platform headings filter the rows, and the
 * search field matches any column. Rows with a url open it in a new tab.
 */
export function SetupTable({
  items,
  searchable = true,
  searchPlaceholder = "Search",
  emptyText = "No items found.",
  noMatchText = "No items match your filters.",
  className,
}: SetupTableProps) {
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [platforms, setPlatforms] = useState<string[]>([]);

  const categoryOptions = useMemo(
    () =>
      facets(items.flatMap((item) => (item.category ? [item.category] : []))),
    [items]
  );
  const platformOptions = useMemo(
    () => facets(items.flatMap((item) => item.platforms ?? [])),
    [items]
  );

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter((item) => {
      const tags = item.platforms ?? [];
      const text = [
        item.name,
        item.description,
        item.category?.name,
        ...tags.map((tag) => tag.name),
      ]
        .join(" ")
        .toLowerCase();
      return (
        (query.length === 0 || text.includes(query)) &&
        (categories.length === 0 ||
          categories.includes(item.category?.name ?? "")) &&
        (platforms.length === 0 ||
          tags.some((tag) => platforms.includes(tag.name)))
      );
    });
  }, [items, search, categories, platforms]);

  const clear = () => {
    setCategories([]);
    setPlatforms([]);
  };

  if (items.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-muted-foreground text-sm">
        {emptyText}
      </div>
    );
  }

  return (
    <div className={cn("w-full space-y-4", className)}>
      {searchable && (
        <Input
          aria-label={searchPlaceholder}
          className="h-11 max-w-xs rounded-2xl border-0 bg-muted/50 pl-4 shadow-none"
          onChange={(event) => setSearch(event.target.value)}
          placeholder={searchPlaceholder}
          type="search"
          value={search}
        />
      )}
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[880px] table-fixed border-collapse">
          <colgroup>
            <col className="w-[200px] sm:w-[260px]" />
            <col />
            <col className="w-[160px]" />
            <col className="w-[240px]" />
          </colgroup>
          <thead>
            <tr className="bg-muted/50 text-left text-xs">
              <th className="px-4 py-2.5 font-semibold leading-relaxed">
                Name
              </th>
              <th className="px-4 py-2.5 font-semibold leading-relaxed">
                Description
              </th>
              <th className="px-4 py-2.5 font-semibold">
                <FilterMenu
                  label="Category"
                  onClear={clear}
                  onToggle={(name) =>
                    setCategories((list) => toggle(list, name))
                  }
                  options={categoryOptions}
                  selected={categories}
                />
              </th>
              <th className="px-4 py-2.5 font-semibold">
                <FilterMenu
                  label="Platforms"
                  onClear={clear}
                  onToggle={(name) =>
                    setPlatforms((list) => toggle(list, name))
                  }
                  options={platformOptions}
                  selected={platforms}
                />
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  className="h-40 text-center text-muted-foreground text-sm"
                  colSpan={4}
                >
                  {noMatchText}
                </td>
              </tr>
            ) : (
              rows.map((item) => (
                <tr
                  className={cn(
                    "transition-colors even:bg-muted/20 hover:bg-muted/40",
                    item.url && "cursor-pointer"
                  )}
                  key={item.name}
                  onClick={() => {
                    if (item.url) {
                      window.open(item.url, "_blank", "noopener,noreferrer");
                    }
                  }}
                >
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3 font-medium">
                      {!item.hideFavicon && item.url && (
                        <Favicon url={item.url} />
                      )}
                      {item.url ? (
                        <a
                          className="min-w-0 leading-snug"
                          href={item.url}
                          onClick={(event) => event.stopPropagation()}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {item.name}
                        </a>
                      ) : (
                        <span className="min-w-0 leading-snug">
                          {item.name}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 font-medium text-muted-foreground/80 leading-relaxed dark:text-muted-foreground/70">
                    {item.description}
                  </td>
                  <td className="px-4 py-4">
                    {item.category && <Chip tag={item.category} />}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1">
                      {item.platforms?.map((tag) => (
                        <Chip key={tag.name} tag={tag} />
                      ))}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
