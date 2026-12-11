"use client";

import { ArrowUpRight, ChevronDown } from "lucide-react";
import { type ReactNode, useId, useState } from "react";

import { cn } from "@/lib/utils";

interface ExperienceItem {
  /** A stable key. Defaults to the name. */
  id?: string;
  /** The place: a company, a project, a school */
  name: string;
  /** The role held there, shown at the far end of the dotted line */
  role?: string;
  /** One line on what the place is */
  description?: ReactNode;
  /** The place's site. External links open in a new tab. */
  href?: string;
  /** Logo image. Without one the first letter of the name stands in. */
  logo?: string;
  /** Flips a one colour logo so it shows on the other theme */
  invertLogo?: "light" | "dark" | "always";
}

interface ExperienceLinkProps {
  href: string;
  /** True when the link leaves the site */
  external: boolean;
  /** The classes the link needs to look and focus right */
  className: string;
  /** What goes inside the link */
  children: ReactNode;
}

interface ExperienceListProps {
  /** The places, in the order they show */
  items: ExperienceItem[];
  /** A quiet label over the list */
  title?: string;
  /** Shows how many entries there are at the far end of the label */
  showCount?: boolean;
  /** Folds each description away until its row is pressed */
  collapsible?: boolean;
  /** Keys of the rows that start open, when collapsible */
  defaultOpen?: string[];
  /** Text of the link inside an opened row */
  visitLabel?: string;
  /** Draws the link yourself, for example with your router's Link */
  renderLink?: (link: ExperienceLinkProps) => ReactNode;
  className?: string;
}

const itemKey = (item: ExperienceItem) => item.id ?? item.name;

const isExternal = (href: string) => href.startsWith("http");

/** The logo, small enough to sit in the line beside the name */
function ExperienceLogo({ item }: { item: ExperienceItem }) {
  if (!item.logo) {
    return (
      <span
        aria-hidden="true"
        className="flex size-[18px] shrink-0 items-center justify-center rounded-[4px] bg-muted font-medium text-[10px] text-muted-foreground uppercase"
      >
        {item.name.charAt(0)}
      </span>
    );
  }
  return (
    <span className="flex size-[18px] shrink-0 items-center justify-center">
      {/* biome-ignore lint/performance/noImgElement: works outside Next.js too */}
      <img
        alt=""
        className={cn(
          "size-full rounded-[4px] object-contain",
          item.invertLogo === "dark" && "dark:invert",
          item.invertLogo === "light" && "invert dark:invert-0",
          item.invertLogo === "always" && "invert"
        )}
        decoding="async"
        height={18}
        loading="lazy"
        src={item.logo}
        width={18}
      />
    </span>
  );
}

/** The dotted line from the name out to the role, as on a contents page */
function Leader() {
  return (
    <span
      aria-hidden="true"
      className="hidden h-0.5 min-w-4 flex-1 translate-y-px bg-[length:5px_2px] bg-[radial-gradient(circle,currentColor_0.8px,transparent_1.1px)] bg-repeat-x text-muted-foreground/45 transition-colors duration-150 group-hover:text-muted-foreground/80 sm:block"
    />
  );
}

/** Name, dots and role. On a phone the dots go and the role follows the
    name, wrapping under it when it must. */
function NameLine({ item }: { item: ExperienceItem }) {
  return (
    <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 sm:flex-nowrap sm:gap-x-2.5">
      <span className="min-w-0 font-medium text-foreground underline-offset-4 group-hover:underline group-hover:decoration-foreground/30">
        {item.name}
      </span>
      {item.role ? (
        <>
          <Leader />
          <span className="text-muted-foreground sm:shrink-0 sm:text-right">
            {item.role}
          </span>
        </>
      ) : null}
    </span>
  );
}

function ItemLink({
  link,
  renderLink,
}: {
  link: ExperienceLinkProps;
  renderLink?: (link: ExperienceLinkProps) => ReactNode;
}) {
  if (renderLink) {
    return renderLink(link);
  }
  return (
    <a
      className={link.className}
      href={link.href}
      rel={link.external ? "noopener noreferrer" : undefined}
      target={link.external ? "_blank" : undefined}
    >
      {link.children}
    </a>
  );
}

