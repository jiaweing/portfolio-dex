// Content types and the markdown to block parser used by the renderer.
// Blocks keep the shape the renderer, text to speech and table of contents
// are built around.

import { markdownToBlocks as parseMarkdownToBlocks } from "@/lib/blocks-markdown";

export type RichText = {
  type?: string;
  plain_text: string;
  href?: string | null;
  text?: { content: string; link?: { url: string } | null };
  annotations?: {
    bold?: boolean;
    italic?: boolean;
    strikethrough?: boolean;
    underline?: boolean;
    code?: boolean;
    color?: string;
  };
};

type BlockBase = {
  object?: "block";
  id: string;
  has_children?: boolean;
  children?: Block[];
};

type TextPayload = {
  rich_text: RichText[];
  color?: string;
  is_toggleable?: boolean;
  children?: Block[];
};

type TextBlockType =
  | "paragraph"
  | "heading_1"
  | "heading_2"
  | "heading_3"
  | "bulleted_list_item"
  | "numbered_list_item"
  | "quote";

type TextBlock = {
  [T in TextBlockType]: BlockBase & { type: T } & Record<T, TextPayload>;
}[TextBlockType];

type ImageSource =
  | { type: "external"; external: { url: string } }
  | { type: "file"; file: { url: string } };

export type Block =
  | TextBlock
  | (BlockBase & {
      type: "to_do";
      to_do: TextPayload & { checked: boolean };
    })
  | (BlockBase & {
      type: "callout";
      callout: TextPayload & {
        icon?: { type: "emoji"; emoji: string };
      };
    })
  | (BlockBase & {
      type: "code";
      code: { rich_text: RichText[]; language: string; caption: RichText[] };
    })
  | (BlockBase & { type: "divider"; divider: Record<string, never> })
  | (BlockBase & {
      type: "table";
      table: {
        table_width: number;
        has_column_header: boolean;
        has_row_header: boolean;
      };
    })
  | (BlockBase & { type: "table_row"; table_row: { cells: RichText[][] } })
  | (BlockBase & {
      type: "image";
      image: ImageSource & { caption?: RichText[] };
    })
  | (BlockBase & { type: "column_list" | "column" });

// Types
export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  date: string;
  lastEdited?: string;
  description: string;
  tags: string[];
  tagColors?: Record<string, string>;
  postTags?: string[];
  cover?: string;
  readingTime: number; // in minutes
  pinned?: boolean;
}

export interface Page {
  id: string;
  slug: string;
  title: string;
  content?: string;
  cover?: string;
  lastEdited: string;
  description?: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  description: string;
  url?: string;
  github?: string;
  techStack: string[];
  badges: { name: string; color: string }[];
  status: string;
  cover?: string;
  logo?: string;
  year: string;
  screenshots: string[];
  lastEdited?: string;
}

// Helper: Block to Plain Text
export function blockToPlainText(block: any): string {
  if (!block) return "";
  const type = block.type;
  const blockData = block[type];
  if (!blockData) return "";

  switch (type) {
    case "paragraph":
    case "heading_1":
    case "heading_2":
    case "heading_3":
    case "bulleted_list_item":
    case "numbered_list_item":
    case "quote":
    case "callout":
      return (
        blockData.rich_text?.map((text: any) => text.plain_text).join("") || ""
      );
    case "code":
      return (
        blockData.rich_text?.map((text: any) => text.plain_text).join("") || ""
      );
    default:
      return "";
  }
}

// Helper: Extract plain text description from blocks
export function extractDescriptionFromBlocks(
  blocks: Block[],
  maxLength = 160
): string {
  const texts: string[] = [];
  for (const block of blocks) {
    const text = blockToPlainText(block).trim();
    if (text) {
      texts.push(text);
      if (texts.join(" ").length >= maxLength) break;
    }
  }
  const combined = texts.join(" ");
  return combined.length > maxLength
    ? `${combined.slice(0, maxLength).trimEnd()}…`
    : combined;
}

// Helper: Calculate reading time from blocks (in minutes)
export function calculateReadingTime(blocks: Block[]): number {
  const wordsPerMinute = 200;
  let wordCount = 0;

  function countWordsInBlock(block: any): void {
    const text = blockToPlainText(block).trim();
    if (text) {
      wordCount += text.split(/\s+/).filter(Boolean).length;
    }
    // Count words in nested children
    if (block.children) {
      for (const child of block.children) {
        countWordsInBlock(child);
      }
    }
  }

  for (const block of blocks) {
    // Stop at the References section
    if (
      (block.type === "heading_1" ||
        block.type === "heading_2" ||
        block.type === "heading_3") &&
      blockToPlainText(block).trim().toLowerCase() === "references"
    )
      break;
    countWordsInBlock(block);
  }

  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
}

export interface StackItem {
  id: string;
  name: string;
  description: string;
  url: string;
  category: string;
  categoryColor: string;
  platforms: { name: string; color: string }[];
  hideFavicon: boolean;
}

export const markdownToBlocks = parseMarkdownToBlocks;
