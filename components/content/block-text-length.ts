import React from "react";
import type { Block } from "@/lib/blocks";
import { toSpeechText } from "@/lib/speech-text";

/** The text a run of rich text is read out as */
export function spokenText(richText: { plain_text: string }[]) {
  return richText.map((t) => toSpeechText(t.plain_text)).join("");
}

/** Characters the speech text gives a run of rich text */
function spokenLength(richText: { plain_text: string }[]) {
  return spokenText(richText).length;
}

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
      return spokenLength(block.paragraph.rich_text) + 2;
    case "heading_1":
      return spokenLength(block.heading_1.rich_text) + 2;
    case "heading_2":
      return spokenLength(block.heading_2.rich_text) + 2;
    case "heading_3":
      return spokenLength(block.heading_3.rich_text) + 2;
    case "bulleted_list_item":
      return 2 + spokenLength(block.bulleted_list_item.rich_text) + 1; // +2 for "- ", +1 for "\n"
    case "numbered_list_item":
      return spokenLength(block.numbered_list_item.rich_text) + 1; // +1 for "\n"
    case "quote":
      return 2 + spokenLength(block.quote.rich_text) + 2; // +2 for quotes
    case "callout":
      return spokenLength(block.callout.rich_text) + 2;
    case "to_do":
      return 4 + spokenLength(block.to_do.rich_text) + 1; // +4 for "[ ] ", +1 for "\n"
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
            (sum, cell) => sum + spokenLength(cell),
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
