"use client";

import { Check, Copy } from "lucide-react";
import { type ComponentProps, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

type CodeBlockProps = Omit<ComponentProps<"div">, "children"> & {
  /** The code as plain text. It is shown as it is and it is what gets copied. */
  code: string;
  /** Shown above the code, such as "tsx" or a file name */
  language?: string;
  /**
   * The same code as highlighted HTML, for example from Shiki on the server.
   * It is put on the page as it is, so only pass HTML you made yourself.
   */
  highlightedHtml?: string;
  /** Called after the code reached the clipboard, for example to show a toast */
  onCopied?: (code: string) => void;
  /** How long the tick stays after a copy, in milliseconds */
  copiedFor?: number;
  /** Labels for the copy button, for other languages */
  labels?: Partial<Record<"copy" | "copied", string>>;
};

const DEFAULT_LABELS = {
  copy: "Copy code",
  copied: "Copied",
};

// Shiki's dual themes write both colours on every token as variables. These
// two rules pick the one for the theme in use.
const THEME_CSS = `
[data-slot="code-block"] .shiki,
[data-slot="code-block"] .shiki span { color: var(--shiki-light); }
.dark [data-slot="code-block"] .shiki,
.dark [data-slot="code-block"] .shiki span { color: var(--shiki-dark); }
`;

/**
 * A framed code block with the language on top and a copy button. Pass
 * highlighted HTML from Shiki, or leave it out for plain text. Long lines
 * scroll sideways inside the frame.
 */
function CodeBlock({
  code,
  language = "plain text",
  highlightedHtml,
  onCopied,
  copiedFor = 1500,
  labels: labelsProp,
  className,
  ...props
}: CodeBlockProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // No clipboard here, such as a page that is not served over https
      return;
    }
    setCopied(true);
    onCopied?.(code);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), copiedFor);
  };

  return (
    <div
      className={cn(
        "relative flex min-w-0 flex-col rounded-2xl bg-muted/72 p-1",
        className
      )}
      data-slot="code-block"
      {...props}
    >
      <style>{THEME_CSS}</style>
      <div className="flex items-center justify-between gap-2 px-4 py-2">
        <span className="truncate text-muted-foreground text-xs">
          {language}
        </span>
        <button
          aria-label={copied ? labels.copied : labels.copy}
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          data-slot="code-block-copy"
          onClick={copy}
          type="button"
        >
          {copied ? (
            <Check aria-hidden="true" className="size-3.5" />
          ) : (
            <Copy aria-hidden="true" className="size-3.5" />
          )}
        </button>
        {/* Tells screen readers that the copy worked */}
        <span aria-live="polite" className="sr-only">
          {copied ? labels.copied : ""}
        </span>
      </div>
      <div
        className="overflow-hidden rounded-xl border bg-background bg-clip-padding shadow-xs/5"
        data-slot="code-block-panel"
      >
        {highlightedHtml ? (
          <div
            className="overflow-x-auto p-4 text-sm [&_pre]:m-0! [&_pre]:bg-transparent! [&_pre]:p-0!"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: highlighter output the caller made and trusts
            dangerouslySetInnerHTML={{ __html: highlightedHtml }}
          />
        ) : (
          <pre className="m-0 overflow-x-auto bg-transparent p-4 text-foreground text-sm">
            <code>{code}</code>
          </pre>
        )}
      </div>
    </div>
  );
}

export { CodeBlock, type CodeBlockProps };
