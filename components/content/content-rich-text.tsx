"use client";

import React from "react";
import { linkTarget } from "@/lib/links";
import { buildSpeechTextMapping } from "@/lib/speech-text";
import { cn } from "@/lib/utils";
import { externalLinkHost, LinkFavicon } from "./link-favicon";

export interface HighlightTracker {
  currentOffset: number;
}

interface Annotations {
  bold?: boolean;
  italic?: boolean;
  strikethrough?: boolean;
  underline?: boolean;
  code?: boolean;
}

const NON_SPACE = /\S/;
const LEADING_WORD = /^\s*\S+/;
const FIRST_WORD = /^(\S+)/;

function applyAnnotations(
  node: React.ReactNode,
  { bold, italic, strikethrough, underline, code }: Annotations,
  isLink: boolean
): React.ReactNode {
  let out = node;
  if (code) {
    out = (
      <code className="rounded bg-muted px-1 py-0.5 font-mono text-foreground text-sm">
        {out}
      </code>
    );
  }
  if (bold) {
    out = <strong>{out}</strong>;
  }
  if (italic) {
    out = <em>{out}</em>;
  }
  if (strikethrough) {
    out = <s>{out}</s>;
  }
  if (underline && !isLink) {
    out = <u>{out}</u>;
  }
  return out;
}

export function renderRichText(
  richText: any[],
  tracker: HighlightTracker,
  highlightIndex: number,
  blockOffset?: number,
  onWordClick?: (absCharIndex: number) => void
): React.ReactNode {
  return richText.map((t, i) => {
    const annotations: Annotations = t.annotations || {};
    const plainText = t.plain_text;
    const { spokenText, spokenToOriginal } = buildSpeechTextMapping(plainText);
    const segmentStart = tracker.currentOffset;
    const segmentEnd = segmentStart + spokenText.length;
    tracker.currentOffset = segmentEnd;

    // Text styles are applied per piece, as link text may split in two
    const annotate = (node: React.ReactNode) =>
      applyAnnotations(node, annotations, Boolean(t.href));

    let content: React.ReactNode;

    // Word-level rendering: clickable words with per-word highlight
    if (onWordClick !== undefined && blockOffset !== undefined && !t.href) {
      // Build reverse mapping: original index → spoken index within this segment
      const originalToSpoken: number[] = new Array(plainText.length).fill(-1);
      for (let si = 0; si < spokenToOriginal.length; si++) {
        originalToSpoken[spokenToOriginal[si]] = si;
      }

      const tokens: React.ReactNode[] = [];
      const tokenRegex = /(\S+|\s+)/g;
      let match: RegExpExecArray | null;

      // biome-ignore lint/suspicious/noAssignInExpressions: intentional loop pattern
      while ((match = tokenRegex.exec(plainText)) !== null) {
        const token = match[0];
        const tokenOrigStart = match.index;
        const tokenIdx = tokens.length;

        if (/^\s+$/.test(token)) {
          tokens.push(<React.Fragment key={tokenIdx}>{token}</React.Fragment>);
          continue;
        }

        // Find first and last spoken char positions for this word token
        let spokenWordStart = -1;
        for (let p = tokenOrigStart; p < tokenOrigStart + token.length; p++) {
          if (originalToSpoken[p] !== -1) {
            spokenWordStart = originalToSpoken[p];
            break;
          }
        }
        let spokenWordEnd = -1;
        for (
          let p = tokenOrigStart + token.length - 1;
          p >= tokenOrigStart;
          p--
        ) {
          if (originalToSpoken[p] !== -1) {
            spokenWordEnd = originalToSpoken[p] + 1;
            break;
          }
        }

        // Local indices (relative to block) for highlight comparison
        const localWordStart =
          spokenWordStart >= 0 ? segmentStart + spokenWordStart : -1;
        const localWordEnd =
          spokenWordEnd >= 0 ? segmentStart + spokenWordEnd : -1;

        // Absolute index for seeking
        const absSeekIndex =
          spokenWordStart >= 0
            ? blockOffset + segmentStart + spokenWordStart
            : -1;

        const isHighlighted =
          highlightIndex >= 0 &&
          localWordStart >= 0 &&
          highlightIndex >= localWordStart &&
          highlightIndex < localWordEnd;

        tokens.push(
          <span
            className={cn(
              absSeekIndex >= 0 &&
                "cursor-pointer rounded transition-colors hover:bg-primary/10",
              isHighlighted &&
                "animate-pulse bg-primary/20 px-0.5 text-foreground"
            )}
            key={tokenIdx}
            onClick={
              absSeekIndex >= 0
                ? (e) => {
                    e.stopPropagation();
                    onWordClick(absSeekIndex);
                  }
                : undefined
            }
          >
            {token}
          </span>
        );
      }

      content = annotate(tokens);
    } else {
      // Fallback: highlight the current word without click support (e.g. links)
      const range =
        highlightIndex >= segmentStart &&
        highlightIndex < segmentEnd &&
        highlightIndex >= 0
          ? highlightedWord(
              plainText,
              spokenToOriginal[highlightIndex - segmentStart]
            )
          : null;
      const slice = (from: number, to: number) =>
        annotate(renderTextSlice(plainText, from, to, range));

      const host = t.href ? externalLinkHost(t.href) : null;
      if (host && NON_SPACE.test(plainText)) {
        // Keep the icon on the same line as the start of the link text
        const split = faviconSplitIndex(plainText, Boolean(annotations.code));
        content = (
          <>
            <span className="whitespace-nowrap">
              <LinkFavicon host={host} />
              {split > 0 && slice(0, split)}
            </span>
            {split < plainText.length && slice(split, plainText.length)}
          </>
        );
      } else {
        content = slice(0, plainText.length);
      }
    }

    if (t.href) {
      // A bare URL as link text has no spaces to wrap at: let it break
      // anywhere so it never pushes the page wider than the screen
      content = (
        <a
          className="wrap-anywhere underline underline-offset-2 transition-opacity hover:opacity-70"
          href={t.href}
          {...linkTarget(t.href)}
        >
          {content}
        </a>
      );
    }

    return <React.Fragment key={i}>{content}</React.Fragment>;
  });
}

