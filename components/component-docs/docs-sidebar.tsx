"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { COMPONENT_DOCS, GROUPS } from "@/lib/component-docs";
import { cn } from "@/lib/utils";

const linkClass = (active: boolean) =>
  cn(
    "block rounded-lg px-2.5 py-1.5 text-sm transition-colors",
    active
      ? "bg-muted font-medium text-foreground"
      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
  );

// The list of components: a sticky column on wide screens and a row of
// chips that scrolls sideways on phones
export function DocsSidebar() {
  const pathname = usePathname();

  return (
    <>
      <nav
        aria-label="Components"
        className="sticky top-24 hidden max-h-[calc(100svh-8rem)] overflow-y-auto pr-2 md:block"
        data-lenis-prevent
      >
        <p className="px-2.5 pb-1 font-medium text-muted-foreground text-xs">
          Getting started
        </p>
        <Link
          className={linkClass(pathname === "/components")}
          href="/components"
        >
          Introduction
        </Link>
        {GROUPS.map((group) => (
          <div className="mt-5" key={group}>
            <p className="px-2.5 pb-1 font-medium text-muted-foreground text-xs">
              {group}
            </p>
            {COMPONENT_DOCS.filter((doc) => doc.group === group).map((doc) => (
              <Link
                className={linkClass(pathname === `/components/${doc.name}`)}
                href={`/components/${doc.name}`}
                key={doc.name}
              >
                {doc.title}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      <nav
        aria-label="Components"
        className="-mx-6 overflow-x-auto px-6 pb-1 md:hidden"
      >
        <div className="flex w-max gap-1.5">
          <Link
            className={cn(
              linkClass(pathname === "/components"),
              "whitespace-nowrap border"
            )}
            href="/components"
          >
            Introduction
          </Link>
          {COMPONENT_DOCS.map((doc) => (
            <Link
              className={cn(
                linkClass(pathname === `/components/${doc.name}`),
                "whitespace-nowrap border"
              )}
              href={`/components/${doc.name}`}
              key={doc.name}
            >
              {doc.title}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
