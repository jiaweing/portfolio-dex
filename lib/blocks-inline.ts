// Inline markdown to rich text parsing used by the markdown block parser.

export function makeRichText(text: string) {
  return text
    ? [{ type: "text", text: { content: text }, plain_text: text }]
    : [];
}

const HTML_ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
};

// One pass, so "&amp;lt;" stays the text "&lt;" instead of becoming "<"
function decodeHtmlEntities(value: string): string {
  return value.replace(
    /&(?:amp|lt|gt|quot|#39);/g,
    (entity) => HTML_ENTITIES[entity] ?? entity
  );
}

function unescapeMarkdownPunctuation(value: string): string {
  return value.replace(/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g, "$1");
}

type SegmentStyle = {
  bold?: boolean;
  italic?: boolean;
  strikethrough?: boolean;
  underline?: boolean;
  code?: boolean;
  href?: string;
};

function makeRichTextSegment(text: string, options?: SegmentStyle) {
  return {
    type: "text",
    text: { content: text, link: options?.href ? { url: options.href } : null },
    plain_text: text,
    href: options?.href ?? null,
    annotations: {
      bold: Boolean(options?.bold),
      italic: Boolean(options?.italic),
      strikethrough: Boolean(options?.strikethrough),
      underline: Boolean(options?.underline),
      code: Boolean(options?.code),
      color: "default",
    },
  };
}

// Capture groups of the inline pattern below that hold styled text, in
// pattern order, with the style each gives.
const STYLED_GROUPS: [group: number, style: SegmentStyle][] = [
  [4, { bold: true, italic: true }], // ***bold italic***
  [5, { bold: true }], // **bold**
  [6, { bold: true }], // __bold__
  [7, { italic: true }], // *italic*
  [8, { italic: true }], // _italic_
  [9, { strikethrough: true }], // ~~strikethrough~~
  [10, { code: true }], // `code`
  [11, { underline: true }], // <u>underline</u>
  [12, { italic: true }], // <em>italic</em>
  [13, { bold: true }], // <strong>bold</strong>
  [14, { code: true }], // <code>code</code>
];

function styledSegment(match: RegExpExecArray) {
  for (const [group, style] of STYLED_GROUPS) {
    if (match[group]) {
      return makeRichTextSegment(match[group], style);
    }
  }
  return null;
}

export function parseInlineRichText(text: string): any[] {
  const normalized = unescapeMarkdownPunctuation(decodeHtmlEntities(text));
  const richText: any[] = [];
  // Alternatives in priority order:
  // 1. Links [text](url), checked before bold/italic so nested markers inside link text are handled separately
  // 2. Bold-italic ***text***, before **bold** to avoid partial match
  // 3. **bold** and __bold__
  // 4. *italic* and _italic_
  // 5. ~~strikethrough~~, `code`, HTML tags
  const pattern =
    /(\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)|\*\*\*([^*]+)\*\*\*|\*\*([^*]+)\*\*|__([^_]+)__|\*([^*]+)\*|_([^_]+)_|~~([^~]+)~~|`([^`]+)`|<u>(.*?)<\/u>|<em>(.*?)<\/em>|<strong>(.*?)<\/strong>|<code>(.*?)<\/code>|<a\s+href="((?:https?:\/\/|mailto:)[^"]+)"[^>]*>(.*?)<\/a>)/g;

  let cursor = 0;
  let match: RegExpExecArray | null;
  // biome-ignore lint/suspicious/noAssignInExpressions: iterative regex scanning
  while ((match = pattern.exec(normalized)) !== null) {
    if (match.index > cursor) {
      const plain = normalized.slice(cursor, match.index);
      if (plain) richText.push(makeRichTextSegment(plain));
    }

    if (match[2] && match[3]) {
      // [link text](url): process nested bold/italic inside the link text
      const linkText = match[2];
      const linkUrl = match[3];
      const boldItalicInner = linkText.match(/^\*\*\*(.+)\*\*\*$/);
      const boldInner = linkText.match(/^\*\*(.+)\*\*$|^__(.+)__$/);
      const italicInner = linkText.match(/^\*(.+)\*$|^_(.+)_$/);
      if (boldItalicInner) {
        richText.push(
          makeRichTextSegment(boldItalicInner[1], {
            href: linkUrl,
            bold: true,
            italic: true,
          })
        );
      } else if (boldInner) {
        richText.push(
          makeRichTextSegment(boldInner[1] ?? boldInner[2], {
            href: linkUrl,
            bold: true,
          })
        );
      } else if (italicInner) {
        richText.push(
          makeRichTextSegment(italicInner[1] ?? italicInner[2], {
            href: linkUrl,
            italic: true,
          })
        );
      } else {
        richText.push(makeRichTextSegment(linkText, { href: linkUrl }));
      }
    } else {
      const styled = styledSegment(match);
      if (styled) {
        richText.push(styled);
      } else if (match[15] && match[16]) {
        // <a href="url">text</a>
        richText.push(makeRichTextSegment(match[16], { href: match[15] }));
      }
    }

    cursor = pattern.lastIndex;
  }

  if (cursor < normalized.length) {
    const remaining = normalized.slice(cursor);
    if (remaining) richText.push(makeRichTextSegment(remaining));
  }

  return richText.length > 0 ? richText : makeRichText(normalized);
}
