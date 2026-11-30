"use client";

import { ChevronDownIcon } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { SeasonalSeparator } from "@/components/seasonal-separator";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Favicon } from "@/components/ui/Favicon";
import { Input } from "@/components/ui/input";
import type { StackItem } from "@/lib/content";
import { firstColors, matchesSelection, sortedValues } from "@/lib/facets";
import {
  toggleListParam,
  useListParam,
  useSearchParamInput,
  useUrlQuery,
} from "@/lib/url-query";
import { cn } from "@/lib/utils";

// Map tag color names to Tailwind classes
const TAG_COLOR_MAP: Record<string, string> = {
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

/** Tailwind classes for a tag colour name, or the default ones */
const colorClass = (color: string) =>
  TAG_COLOR_MAP[color] ?? TAG_COLOR_MAP.default;

function Chip({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-sm px-3 py-1 font-medium text-sm leading-relaxed ${colorClass(color)}`}
    >
      {children}
    </span>
  );
}

/** A column heading that opens a multi-select filter, or plain text when there is nothing to filter */
function FilterMenu({
  label,
  menuLabel,
  options,
  selected,
  colors,
  onToggle,
  onClear,
}: {
  label: string;
  menuLabel: string;
  options: string[];
  selected: string[];
  colors: Record<string, string>;
  onToggle: (option: string) => void;
  onClear: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      {options.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-1.5 font-semibold leading-relaxed transition-colors hover:text-foreground">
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
          </DropdownMenuTrigger>
          <DropdownMenuContent className="max-h-[300px] w-56 overflow-y-auto">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{menuLabel}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {options.map((option) => (
                <DropdownMenuCheckboxItem
                  checked={selected.includes(option)}
                  key={option}
                  onCheckedChange={() => onToggle(option)}
                  onSelect={(e) => e.preventDefault()}
                >
                  <span
                    className={cn(
                      "mr-2 h-2 w-2 rounded-full",
                      colorClass(colors[option])
                    )}
                  />
                  {option}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuGroup>
            {selected.length > 0 && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onClear}>
                  Clear filters
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {options.length === 0 && label}
    </div>
  );
}

interface StackTableProps {
  items: StackItem[];
}

export function StackTable({ items }: StackTableProps) {
  const { searchParams, updateQuery } = useUrlQuery();
  const {
    urlSearch: search,
    inputValue,
    setInputValue,
  } = useSearchParamInput(searchParams, updateQuery);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const headerRef = useRef<HTMLTableSectionElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setHeaderHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const selectedCategories = useListParam(searchParams, "categories");
  const selectedPlatforms = useListParam(searchParams, "platforms");

  const allCategories = useMemo(
    () => sortedValues(items, (item) => (item.category ? [item.category] : [])),
    [items]
  );

  const allPlatforms = useMemo(
    () =>
      sortedValues(items, (item) =>
        item.platforms.map((platform) => platform.name)
      ),
    [items]
  );

  const categoryColors = useMemo(
    () =>
      firstColors(items, (item) =>
        item.category ? [[item.category, item.categoryColor] as const] : []
      ),
    [items]
  );

  const platformColors = useMemo(
    () =>
      firstColors(items, (item) =>
        item.platforms.map(
          (platform) => [platform.name, platform.color] as const
        )
      ),
    [items]
  );

  const filteredItems = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        item.name.toLowerCase().includes(normalizedSearch) ||
        item.description.toLowerCase().includes(normalizedSearch) ||
        item.category?.toLowerCase().includes(normalizedSearch) ||
        item.platforms.some((plat) =>
          plat.name.toLowerCase().includes(normalizedSearch)
        );

      const matchesCategories = matchesSelection(
        selectedCategories,
        (selectedCat) => item.category === selectedCat
      );

      const matchesPlatforms = matchesSelection(
        selectedPlatforms,
        (selectedPlat) =>
          item.platforms.some((plat) => plat.name === selectedPlat)
      );

      return matchesSearch && matchesCategories && matchesPlatforms;
    });
  }, [items, search, selectedCategories, selectedPlatforms]);

  const toggleCategory = (category: string) =>
    updateQuery((params) =>
      toggleListParam(params, "categories", selectedCategories, category)
    );

  const togglePlatform = (platform: string) =>
    updateQuery((params) =>
      toggleListParam(params, "platforms", selectedPlatforms, platform)
    );

  const clearFilters = () =>
    updateQuery((params) => {
      params.delete("categories");
      params.delete("platforms");
    });

  if (items.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-muted-foreground text-sm">
        No items found.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {filteredItems.length === 0 ? (
        <div className="flex h-40 items-center justify-center text-muted-foreground text-sm">
          No items match your filters.
        </div>
      ) : (
        <div className="relative w-full">
          {/* Garland hanging from the bottom of the header row */}
          <div
            className="pointer-events-none absolute inset-x-0"
            style={{ top: headerHeight }}
          >
            <SeasonalSeparator className="hidden md:block" edge="top" />
          </div>
          <div className="scroll-fade-effect-x w-full overflow-x-auto">
            <table className="w-full border-collapse">
              <thead ref={headerRef}>
                <tr className="border-y bg-muted/50 text-left text-xs">
                  <th className="w-[700px] px-4 py-2.5 font-semibold leading-relaxed lg:pl-[10rem]">
                    Name
                  </th>
                  <th className="px-4 py-2.5 font-semibold leading-relaxed">
                    Description
                  </th>
                  <th className="w-[350px] px-4 py-2.5 font-semibold">
                    <FilterMenu
                      colors={categoryColors}
                      label="Category"
                      menuLabel="Filter by Category"
                      onClear={clearFilters}
                      onToggle={toggleCategory}
                      options={allCategories}
                      selected={selectedCategories}
                    />
                  </th>
                  <th className="w-[500px] px-4 py-2.5 font-medium">
                    <FilterMenu
                      colors={platformColors}
                      label="Platforms"
                      menuLabel="Filter by Platform"
                      onClear={clearFilters}
                      onToggle={togglePlatform}
                      options={allPlatforms}
                      selected={selectedPlatforms}
                    />
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr
                    className={`border-border/60 border-b transition-colors hover:bg-muted/40 ${
                      item.url ? "cursor-pointer" : ""
                    }`}
                    key={item.id}
                    onClick={() => {
                      if (item.url) {
                        window.open(item.url, "_blank", "noopener,noreferrer");
                      }
                    }}
                  >
                    <td className="w-[220px] px-4 py-4 lg:pl-[10rem]">
                      <div className="flex items-center gap-3 font-medium">
                        {!item.hideFavicon && item.url && (
                          <Favicon
                            className="corner-squircle size-7 shrink-0"
                            url={item.url}
                          />
                        )}
                        <span className="truncate leading-relaxed">
                          {item.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-medium text-muted-foreground/80 leading-relaxed dark:text-muted-foreground/70">
                      {item.description}
                    </td>
                    <td className="w-[140px] px-4 py-4">
                      {item.category && (
                        <Chip color={item.categoryColor}>{item.category}</Chip>
                      )}
                    </td>
                    <td className="w-[220px] px-4 py-4">
                      <div className="flex flex-wrap gap-1">
                        {item.platforms.map((platform) => (
                          <Chip color={platform.color} key={platform.name}>
                            {platform.name}
                          </Chip>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Floating Search Bar */}
      <div className="fixed bottom-6 left-1/2 z-999 -translate-x-1/2 px-6">
        <div
          className={cn(
            "transition-all duration-300 ease-in-out",
            isSearchFocused ? "w-[600px]" : "w-48"
          )}
        >
          <Input
            className="h-14 rounded-3xl border-0 bg-muted/30 pl-6 shadow-none backdrop-blur-xl"
            onBlur={() => setIsSearchFocused(false)}
            onChange={(event) => setInputValue(event.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            placeholder="Search"
            value={inputValue}
          />
        </div>
      </div>
    </div>
  );
}
