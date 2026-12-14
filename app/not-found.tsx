"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ErrorReference, useErrorId } from "@/components/error-reference";
import { Glitchy404 } from "@/components/glitchy-404-1";
import { Button } from "@/components/ui/button";
import { findEgg } from "@/lib/easter-eggs";
import { reportClientError } from "@/lib/error-report";

// Where a lost visitor most likely wants to go next
const WAYS_ON = [
  { href: "/blog", label: "Read my writing" },
  { href: "/projects", label: "See my projects" },
];

export default function NotFound() {
  const errorId = useErrorId();

  useEffect(() => {
    findEgg("lost");
  }, []);

  // Logged as a missing page (not an error), with the page that linked here
  useEffect(() => {
    if (errorId) {
      reportClientError({
        errorId,
        kind: "not_found",
        message: `Page not found: ${window.location.pathname}`,
      });
    }
  }, [errorId]);

  return (
    <div className="flex min-h-[60svh] flex-col items-center justify-center gap-6 bg-background text-center">
      {/* The drawing is 860px wide before it is scaled down, so it is cut at
          the edge of the column instead of widening the page on a phone */}
      <div aria-hidden="true" className="w-full overflow-hidden">
        <Glitchy404 />
      </div>
      <div className="space-y-2">
        <h1 className="font-semibold text-xl">This page isn&apos;t here</h1>
        <p className="text-muted-foreground text-sm">
          The link may be old, or the address has a typo.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button nativeButton={false} render={<Link href="/" />}>
          Go home
        </Button>
        {WAYS_ON.map((way) => (
          <Button
            key={way.href}
            nativeButton={false}
            render={<Link href={way.href} />}
            variant="secondary"
          >
            {way.label}
          </Button>
        ))}
      </div>
      <ErrorReference errorId={errorId} />
    </div>
  );
}
