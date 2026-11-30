// Inline markdown to rich text parsing used by the markdown block parser.

export function makeRichText(text: string) {
  return text
    ? [{ type: "text", text: { content: text }, plain_text: text }]
    : [];
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function unescapeMarkdownPunctuation(value: string): string {
  return value.replace(/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g, "$1");
}

function makeRichTextSegment(
  text: string,
  options?: {
    bold?: boolean;
    italic?: boolean;
    strikethrough?: boolean;
    underline?: boolean;
    code?: boolean;
    href?: string;
  }
) {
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

export function parseInlineRichText(text: string): any[] {
  const normalized = unescapeMarkdownPunctuation(decodeHtmlEntities(text));
  const richText: any[] = [];
  // Alternatives in priority order:
  // 1. Links [text](url) — checked before bold/italic so nested markers inside link text are handled separately
  // 2. Bold-italic ***text*** — before **bold** to avoid partial match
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
      // [link text](url) — process nested bold/italic inside the link text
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
    } else if (match[4]) {
      // ***bold italic***
      richText.push(
        makeRichTextSegment(match[4], { bold: true, italic: true })
      );
    } else if (match[5]) {
      // **bold**
      richText.push(makeRichTextSegment(match[5], { bold: true }));
    } else if (match[6]) {
      // __bold__
      richText.push(makeRichTextSegment(match[6], { bold: true }));
    } else if (match[7]) {
      // *italic*
      richText.push(makeRichTextSegment(match[7], { italic: true }));
    } else if (match[8]) {
      // _italic_
      richText.push(makeRichTextSegment(match[8], { italic: true }));
    } else if (match[9]) {
      // ~~strikethrough~~
      richText.push(makeRichTextSegment(match[9], { strikethrough: true }));
    } else if (match[10]) {
      // `code`
      richText.push(makeRichTextSegment(match[10], { code: true }));
    } else if (match[11]) {
      // <u>underline</u>
      richText.push(makeRichTextSegment(match[11], { underline: true }));
    } else if (match[12]) {
      // <em>italic</em>
      richText.push(makeRichTextSegment(match[12], { italic: true }));
    } else if (match[13]) {
      // <strong>bold</strong>
      richText.push(makeRichTextSegment(match[13], { bold: true }));
    } else if (match[14]) {
      // <code>code</code>
      richText.push(makeRichTextSegment(match[14], { code: true }));
    } else if (match[15] && match[16]) {
      // <a href="url">text</a>
      richText.push(makeRichTextSegment(match[16], { href: match[15] }));
    }

    cursor = pattern.lastIndex;
  }

  if (cursor < normalized.length) {
    const remaining = normalized.slice(cursor);
    if (remaining) richText.push(makeRichTextSegment(remaining));
  }

  return richText.length > 0 ? richText : makeRichText(normalized);
}
