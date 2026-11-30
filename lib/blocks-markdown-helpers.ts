// Small parsing helpers for the markdown block parser: table rows, callout
// attributes and content normalization.

export function parseMarkdownTableRows(lines: string[]): string[][] | null {
  const rows: string[][] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!(trimmed.startsWith("|") && trimmed.endsWith("|"))) return null;
    const row = trimmed
      .slice(1, -1)
      .split("|")
      .map((cell) => cell.trim());
    rows.push(row);
  }
  return rows.length > 0 ? rows : null;
}

export function parseCalloutAttributes(rawAttributes: string): {
  icon: string;
  color: string;
} {
  const iconMatch = rawAttributes.match(/icon\s*=\s*"([^"]+)"/i);
  const colorMatch = rawAttributes.match(/color\s*=\s*"([^"]+)"/i);

  const colorMap: Record<string, string> = {
    gray_bg: "gray_background",
    brown_bg: "brown_background",
    orange_bg: "orange_background",
    yellow_bg: "yellow_background",
    green_bg: "green_background",
    blue_bg: "blue_background",
    purple_bg: "purple_background",
    pink_bg: "pink_background",
    red_bg: "red_background",
  };

  const rawColor = (colorMatch?.[1] || "gray_bg").toLowerCase();

  return {
    icon: iconMatch?.[1] || "💡",
    color: colorMap[rawColor] || "gray_background",
  };
}

// Callout and HTML table tags, which may share a line with paragraph text:
// `open` matches text before an opening tag, `close` text after a closing tag.
const BLOCK_TAGS = [
  { open: /([^\n])(\s*<callout\b)/gi, close: /(<\/callout>)(\s*)([^\n])/gi },
  { open: /([^\n])(\s*<table\b)/gi, close: /(<\/table>)(\s*)([^\n])/gi },
];

export function normalizeMarkdownContent(markdown: string): string {
  let normalized = markdown.replace(/\r\n/g, "\n");

  // The markdown endpoint may return escaped newlines as literal "\n".
  // Decode when escaped newlines dominate (or when there are no real newlines)
  // so block parsing still works for headings/lists/callouts/tables.
  const escapedNewlineCount = (normalized.match(/\\n/g) || []).length;
  const actualNewlineCount = (normalized.match(/\n/g) || []).length;
  if (
    escapedNewlineCount > 0 &&
    (actualNewlineCount === 0 || escapedNewlineCount > actualNewlineCount)
  ) {
    normalized = normalized.replace(/\\n/g, "\n");
  }

  // Normalize custom block tags (callouts, tables) into predictable block
  // boundaries, so the block parser finds each on its own line.
  normalized = normalized.replace(/\s*<empty-block\s*\/>\s*/gi, "\n\n");
  for (const { open, close } of BLOCK_TAGS) {
    normalized = normalized.replace(
      open,
      (_, before, tag) => `${before}\n\n${tag.trimStart()}`
    );
    normalized = normalized.replace(
      close,
      (_, closeTag, _ws, after) => `${closeTag}\n\n${after}`
    );
  }

  return normalized;
}
