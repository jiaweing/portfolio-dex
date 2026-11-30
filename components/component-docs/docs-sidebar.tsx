"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { COMPONENT_DOCS, GROUPS } from "@/lib/component-docs";
import { cn } from "@/lib/utils";

const linkClass = (active: boolean) =>
  cn(
    "block rounded-lg px-2.5 py-1.5 text-sm transition-colors",
    active
      ? "bg-muted font-medium text-foreground"
      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
  );

// A link to a docs page, highlighted while on it; `chip` is the bordered
// phone style
function DocLink({
  href,
  chip = false,
  children,
}: {
  href: string;
  chip?: boolean;
  children: ReactNode;
}) {
  const active = usePathname() === href;
  return (
    <Link
      className={
        chip
          ? cn(linkClass(active), "whitespace-nowrap border")
          : linkClass(active)
      }
      href={href}
    >
      {children}
    </Link>
  );
}

function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <p className="px-2.5 pb-1 font-medium text-muted-foreground text-xs">
      {children}
    </p>
  );
}

// The list of components: a sticky column on wide screens and a row of
// chips that scrolls sideways on phones
export function DocsSidebar() {
  return (
    <>
      <nav
        aria-label="Components"
        className="sticky top-24 hidden max-h-[calc(100svh-8rem)] overflow-y-auto pr-2 md:block"
        data-lenis-prevent
      >
        <GroupLabel>Getting started</GroupLabel>
        <DocLink href="/components">Introduction</DocLink>
        {GROUPS.map((group) => (
          <div className="mt-5" key={group}>
            <GroupLabel>{group}</GroupLabel>
            {COMPONENT_DOCS.filter((doc) => doc.group === group).map((doc) => (
              <DocLink href={`/components/${doc.name}`} key={doc.name}>
                {doc.title}
              </DocLink>
            ))}
          </div>
        ))}
      </nav>

      <nav
        aria-label="Components"
        className="-mx-6 overflow-x-auto px-6 pb-1 md:hidden"
      >
        <div className="flex w-max gap-1.5">
          <DocLink chip href="/components">
            Introduction
          </DocLink>
          {COMPONENT_DOCS.map((doc) => (
            <DocLink chip href={`/components/${doc.name}`} key={doc.name}>
              {doc.title}
            </DocLink>
          ))}
        </div>
      </nav>
    </>
  );
}
