// The markdown to block parser used by the renderer.

import type { Block, TextBlockType } from "@/lib/blocks";
import { makeRichText, parseInlineRichText } from "@/lib/blocks-inline";
import {
  normalizeMarkdownContent,
  parseCalloutAttributes,
  parseMarkdownTableRows,
} from "@/lib/blocks-markdown-helpers";

// A table block, its first row the column header. `index` is the block's
// position, used in its id and its rows' ids.
function tableBlock(rows: string[][], index: number) {
  return {
    object: "block",
    id: `md-table-${index}`,
    type: "table",
    has_children: true,
    table: {
      table_width: rows[0].length,
      has_column_header: true,
      has_row_header: false,
      children: [],
    },
    children: rows.map((row, rowIndex) => ({
      object: "block",
      id: `md-table-row-${index}-${rowIndex}`,
      type: "table_row",
      has_children: false,
      table_row: {
        cells: row.map((cell) => parseInlineRichText(cell)),
      },
    })),
  };
}

// Text blocks other than headings: lists, quotes and paragraphs
type BodyBlockType = Exclude<
  TextBlockType,
  "heading_1" | "heading_2" | "heading_3"
>;

// A block of inline markdown `text` with id `md-<idPrefix>-<index>`.
function textBlock(
  type: BodyBlockType,
  idPrefix: string,
  index: number,
  text: string
) {
  return {
    object: "block",
    id: `md-${idPrefix}-${index}`,
    type,
    has_children: false,
    [type]: {
      rich_text: parseInlineRichText(text),
      color: "default",
      children: [],
    },
  };
}

// One-line blocks, tried in this order; the first group is the text.
const LINE_BLOCKS: {
  pattern: RegExp;
  type: BodyBlockType;
  idPrefix: string;
}[] = [
  { pattern: /^\d+\.\s+(.+)$/, type: "numbered_list_item", idPrefix: "ol" },
  { pattern: /^- (.+)$/, type: "bulleted_list_item", idPrefix: "ul" },
  { pattern: /^>\s?(.+)$/, type: "quote", idPrefix: "quote" },
];

function lineTextBlock(line: string, index: number) {
  for (const { pattern, type, idPrefix } of LINE_BLOCKS) {
    const match = line.match(pattern);
    if (match) {
      return textBlock(type, idPrefix, index, match[1]);
    }
  }
  return null;
}

export function markdownToBlocks(markdown: string): Block[] {
  const lines = normalizeMarkdownContent(markdown).split("\n");
  const blocks: any[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (/^```/.test(trimmed)) {
      const language = trimmed.slice(3).trim() || "plain text";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      const codeText = codeLines.join("\n");
      blocks.push({
        object: "block",
        id: `md-code-${blocks.length}`,
        type: "code",
        has_children: false,
        code: {
          rich_text: makeRichText(codeText),
          language,
          caption: [],
        },
      });
      continue;
    }

    if (/^<callout\b/i.test(trimmed)) {
      const calloutLines = [line];
      while (
        i + 1 < lines.length &&
        !/<\/callout>\s*$/i.test(calloutLines[calloutLines.length - 1].trim())
      ) {
        i++;
        calloutLines.push(lines[i]);
      }
      if (i < lines.length) i++;

      const calloutRaw = calloutLines.join("\n").trim();
      const calloutMatch = calloutRaw.match(
        /^<callout\b([^>]*)>([\s\S]*?)<\/callout>$/i
      );

      if (calloutMatch) {
        const attrs = parseCalloutAttributes(calloutMatch[1] || "");
        const content = calloutMatch[2].trim();
        blocks.push({
          object: "block",
          id: `md-callout-${blocks.length}`,
          type: "callout",
          has_children: false,
          callout: {
            rich_text: parseInlineRichText(content),
            icon: { type: "emoji", emoji: attrs.icon },
            color: attrs.color,
            children: [],
          },
        });
      }
      continue;
    }

    if (/^<table\b/i.test(trimmed)) {
      const tableLines: string[] = [];
      while (i < lines.length) {
        tableLines.push(lines[i]);
        if (/<\/table>\s*$/i.test(lines[i].trim())) break;
        i++;
      }
      if (i < lines.length) i++;

      const tableRaw = tableLines.join("\n");
      const rowMatches = [
        ...tableRaw.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi),
      ];
      const parsedRows = rowMatches.map((rowMatch) =>
        [...rowMatch[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(
          (cellMatch) => cellMatch[1].trim()
        )
      );
      const tableRows = parsedRows.filter((r) => r.length > 0);

      if (tableRows.length > 0) {
        blocks.push(tableBlock(tableRows, blocks.length));
      }
      continue;
    }

    if (trimmed.startsWith("|") && i + 1 < lines.length) {
      const candidate = lines.slice(i, i + 3);
      const hasSeparator = /^\|?[\s:-]+(\|[\s:-]+)+\|?$/.test(
        candidate[1]?.trim() || ""
      );
      if (hasSeparator) {
        const tableBlockLines = [candidate[0]];
        i += 2; // skip header and separator
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          tableBlockLines.push(lines[i]);
          i++;
        }
        const rows = parseMarkdownTableRows(tableBlockLines);
        if (rows?.length) {
          blocks.push(tableBlock(rows, blocks.length));
          continue;
        }
      }
    }

    const imageMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]*)\)$/);
    if (imageMatch) {
      const [, alt, url] = imageMatch;
      if (url) {
        blocks.push({
          object: "block",
          id: `md-image-${blocks.length}`,
          type: "image",
          has_children: false,
          image: {
            type: "external",
            external: { url },
            caption: alt ? makeRichText(alt) : [],
          },
        });
      }
      i++;
      continue;
    }

    if (trimmed === "---") {
      blocks.push({
        object: "block",
        id: `md-divider-${blocks.length}`,
        type: "divider",
        has_children: false,
        divider: {},
      });
      i++;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      const type = `heading_${level}`;
      blocks.push({
        object: "block",
        id: `md-heading-${blocks.length}`,
        type,
        has_children: false,
        [type]: {
          rich_text: parseInlineRichText(content),
          color: "default",
          is_toggleable: false,
        },
      });
      i++;
      continue;
    }

    const todoMatch = trimmed.match(/^- \[( |x|X)\]\s+(.+)$/);
    if (todoMatch) {
      blocks.push({
        object: "block",
        id: `md-todo-${blocks.length}`,
        type: "to_do",
        has_children: false,
        to_do: {
          rich_text: parseInlineRichText(todoMatch[2]),
          checked: todoMatch[1].toLowerCase() === "x",
          color: "default",
          children: [],
        },
      });
      i++;
      continue;
    }

    const lineBlock = lineTextBlock(trimmed, blocks.length);
    if (lineBlock) {
      blocks.push(lineBlock);
      i++;
      continue;
    }

    const paragraphLines = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,3})\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^- /.test(lines[i].trim()) &&
      !/^>\s?/.test(lines[i].trim()) &&
      !/^```/.test(lines[i].trim()) &&
      !/^<table\b/i.test(lines[i].trim()) &&
      !/^!\[[^\]]*\]\([^)\s]*\)$/.test(lines[i].trim()) &&
      lines[i].trim() !== "---"
    ) {
      paragraphLines.push(lines[i]);
      i++;
    }

    blocks.push(
      textBlock(
        "paragraph",
        "p",
        blocks.length,
        paragraphLines.join("\n").trim()
      )
    );
  }

  return blocks as Block[];
}
