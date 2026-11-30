"use client";

import React from "react";
import { Frame } from "@/components/ui/frame";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Block } from "@/lib/blocks";
import { getBlockTextLength, useBlockCharOffset } from "./block-text-length";
import { CodeBlock } from "./code-block";
import {
  CALLOUT_COLORS,
  HeadingAnchor,
  handleCopyHeadingLink,
} from "./content-block-helpers";
import { type HighlightTracker, renderRichText } from "./content-rich-text";
import { ImageLightbox } from "./ImageLightbox";
import { useSpeechHighlight } from "./SpeechHighlightContext";

export function ContentBlock({
  block,
  allBlocks,
  highlightedCodeMap,
}: {
  block: Block;
  allBlocks?: Block[];
  highlightedCodeMap?: Record<string, string>;
}) {
  const { currentCharIndex, isSpeaking, autoScroll, onWordClick } =
    useSpeechHighlight();
  const blockOffset = allBlocks ? useBlockCharOffset(allBlocks, block.id) : 0;

  // Calculate the highlight position relative to this block
  const localHighlightIndex = isSpeaking ? currentCharIndex - blockOffset : -1;

  // Auto-scroll: scroll this block into view when it becomes the active block
  const blockLength = getBlockTextLength(block);
  const isActive =
    isSpeaking && localHighlightIndex >= 0 && localHighlightIndex < blockLength;

  React.useEffect(() => {
    if (!(isActive && autoScroll)) return;
    const el = document.querySelector(`[data-block-id="${block.id}"]`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [isActive, autoScroll, block.id]);

  // Create a tracker for this block's rendering
  const tracker: HighlightTracker = { currentOffset: 0 };

  switch (block.type) {
    case "paragraph": {
      const rt = block.paragraph.rich_text;
      return (
        <p className="mb-4 text-muted-foreground leading-7">
          {renderRichText(
            rt,
            tracker,
            localHighlightIndex,
            blockOffset,
            onWordClick
          )}
        </p>
      );
    }

    case "heading_1": {
      const rt = block.heading_1.rich_text;
      return (
        <h1
          className="group/heading mt-8 mb-4 flex cursor-pointer scroll-mt-44 items-start gap-2 font-medium text-2xl"
          id={block.id}
          onClick={() => handleCopyHeadingLink(block.id)}
        >
          <span className="min-w-0 whitespace-normal break-words">
            {renderRichText(
              rt,
              tracker,
              localHighlightIndex,
              blockOffset,
              onWordClick
            )}
          </span>
          <HeadingAnchor id={block.id} />
        </h1>
      );
    }

    case "heading_2": {
      const rt = block.heading_2.rich_text;
      return (
        <h2
          className="group/heading mt-6 mb-3 flex cursor-pointer scroll-mt-44 items-start gap-2 font-medium text-xl"
          id={block.id}
          onClick={() => handleCopyHeadingLink(block.id)}
        >
          <span className="min-w-0 whitespace-normal break-words">
            {renderRichText(
              rt,
              tracker,
              localHighlightIndex,
              blockOffset,
              onWordClick
            )}
          </span>
          <HeadingAnchor id={block.id} />
        </h2>
      );
    }

    case "heading_3": {
      const rt = block.heading_3.rich_text;
      return (
        <h3
          className="group/heading mt-4 mb-2 flex cursor-pointer scroll-mt-44 items-start gap-2 font-medium text-lg"
          id={block.id}
          onClick={() => handleCopyHeadingLink(block.id)}
        >
          <span className="min-w-0 whitespace-normal break-words">
            {renderRichText(
              rt,
              tracker,
              localHighlightIndex,
              blockOffset,
              onWordClick
            )}
          </span>
          <HeadingAnchor id={block.id} />
        </h3>
      );
    }

    case "bulleted_list_item": {
      const rt = block.bulleted_list_item.rich_text;
      tracker.currentOffset = 2; // skip "- " prefix in extracted text
      return (
        <li className="mt-2 text-muted-foreground">
          {renderRichText(
            rt,
            tracker,
            localHighlightIndex,
            blockOffset,
            onWordClick
          )}
        </li>
      );
    }

    case "numbered_list_item": {
      const rt = block.numbered_list_item.rich_text;
      return (
        <li className="mt-2 list-decimal text-muted-foreground">
          {renderRichText(
            rt,
            tracker,
            localHighlightIndex,
            blockOffset,
            onWordClick
          )}
        </li>
      );
    }

    case "quote": {
      const rt = block.quote.rich_text;
      tracker.currentOffset = 1; // skip opening `"` in extracted text
      return (
        <blockquote className="my-4 border-primary border-l-4 pl-4 italic">
          {renderRichText(
            rt,
            tracker,
            localHighlightIndex,
            blockOffset,
            onWordClick
          )}
        </blockquote>
      );
    }

    case "callout": {
      const rt = block.callout.rich_text;
      const children: any[] = (block as any).children || [];
      const calloutColor = CALLOUT_COLORS[block.callout.color ?? ""] ?? {
        frame: "",
        panel: "",
      };
      return (
        <div
          className={`my-4 flex items-start gap-3 leading-relaxed ${calloutColor.panel} rounded-md p-4`}
        >
          {block.callout.icon?.type === "emoji" && (
            <span className="text-base">{block.callout.icon.emoji}</span>
          )}
          <div className="flex-1 text-muted-foreground">
            {rt.length > 0 && (
              <div>
                {renderRichText(
                  rt,
                  tracker,
                  localHighlightIndex,
                  blockOffset,
                  onWordClick
                )}
              </div>
            )}
            {children.length > 0 && (
              <div className="[counter-reset:list-item] [&_li]:ml-5">
                {children.map((child: any) => (
                  <ContentBlock
                    block={child}
                    highlightedCodeMap={highlightedCodeMap}
                    key={child.id}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    case "code": {
      const code = block.code.rich_text.map((t: any) => t.plain_text).join("");
      const language = block.code.language;
      const highlightedHtml = highlightedCodeMap?.[block.id];
      return (
        <CodeBlock
          code={code}
          highlightedHtml={highlightedHtml}
          language={language}
        />
      );
    }

    case "image": {
      const imageUrl =
        block.image.type === "external"
          ? block.image.external.url
          : block.image.type === "file"
            ? block.image.file.url
            : "";
      const caption = block.image.caption?.[0]?.plain_text || "";

      if (!imageUrl) return null;

      return (
        <figure className="my-6">
          <ImageLightbox alt={caption || "Image"} src={imageUrl} />
          {caption && (
            <figcaption className="mt-2 text-center text-muted-foreground text-sm">
              {caption}
            </figcaption>
          )}
        </figure>
      );
    }

    case "to_do": {
      const rt = block.to_do.rich_text;
      const checked = block.to_do.checked;
      tracker.currentOffset = 4; // skip "[ ] " prefix in extracted text
      return (
        <div className="my-1 flex items-center space-x-2">
          <input
            checked={checked}
            className="h-4 w-4"
            readOnly
            type="checkbox"
          />
          <span className={checked ? "text-muted-foreground line-through" : ""}>
            {renderRichText(
              rt,
              tracker,
              localHighlightIndex,
              blockOffset,
              onWordClick
            )}
          </span>
        </div>
      );
    }

    case "table": {
      const hasColumnHeader = block.table.has_column_header;
      const hasRowHeader = block.table.has_row_header;
      const rows: any[] = (block as any).children || [];

      // Create a shared tracker for the entire table to maintain character offsets
      const tableTracker: HighlightTracker = { currentOffset: 0 };

      // Pre-render all rows in document order so the tracker advances correctly:
      // cell text → " | " separator (3 chars) → next cell → ... → "\n" at row end
      const allTableRows = rows.filter((row: any) => row.type === "table_row");
      const preRendered: React.ReactNode[][] = allTableRows.map((row: any) => {
        const cells = row.table_row.cells as any[][];
        const renderedCells = cells.map((cell, cellIndex) => {
          const content = renderRichText(
            cell,
            tableTracker,
            localHighlightIndex,
            blockOffset,
            onWordClick
          );
          if (cellIndex < cells.length - 1) {
            tableTracker.currentOffset += 3; // advance past " | "
          }
          return content;
        });
        tableTracker.currentOffset += 1; // advance past "\n"
        return renderedCells;
      });

      const preRenderedHeader = hasColumnHeader ? preRendered[0] : null;
      const preRenderedBody = hasColumnHeader
        ? preRendered.slice(1)
        : preRendered;

      return (
        <Frame className="w-full overflow-hidden py-0">
          <Table className="!mt-1.5 mb-1">
            {preRenderedHeader && (
              <TableHeader>
                <TableRow>
                  {preRenderedHeader.map((cellContent, cellIndex) => (
                    <TableHead
                      className="whitespace-normal break-words"
                      key={cellIndex}
                    >
                      {cellContent}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
            )}
            <TableBody>
              {preRenderedBody.map((rowCells, rowIndex) => (
                <TableRow key={rowIndex}>
                  {rowCells.map((cellContent, cellIndex) => (
                    <TableCell
                      className={
                        hasRowHeader && cellIndex === 0
                          ? "whitespace-normal break-words font-medium"
                          : "whitespace-normal break-words"
                      }
                      key={cellIndex}
                    >
                      {cellContent}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Frame>
      );
    }

    case "column_list": {
      const columns: any[] = (block as any).children || [];
      return (
        <div
          className="my-4 grid gap-6"
          style={{
            gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))`,
          }}
        >
          {columns.map((col: any) => (
            <div key={col.id}>
              {(col.children || []).map((child: any) => (
                <ContentBlock
                  block={child}
                  highlightedCodeMap={highlightedCodeMap}
                  key={child.id}
                />
              ))}
            </div>
          ))}
        </div>
      );
    }

    case "column": {
      const children: any[] = (block as any).children || [];
      return (
        <div>
          {children.map((child: any) => (
            <ContentBlock
              block={child}
              highlightedCodeMap={highlightedCodeMap}
              key={child.id}
            />
          ))}
        </div>
      );
    }

    default:
      return null;
  }
}
