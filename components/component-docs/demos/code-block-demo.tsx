import { CodeBlock } from "@/registry/jiaweing/code-block/code-block";

const LAYOUT = `import { ScrollProgress } from "@/components/scroll-progress";

export default function PostLayout({ children }) {
  return (
    <>
      {/* Follows the page as it is read */}
      <ScrollProgress className="fixed inset-x-0 top-0 z-50" />
      <article>{children}</article>
    </>
  );
}`;

const INSTALL =
  "bunx --bun shadcn@latest add https://jiaweing.com/r/code-block.json";

// A real page gets its highlighted HTML from Shiki on the server, with a light
// and a dark theme. This small painter stands in for it and writes the same
// two colour variables on each token, so the demo needs no highlighter.
const TOKEN =
  /(\{\/\*.*?\*\/\})|("[^"]*")|\b(import|from|export|default|function|return)\b|(<\/?[A-Za-z]+)/g;

const COLORS = {
  comment: ["#6A737D", "#8B949E"],
  string: ["#032F62", "#9ECBFF"],
  keyword: ["#D73A49", "#F97583"],
  tag: ["#22863A", "#85E89D"],
};

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function paint(code: string) {
  let html = "";
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    let kind: keyof typeof COLORS = "tag";
    if (match[1]) {
      kind = "comment";
    } else if (match[2]) {
      kind = "string";
    } else if (match[3]) {
      kind = "keyword";
    }
    const [light, dark] = COLORS[kind];
    const start = match.index ?? 0;
    html += escapeHtml(code.slice(last, start));
    html += `<span style="--shiki-light:${light};--shiki-dark:${dark}">${escapeHtml(match[0])}</span>`;
    last = start + match[0].length;
  }
  html += escapeHtml(code.slice(last));
  return `<pre class="shiki"><code>${html}</code></pre>`;
}

const LAYOUT_HTML = paint(LAYOUT);

export default function CodeBlockDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <CodeBlock code={LAYOUT} highlightedHtml={LAYOUT_HTML} language="tsx" />
      {/* With no highlighted HTML the code shows as plain text */}
      <CodeBlock code={INSTALL} language="bash" />
    </div>
  );
}
