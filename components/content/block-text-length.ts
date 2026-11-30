import React from "react";
import type { Block } from "@/lib/blocks";
import { toSpeechText } from "@/lib/speech-text";

export function useBlockCharOffset(
  blocks: Block[],
  targetBlockId: string
): number {
  return React.useMemo(() => {
    let offset = 0;
    for (const block of blocks) {
      if (block.id === targetBlockId) break;
      offset += getBlockTextLength(block);
    }
    return offset;
  }, [blocks, targetBlockId]);
}

export function getBlockTextLength(block: Block): number {
  switch (block.type) {
    case "paragraph":
      return (
        block.paragraph.rich_text.reduce(
          (sum, t) => sum + toSpeechText(t.plain_text).length,
          0
        ) + 2
      );
    case "heading_1":
      return (
        block.heading_1.rich_text.reduce(
          (sum, t) => sum + toSpeechText(t.plain_text).length,
          0
        ) + 2
      );
    case "heading_2":
      return (
        block.heading_2.rich_text.reduce(
          (sum, t) => sum + toSpeechText(t.plain_text).length,
          0
        ) + 2
      );
    case "heading_3":
      return (
        block.heading_3.rich_text.reduce(
          (sum, t) => sum + toSpeechText(t.plain_text).length,
          0
        ) + 2
      );
    case "bulleted_list_item":
      return (
        2 +
        block.bulleted_list_item.rich_text.reduce(
          (sum, t) => sum + toSpeechText(t.plain_text).length,
          0
        ) +
        1
      ); // +2 for "- ", +1 for "\n"
    case "numbered_list_item":
      return (
        block.numbered_list_item.rich_text.reduce(
          (sum, t) => sum + toSpeechText(t.plain_text).length,
          0
        ) + 1
      ); // +1 for "\n"
    case "quote":
      return (
        2 +
        block.quote.rich_text.reduce(
          (sum, t) => sum + toSpeechText(t.plain_text).length,
          0
        ) +
        2
      ); // +2 for quotes
    case "callout":
      return (
        block.callout.rich_text.reduce(
          (sum, t) => sum + toSpeechText(t.plain_text).length,
          0
        ) + 2
      );
    case "to_do":
      return (
        4 +
        block.to_do.rich_text.reduce(
          (sum, t) => sum + toSpeechText(t.plain_text).length,
          0
        ) +
        1
      ); // +4 for "[ ] ", +1 for "\n"
    case "code":
      return 0; // code blocks are skipped in extractTextFromBlocks
    case "table": {
      // Calculate text length for table cells
      const rows: any[] = (block as any).children || [];
      let tableLength = 0;
      for (const row of rows) {
        if (row.type === "table_row") {
          const cells = row.table_row.cells as any[][];
          const cellsTextLength = cells.reduce(
            (sum, cell) =>
              sum +
              cell.reduce(
                (s: number, t: any) => s + toSpeechText(t.plain_text).length,
                0
              ),
            0
          );
          const separatorLength = Math.max(0, cells.length - 1) * 3; // " | " between cells only
          tableLength += cellsTextLength + separatorLength + 1; // +1 for "\n"
        }
      }
      return tableLength + 1; // +1 for extra "\n" after all rows
    }
    case "column_list": {
      const columns: any[] = (block as any).children || [];
      let columnLength = 0;
      for (const col of columns) {
        const children: any[] = (col as any).children || [];
        for (const child of children) {
          columnLength += getBlockTextLength(child);
        }
      }
      return columnLength;
    }
    default:
      return 0;
  }
}
