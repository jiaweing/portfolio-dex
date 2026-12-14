"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { BUILD_ID } from "@/lib/build-id";
import { reportText } from "@/lib/error-report";
import { newErrorId, versionLabel } from "@/lib/tracing";

/** The digest Next gave an error the server rendered, if any. */
function digestOf(error: unknown): string | null {
  return error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.length > 0
    ? error.digest
    : null;
}

/**
 * The error id of a screen: the digest of a server error (the same on the
 * server and in the browser), else a random id made in the browser after
 * the page starts, so the server's HTML and the browser's never differ.
 */
export function useErrorId(error?: unknown): string | null {
  const digest = digestOf(error);
  const [made, setMade] = useState<string | null>(null);
  useEffect(() => {
    if (!digest) {
      setMade(newErrorId());
    }
  }, [digest]);
  return digest ?? made;
}

/**
 * The error id and build of an error screen, with a Copy button that puts a
 * short report on the clipboard for the visitor to send.
 */
export function ErrorReference({ errorId }: { errorId: string | null }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    if (!errorId) {
      return;
    }
    try {
      await navigator.clipboard.writeText(reportText(errorId));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  // Until the browser has made an id, an empty row of the same height
  if (!errorId) {
    return <div aria-hidden="true" className="h-6" />;
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 text-muted-foreground text-xs">
      <span>
        Error id{" "}
        <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-foreground">
          {errorId}
        </code>
      </span>
      <span>
        Version{" "}
        <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-foreground">
          {versionLabel(BUILD_ID)}
        </code>
      </span>
      <Button onClick={copy} size="xs" type="button" variant="outline">
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {copied ? "Copied" : "Copy"}
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Error details copied" : ""}
      </span>
    </div>
  );
}