/** The plain row: everything on show, and the whole row is the link */
function PlainRow({
  item,
  renderLink,
}: {
  item: ExperienceItem;
  renderLink?: (link: ExperienceLinkProps) => ReactNode;
}) {
  const inner = (
    <span className="flex gap-2.5">
      {/* One line tall, so the logo sits level with the name */}
      <span className="flex h-[1.625em] shrink-0 items-center">
        <ExperienceLogo item={item} />
      </span>
      <span className="block min-w-0 flex-1">
        <NameLine item={item} />
        {item.description ? (
          <span className="mt-0.5 block text-muted-foreground">
            {item.description}
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!item.href) {
    return <li data-slot="experience-item">{inner}</li>;
  }
  return (
    <li data-slot="experience-item">
      <ItemLink
        link={{
          href: item.href,
          external: isExternal(item.href),
          className:
            "group block rounded-md focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-4",
          children: inner,
        }}
        renderLink={renderLink}
      />
    </li>
  );
}

/** The folding row: the line is a button, the detail opens under the name */
function FoldingRow({
  item,
  open,
  onToggle,
  panelId,
  visitLabel,
  renderLink,
}: {
  item: ExperienceItem;
  open: boolean;
  onToggle: () => void;
  panelId: string;
  visitLabel: string;
  renderLink?: (link: ExperienceLinkProps) => ReactNode;
}) {
  return (
    <li data-slot="experience-item" data-state={open ? "open" : "closed"}>
      <button
        aria-controls={panelId}
        aria-expanded={open}
        className="group flex w-full cursor-pointer gap-2.5 rounded-md text-left focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-4"
        onClick={onToggle}
        type="button"
      >
        <span className="flex h-[1.625em] shrink-0 items-center">
          <ExperienceLogo item={item} />
        </span>
        <NameLine item={item} />
        <span className="flex h-[1.625em] shrink-0 items-center text-muted-foreground">
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3.5 transition-transform duration-200 motion-reduce:transition-none",
              open && "rotate-180"
            )}
          />
        </span>
      </button>
      {/* A grid row that grows from 0fr to 1fr eases the height without
          measuring it. Hidden rows leave the tab order and screen readers. */}
      <div
        className={cn(
          "grid transition-[grid-template-rows,visibility] duration-200 ease-out motion-reduce:transition-none",
          open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
        )}
        id={panelId}
      >
        <div className="overflow-hidden pl-7">
          {item.description ? (
            <p className="pt-0.5 text-muted-foreground">{item.description}</p>
          ) : null}
          {item.href ? (
            <ItemLink
              link={{
                href: item.href,
                external: isExternal(item.href),
                className:
                  "mt-1.5 inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 font-medium text-foreground text-xs transition-colors hover:bg-muted-foreground/20 focus-visible:outline-2 focus-visible:outline-ring",
                children: (
                  <>
                    {visitLabel}
                    <ArrowUpRight aria-hidden="true" className="size-3" />
                  </>
                ),
              }}
              renderLink={renderLink}
            />
          ) : null}
        </div>
      </div>
    </li>
  );
}

/**
 * A list of places and roles, set like a contents page: logo, name, a dotted
 * line out to the role, and one line on what the place is. Each row links to
 * its site, or with `collapsible` opens in place to show the detail.
 */
function ExperienceList({
  items,
  title,
  showCount = true,
  collapsible = false,
  defaultOpen,
  visitLabel = "Visit site",
  renderLink,
  className,
}: ExperienceListProps) {
  const baseId = useId();
  const [openKeys, setOpenKeys] = useState<string[]>(defaultOpen ?? []);

  const toggle = (key: string) => {
    setOpenKeys((current) =>
      current.includes(key)
        ? current.filter((entry) => entry !== key)
        : [...current, key]
    );
  };

  return (
    <div className={cn("w-full", className)} data-slot="experience-list">
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-4 text-sm">
          <h3 className="font-medium text-muted-foreground">{title}</h3>
          {showCount ? (
            <span className="text-muted-foreground tabular-nums">
              {items.length}
            </span>
          ) : null}
        </div>
      ) : null}
      <ul className="space-y-4 text-sm leading-relaxed">
        {items.map((item, index) => {
          const key = itemKey(item);
          return collapsible ? (
            <FoldingRow
              item={item}
              key={key}
              onToggle={() => toggle(key)}
              open={openKeys.includes(key)}
              panelId={`${baseId}-panel-${index}`}
              renderLink={renderLink}
              visitLabel={visitLabel}
            />
          ) : (
            <PlainRow item={item} key={key} renderLink={renderLink} />
          );
        })}
      </ul>
    </div>
  );
}

export {
  type ExperienceItem,
  type ExperienceLinkProps,
  ExperienceList,
  type ExperienceListProps,
};
