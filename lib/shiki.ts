import type { BundledLanguage } from "shiki";
import { codeToHtml } from "shiki";
import type { Block } from "@/lib/blocks";

// Map code block language names to Shiki lang IDs
const LANGUAGE_MAP: Partial<Record<string, BundledLanguage>> = {
  abap: "abap",
  bash: "bash",
  shell: "bash",
  c: "c",
  "c++": "cpp",
  "c#": "csharp",
  clojure: "clojure",
  coffeescript: "coffeescript",
  css: "css",
  dart: "dart",
  diff: "diff",
  docker: "docker",
  elixir: "elixir",
  elm: "elm",
  erlang: "erlang",
  "f#": "fsharp",
  flow: "javascript",
  go: "go",
  graphql: "graphql",
  groovy: "groovy",
  haskell: "haskell",
  hcl: "hcl",
  html: "html",
  java: "java",
  javascript: "javascript",
  json: "json",
  julia: "julia",
  kotlin: "kotlin",
  latex: "latex",
  less: "less",
  lisp: "lisp",
  lua: "lua",
  makefile: "makefile",
  markdown: "markdown",
  matlab: "matlab",
  mermaid: "mermaid",
  "objective-c": "objc",
  ocaml: "ocaml",
  pascal: "pascal",
  perl: "perl",
  php: "php",
  powershell: "powershell",
  prolog: "prolog",
  protobuf: "proto",
  python: "python",
  r: "r",
  ruby: "ruby",
  rust: "rust",
  sass: "sass",
  scala: "scala",
  scheme: "scheme",
  scss: "scss",
  sql: "sql",
  swift: "swift",
  toml: "toml",
  typescript: "typescript",
  verilog: "verilog",
  vhdl: "vhdl",
  webassembly: "wasm",
  xml: "xml",
  yaml: "yaml",
  "java/c/c++/c#": "java",
};

function resolveLanguage(lang: string): BundledLanguage | null {
  if (
    !lang ||
    lang === "plain text" ||
    lang === "ascii art" ||
    lang === "notion formula" ||
    lang === "bnf" ||
    lang === "ebnf" ||
    lang === "glsl" ||
    lang === "livescript" ||
    lang === "llvm ir"
  ) {
    return null;
  }
  return LANGUAGE_MAP[lang.toLowerCase()] ?? null;
}

// Dual theme HTML: the .shiki rules in app/styles/scrollbar-shiki-book.css
// switch the colours between light and dark.
function toHtml(code: string, lang: BundledLanguage) {
  return codeToHtml(code, {
    lang,
    themes: {
      light: "github-light",
      dark: "github-dark",
    },
    defaultColor: false,
  });
}

/** Highlighted HTML for a content code block, or null for an unknown language */
export async function highlightCode(
  code: string,
  language: string
): Promise<string | null> {
  const lang = resolveLanguage(language);
  if (!lang) return null;

  try {
    return await toHtml(code, lang);
  } catch {
    return null;
  }
}

/** Highlighted HTML for a component docs snippet, escaped plain code if that fails */
export async function highlightSnippet(
  code: string,
  lang: "tsx" | "ts" | "bash" | "json"
): Promise<string> {
  try {
    return await toHtml(code, lang);
  } catch {
    const escaped = code
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
    return `<pre class="shiki"><code>${escaped}</code></pre>`;
  }
}

/** Highlighted HTML for each code block that has a known language, by block id */
export async function highlightCodeBlocks(
  blocks: Block[]
): Promise<Record<string, string>> {
  const highlighted: Record<string, string> = {};
  await Promise.all(
    blocks
      .filter((b) => b.type === "code")
      .map(async (block) => {
        const b = block as Extract<typeof block, { type: "code" }>;
        const code = b.code.rich_text.map((t) => t.plain_text).join("");
        const html = await highlightCode(code, b.code.language);
        if (html) highlighted[block.id] = html;
      })
  );
  return highlighted;
}
