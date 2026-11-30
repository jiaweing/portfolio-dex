import { codeToHtml } from "shiki";

// Server-side highlighting for the component docs. Same dual theme as the
// blog's code blocks (lib/shiki.ts), so the colours follow light and dark
// through the .shiki rules in app/styles/scrollbar-shiki-book.css.
export async function highlight(
  code: string,
  lang: "tsx" | "ts" | "bash" | "json"
): Promise<string> {
  try {
    return await codeToHtml(code, {
      lang,
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: false,
    });
  } catch {
    const escaped = code
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
    return `<pre class="shiki"><code>${escaped}</code></pre>`;
  }
}
