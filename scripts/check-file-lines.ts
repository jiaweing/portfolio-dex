// Blocks commits that leave any source file at 500 lines or more.
// Usage:
//   bun scripts/check-file-lines.ts          checks staged files (pre-commit)
//   bun scripts/check-file-lines.ts --all    checks every tracked file
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const MAX_LINES = 500;

const CHECKED =
  /\.(ts|tsx|js|jsx|mjs|cjs|css|scss|md|mdx|json|jsonc|yml|yaml|sh|py)$/;
// Data, prose, generated output, vendored shadcn parts and lockfiles are not
// hand written code, so they are exempt.
const EXEMPT = [
  /(^|\/)(bun\.lockb?|package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/,
  /(^|\/)public\//,
  /^content\//, // blog posts and site data (stack.json and so on)
  /^data\/.*\.json$/,
  /^data\/social-growth\.ts$/, // written by scripts/scrape-social-stats.ts
  /^components\/ui\//, // shadcn parts, owned by the shadcn CLI
  /(^|\/)registry\.json$/,
  /\.min\.(js|css)$/,
  /(^|\/)next-env\.d\.ts$/,
];

function git(args: string[]): string {
  const res = spawnSync("git", args, {
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
  });
  if (res.status !== 0) {
    throw new Error(`git ${args.join(" ")} failed: ${res.stderr}`);
  }
  return res.stdout;
}

function countLines(text: string): number {
  if (text.length === 0) {
    return 0;
  }
  const newlines = text.split("\n").length - 1;
  return text.endsWith("\n") ? newlines : newlines + 1;
}

const all = process.argv.includes("--all");
const files = (
  all
    ? git(["ls-files"])
    : git(["diff", "--cached", "--name-only", "--diff-filter=ACMR"])
)
  .split("\n")
  .map((f) => f.trim())
  .filter(
    (f) =>
      f &&
      CHECKED.test(f) &&
      !EXEMPT.some((re) => re.test(f)) &&
      (!all || existsSync(f))
  );

const tooLong: { file: string; lines: number }[] = [];
for (const file of files) {
  // Read the staged copy, so the check matches what is being committed.
  const text = all ? readFileSync(file, "utf8") : git(["show", `:${file}`]);
  const lines = countLines(text);
  if (lines >= MAX_LINES) {
    tooLong.push({ file, lines });
  }
}

if (tooLong.length > 0) {
  tooLong.sort((a, b) => b.lines - a.lines);
  console.error(
    `\nThese files have ${MAX_LINES} lines or more. Split them into smaller modules:\n`
  );
  for (const { file, lines } of tooLong) {
    console.error(`  ${String(lines).padStart(6)}  ${file}`);
  }
  console.error("");
  process.exit(1);
}
