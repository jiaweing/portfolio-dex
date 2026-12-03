"use client";

import { Link2 } from "lucide-react";
import type { ReactNode } from "react";
import { sileo } from "sileo";
import { copied } from "@/components/site-sounds/cue";

const HEADINGS = {
  1: {
    Tag: "h1",
    className:
      "group/heading mt-8 mb-4 flex cursor-pointer scroll-mt-44 items-start gap-2 font-medium text-2xl",
  },
  2: {
    Tag: "h2",
    className:
      "group/heading mt-6 mb-3 flex cursor-pointer scroll-mt-44 items-start gap-2 font-medium text-xl",
  },
  3: {
    Tag: "h3",
    className:
      "group/heading mt-4 mb-2 flex cursor-pointer scroll-mt-44 items-start gap-2 font-medium text-lg",
  },
} as const;

function copyHeadingLink(id: string) {
  const url = `${window.location.origin}${window.location.pathname}#${id}`;
  navigator.clipboard.writeText(url);
  copied();
  sileo.success({
    title: "Copied to clipboard",
    description: "Share this link to skip to this point on the page",
  });
}

/** A content heading that copies a link to itself when clicked, with a link icon on hover */
export function BlockHeading({
  id,
  level,
  children,
}: {
  id: string;
  level: keyof typeof HEADINGS;
  children: ReactNode;
}) {
  const { Tag, className } = HEADINGS[level];
  return (
    <Tag className={className} id={id} onClick={() => copyHeadingLink(id)}>
      <span className="min-w-0 whitespace-normal break-words">{children}</span>
      <Link2 className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/heading:opacity-100" />
    </Tag>
  );
}
