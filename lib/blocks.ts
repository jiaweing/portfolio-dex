// The content block model the renderer, text to speech and table of contents
// are built around, and the plain text read from it.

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

export type TextBlockType =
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

/** The heading block types and the level each one is */
export const HEADING_LEVELS = {
  heading_1: 1,
  heading_2: 2,
  heading_3: 3,
} as const;

export const isHeading = (
  block: Block
): block is Extract<Block, { type: keyof typeof HEADING_LEVELS }> =>
  block.type in HEADING_LEVELS;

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
