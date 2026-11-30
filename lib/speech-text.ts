import type { Block, RichText } from "@/lib/blocks";

const URL_REGEX = /(?:https?:\/\/|www\.)\S+/gi;
const EMOJI_REGEX = /[\p{Extended_Pictographic}\uFE0F]/gu;

interface SpeechTextMapping {
  spokenText: string;
  spokenToOriginal: number[];
}

export function buildSpeechTextMapping(text: string): SpeechTextMapping {
  if (!text) {
    return { spokenText: "", spokenToOriginal: [] };
  }

  const ignored = new Array<boolean>(text.length).fill(false);

  for (const pattern of [URL_REGEX, EMOJI_REGEX]) {
    for (const match of text.matchAll(pattern)) {
      const start = match.index ?? -1;
      if (start < 0) continue;
      const end = start + match[0].length;
      for (let i = start; i < end && i < text.length; i++) {
        ignored[i] = true;
      }
    }
  }

  let spokenText = "";
  const spokenToOriginal: number[] = [];

  for (let i = 0; i < text.length; i++) {
    if (ignored[i]) continue;
    spokenText += text[i];
    spokenToOriginal.push(i);
  }

  return { spokenText, spokenToOriginal };
}

export function toSpeechText(text: string): string {
  return buildSpeechTextMapping(text).spokenText;
}

/** The text a run of rich text is read out as */
export function spokenText(richText: { plain_text: string }[]) {
  return richText.map((t) => toSpeechText(t.plain_text)).join("");
}

const HEADINGS = new Set<Block["type"]>([
  "heading_1",
  "heading_2",
  "heading_3",
]);

/** A read out block's rich text: every type in WRAP keeps it in `rich_text` */
const richTextOf = (block: Block) =>
  (block as unknown as Record<string, { rich_text: RichText[] }>)[block.type]
    .rich_text;

/** The blocks that are read out, with what goes before and after their
    spoken text */
const WRAP: Partial<Record<Block["type"], [string, string]>> = {
  paragraph: ["", "\n\n"],
  heading_1: ["", "\n\n"],
  heading_2: ["", "\n\n"],
  heading_3: ["", "\n\n"],
  callout: ["", "\n\n"],
  bulleted_list_item: ["- ", "\n"],
  numbered_list_item: ["", "\n"],
  quote: ['"', '"\n\n'],
  to_do: ["[ ] ", "\n"],
};

/**
 * The text one block is read out as by the blog player. The highlight in
 * the post measures blocks with this too, so the two always line up. Code
 * blocks, images and dividers are not read.
 */
export function blockSpeechText(block: Block): string {
  const wrap = WRAP[block.type];
  if (wrap) {
    return wrap[0] + spokenText(richTextOf(block)) + wrap[1];
  }
  if (block.type === "table") {
    const rows = (block.children ?? []).flatMap((row) =>
      row.type === "table_row"
        ? [`${row.table_row.cells.map(spokenText).join(" | ")}\n`]
        : []
    );
    return `${rows.join("")}\n`;
  }
  if (block.type === "column_list") {
    return (block.children ?? [])
      .map((column) => blocksSpeechText(column.children ?? []))
      .join("");
  }
  return "";
}

/** The text a run of blocks is read out as, up to a References heading */
export function blocksSpeechText(blocks: Block[]): string {
  let text = "";
  for (const block of blocks) {
    if (
      HEADINGS.has(block.type) &&
      spokenText(richTextOf(block)).trim().toLowerCase() === "references"
    ) {
      break;
    }
    text += blockSpeechText(block);
  }
  return text.trim();
}
