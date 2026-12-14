"use client";

import Link from "next/link";
import { useEffect } from "react";

import { ErrorReference, useErrorId } from "@/components/error-reference";
import { Button } from "@/components/ui/button";
import { reportClientError } from "@/lib/error-report";

const EMAIL = "hey@jiaweing.com";

/**
 * A page that failed to draw. The site's header and footer stay; the
 * visitor can try again, and copy the error id to send it on.
 */
export default function PageError({
  error,
  reset,
  retry,
}: {
  error: Error & { digest?: string };
  reset?: () => void;
  retry?: () => void;
}) {
  const errorId = useErrorId(error);

  useEffect(() => {
    if (errorId) {
      reportClientError({ error, errorId, kind: "render" });
    }
  }, [error, errorId]);

  return (
    <div className="flex min-h-[60svh] flex-col items-center justify-center gap-6 bg-background px-4 text-center">
      <div className="space-y-2">
        <h1 className="font-semibold text-xl">This page hit a problem</h1>
        <p className="text-muted-foreground text-sm">
          Try again. If it keeps happening, copy the details below and email
          them to{" "}
          <a
            className="underline underline-offset-4 hover:text-foreground"
            href={`mailto:${EMAIL}`}
          >
            {EMAIL}
          </a>
          .
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button onClick={() => (retry ?? reset)?.()} type="button">
          Try again
        </Button>
        <Button
          nativeButton={false}
          render={<Link href="/" />}
          variant="secondary"
        >
          Go home
        </Button>
      </div>
      <ErrorReference errorId={errorId} />
    </div>
  );
}
