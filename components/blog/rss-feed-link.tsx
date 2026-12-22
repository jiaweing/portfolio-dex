"use client";

import { Radio } from "lucide-react";
import Link from "next/link";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/** The RSS icon link next to a "writing" heading, with its tooltip */
export function RssFeedLink() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            aria-label="RSS feed"
            className="text-muted-foreground transition-colors hover:text-foreground"
            href="/feed.xml"
            prefetch={false}
          >
            <Radio className="h-4 w-4" />
          </Link>
        </TooltipTrigger>
        <TooltipContent>
          <p>Subscribe to my RSS feed to get new posts in your reader</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