/** Start and end, in the original text, of the word holding a spoken index */
function highlightedWord(
  plainText: string,
  mappedOriginalIndex: number | undefined
): [number, number] | null {
  if (mappedOriginalIndex === undefined) {
    return null;
  }
  const wordStartInRemaining = plainText
    .slice(mappedOriginalIndex)
    .search(NON_SPACE);
  if (wordStartInRemaining === -1) {
    return null;
  }
  const wordStart = mappedOriginalIndex + wordStartInRemaining;
  const wordEndMatch = plainText.slice(wordStart).match(FIRST_WORD);
  return [wordStart, wordStart + (wordEndMatch ? wordEndMatch[1].length : 0)];
}

/** Part of the text from `from` to `to`, marking where it meets `range` */
function renderTextSlice(
  plainText: string,
  from: number,
  to: number,
  range: [number, number] | null
): React.ReactNode {
  const start = range ? Math.max(range[0], from) : to;
  const end = range ? Math.min(range[1], to) : to;
  if (start >= end) {
    return plainText.slice(from, to);
  }
  return (
    <>
      {plainText.slice(from, start)}
      <mark className="animate-pulse rounded bg-primary/20 px-0.5 text-foreground">
        {plainText.slice(start, end)}
      </mark>
      {plainText.slice(end, to)}
    </>
  );
}

// A first word longer than this (a bare URL, say) may need to break, so
// only its first character stays on the icon's line
const MAX_NOWRAP_WORD = 24;

/** Where link text splits into the part kept on the icon's line and the
    part free to wrap: after the first word, or the first character when
    that word is very long. Inline code stays whole when short. */
function faviconSplitIndex(plainText: string, code: boolean): number {
  if (code) {
    return plainText.length <= MAX_NOWRAP_WORD ? plainText.length : 0;
  }
  const first = plainText.match(LEADING_WORD);
  if (!first) {
    return 0;
  }
  if (first[0].trim().length <= MAX_NOWRAP_WORD) {
    return first[0].length;
  }
  const lead = first[0].length - first[0].trimStart().length;
  const firstChar = Array.from(first[0].trimStart())[0] ?? "";
  return lead + firstChar.length;
}
