"use client";

import { Check, Copy, Download } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { KitColour } from "@/components/brand-kit/data";
import { copied as copiedCue } from "@/components/site-sounds/cue";
import { cn } from "@/lib/utils";

const COPIED_MS = 1400;

/** Copies text and reports "copied" for a moment */
function useCopy() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
      }
    },
    []
  );

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    copiedCue();
    setCopied(true);
    if (timer.current) {
      clearTimeout(timer.current);
    }
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  };

  return { copied, copy };
}

/** A four point star, the sparkle of the 2026 print */
export function Star({
  className,
  fill,
  style,
}: {
  className?: string;
  fill: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      aria-hidden="true"
      className={cn("bk-star", className)}
      style={{ fill, ...style }}
      viewBox="-6 -6 112 112"
    >
      <path d="M50 0Q57 43 100 50Q57 57 50 100Q43 57 0 50Q43 43 50 0Z" />
    </svg>
  );
}

/** A small download link under a sample: "SVG", "PNG" and so on */
export function FileLink({
  href,
  children,
  label,
}: {
  href: string;
  children: ReactNode;
  label: string;
}) {
  return (
    <a
      aria-label={label}
      className="inline-flex items-center gap-1 rounded-full bg-background px-2.5 py-1 font-semibold text-foreground text-xs transition-colors hover:bg-foreground hover:text-background"
      download
      href={href}
    >
      <Download aria-hidden="true" className="size-3" />
      {children}
    </a>
  );
}

/** One way to write the name: press the row to copy it */
export function NameRow({ label, value }: { label: string; value: string }) {
  const { copied, copy } = useCopy();
  return (
    <button
      className="group flex w-full items-baseline justify-between gap-4 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-background"
      onClick={() => copy(value)}
      type="button"
    >
      <span className="w-24 shrink-0 text-muted-foreground text-sm">
        {label}
      </span>
      <span className="flex-1 font-semibold text-foreground text-lg">
        {value}
      </span>
      <span
        aria-live="polite"
        className={cn(
          "flex items-center gap-1 text-xs transition-opacity",
          copied
            ? "text-foreground opacity-100"
            : "text-muted-foreground opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
        )}
      >
        {copied ? (
          <Check aria-hidden="true" className="size-3.5" />
        ) : (
          <Copy aria-hidden="true" className="size-3.5" />
        )}
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}

/** A colour: press it to copy the hex value */
export function Swatch({
  colour,
  className,
  big = false,
}: {
  colour: KitColour;
  className?: string;
  big?: boolean;
}) {
  const { copied, copy } = useCopy();
  return (
    <button
      aria-label={`Copy ${colour.name}, ${colour.hex}`}
      className={cn("bk-swatch rounded-2xl p-4", className)}
      data-dark={colour.dark ? "true" : undefined}
      onClick={() => copy(colour.hex)}
      style={{ backgroundColor: colour.oklch }}
      type="button"
    >
      <span>
        <span className={cn("bk-display block", big ? "text-3xl" : "text-sm")}>
          {colour.name}
        </span>
        {colour.note && (
          <span className="mt-1 block text-sm opacity-75">{colour.note}</span>
        )}
      </span>
      <span className="block tabular-nums leading-snug">
        <span className={cn("block font-bold", big ? "text-lg" : "text-sm")}>
          {colour.hex}
        </span>
        <span className={cn("block text-xs opacity-75", !big && "sr-only")}>
          RGB {colour.rgb}
        </span>
        <span className={cn("block text-xs opacity-75", !big && "sr-only")}>
          {colour.oklch}
        </span>
      </span>
      {copied && (
        <span aria-live="polite" className="bk-copied">
          Copied
        </span>
      )}
    </button>
  );
}

/** A bio with a button that copies it */
export function BioCard({
  name,
  text,
  className,
}: {
  name: string;
  text: string;
  className?: string;
}) {
  const { copied, copy } = useCopy();
  const words = text.split(" ").length;
  return (
    <div
      className={cn("flex flex-col gap-4 rounded-3xl bg-muted p-5", className)}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-foreground">
          {name}
          <span className="ml-2 font-normal text-muted-foreground text-sm">
            {words} words
          </span>
        </h3>
        <button
          className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 font-semibold text-background text-xs transition-transform hover:-translate-y-0.5 active:translate-y-0"
          onClick={() => copy(text)}
          type="button"
        >
          {copied ? (
            <Check aria-hidden="true" className="size-3.5" />
          ) : (
            <Copy aria-hidden="true" className="size-3.5" />
          )}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <p className="text-foreground/85 leading-relaxed">{text}</p>
    </div>
  );
}
