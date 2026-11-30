"use client";

import React from "react";
import { buildSpeechTextMapping } from "@/lib/speech-text";
import { cn } from "@/lib/utils";

export interface HighlightTracker {
  currentOffset: number;
}

export function renderRichText(
  richText: any[],
  tracker: HighlightTracker,
  highlightIndex: number,
  blockOffset?: number,
  onWordClick?: (absCharIndex: number) => void
): React.ReactNode {
  return richText.map((t, i) => {
    const { bold, italic, strikethrough, underline, code } =
      t.annotations || {};
    const plainText = t.plain_text;
    const { spokenText, spokenToOriginal } = buildSpeechTextMapping(plainText);
    const segmentStart = tracker.currentOffset;
    const segmentEnd = segmentStart + spokenText.length;
    tracker.currentOffset = segmentEnd;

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

      content = <>{tokens}</>;
    } else {
      // Fallback: highlight the current word without click support (e.g. links)
      if (
        highlightIndex >= segmentStart &&
        highlightIndex < segmentEnd &&
        highlightIndex >= 0
      ) {
        const spokenLocalIndex = highlightIndex - segmentStart;
        const mappedOriginalIndex = spokenToOriginal[spokenLocalIndex];
        if (mappedOriginalIndex === undefined) {
          content = plainText;
        } else {
          const remaining = plainText.slice(mappedOriginalIndex);
          const wordStartInRemaining = remaining.search(/\S/);
          if (wordStartInRemaining === -1) {
            content = plainText;
          } else {
            const wordStart = mappedOriginalIndex + wordStartInRemaining;
            const wordEndMatch = plainText.slice(wordStart).match(/^(\S+)/);
            const wordEnd =
              wordStart + (wordEndMatch ? wordEndMatch[1].length : 0);

            content = (
              <>
                {plainText.slice(0, wordStart)}
                <mark className="animate-pulse rounded bg-primary/20 px-0.5 text-foreground">
                  {plainText.slice(wordStart, wordEnd)}
                </mark>
                {plainText.slice(wordEnd)}
              </>
            );
          }
        }
      } else {
        content = plainText;
      }
    }

    if (code)
      content = (
        <code className="rounded bg-muted px-1 py-0.5 font-mono text-foreground text-sm">
          {content}
        </code>
      );
    if (bold) content = <strong>{content}</strong>;
    if (italic) content = <em>{content}</em>;
    if (strikethrough) content = <s>{content}</s>;
    if (underline && !t.href) content = <u>{content}</u>;

    if (t.href) {
      content = (
        <a
          className="underline underline-offset-2 transition-opacity hover:opacity-70"
          href={t.href}
          rel="noopener noreferrer"
          target="_blank"
        >
          {content}
        </a>
      );
    }

    return <React.Fragment key={i}>{content}</React.Fragment>;
  });
}
