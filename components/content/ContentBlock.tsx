"use client";

import React from "react";
import { LightboxTrigger } from "@/components/lightbox/site-lightbox";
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
import { BlockHeading } from "./block-heading";
import { getBlockTextLength, useBlockCharOffset } from "./block-text-length";
import { CALLOUT_COLORS } from "./callout-colors";
import { CodeBlock } from "./code-block";
import { imageCaptionOf, imageUrlOf } from "./content-images";
import { type HighlightTracker, renderRichText } from "./content-rich-text";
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
  const rich = (rt: any[]) =>
    renderRichText(rt, tracker, localHighlightIndex, blockOffset, onWordClick);
  const childBlocks = (blocks: any[]) =>
    blocks.map((child: any) => (
      <ContentBlock
        block={child}
        highlightedCodeMap={highlightedCodeMap}
        key={child.id}
      />
    ));

  switch (block.type) {
    case "paragraph": {
      const rt = block.paragraph.rich_text;
      return <p className="mb-4 text-muted-foreground leading-7">{rich(rt)}</p>;
    }

    case "heading_1":
      return (
        <BlockHeading id={block.id} level={1}>
          {rich(block.heading_1.rich_text)}
        </BlockHeading>
      );

    case "heading_2":
      return (
        <BlockHeading id={block.id} level={2}>
          {rich(block.heading_2.rich_text)}
        </BlockHeading>
      );

    case "heading_3":
      return (
        <BlockHeading id={block.id} level={3}>
          {rich(block.heading_3.rich_text)}
        </BlockHeading>
      );

    case "bulleted_list_item": {
      const rt = block.bulleted_list_item.rich_text;
      tracker.currentOffset = 2; // skip "- " prefix in extracted text
      return <li className="mt-2 text-muted-foreground">{rich(rt)}</li>;
    }

    case "numbered_list_item": {
      const rt = block.numbered_list_item.rich_text;
      return (
        <li className="mt-2 list-decimal text-muted-foreground">{rich(rt)}</li>
      );
    }

    case "quote": {
      const rt = block.quote.rich_text;
      tracker.currentOffset = 1; // skip opening `"` in extracted text
      return (
        <blockquote className="my-4 border-primary border-l-4 pl-4 italic">
          {rich(rt)}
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
            {rt.length > 0 && <div>{rich(rt)}</div>}
            {children.length > 0 && (
              <div className="[counter-reset:list-item] [&_li]:ml-5">
                {childBlocks(children)}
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
      const imageUrl = imageUrlOf(block);
      const caption = imageCaptionOf(block);

      if (!imageUrl) return null;

      return (
        <figure className="my-6">
          <LightboxTrigger
            className="group relative w-full overflow-hidden rounded-lg"
            itemId={block.id}
            label={caption ? `View image: ${caption}` : "View image"}
          >
            {(thumb) => (
              // biome-ignore lint/performance/noImgElement: Notion images come from many hosts
              // biome-ignore lint/correctness/useImageSize: Notion does not give the size; the lightbox measures it on load
              <img
                {...thumb}
                alt={caption || "Image"}
                className="my-0 h-auto w-full rounded-lg transition-transform duration-300 group-hover:scale-[1.01]"
                src={imageUrl}
              />
            )}
          </LightboxTrigger>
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
            {rich(rt)}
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
            <div key={col.id}>{childBlocks(col.children || [])}</div>
          ))}
        </div>
      );
    }

    case "column": {
      const children: any[] = (block as any).children || [];
      return <div>{childBlocks(children)}</div>;
    }

    default:
      return null;
  }
}
