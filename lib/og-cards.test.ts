import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import cards from "@/data/og-cards.json";
import { savedOgCard } from "./og-cards";

const ROOT = process.cwd();
const OG_DIR = path.join(ROOT, "public", "og");
const MARKDOWN = /\.mdx?$/;
/* Drafts have no page; neither do hidden projects (lib/content.ts answers
   404 for them), so neither needs a card */
const NO_PAGE = /^(draft|hidden):\s*true\s*$/m;
const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---/;

const savedFiles = () =>
  fs
    .readdirSync(OG_DIR)
    .filter((file) => file.endsWith(".png"))
    .map((file) => file.slice(0, -".png".length))
    .sort();

/** Slugs of the posts or projects in content/<folder>, drafts left out */
function publishedSlugs(folder: string) {
  const dir = path.join(ROOT, "content", folder);
  return fs
    .readdirSync(dir)
    .filter((file) => MARKDOWN.test(file))
    .filter((file) => {
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      return !NO_PAGE.test(raw.match(FRONT_MATTER)?.[1] ?? "");
    })
    .map((file) => file.replace(MARKDOWN, ""));
}

const fix =
  "run `bun run build:og -- --skip-existing` to make the missing cards";

describe("saved share cards", () => {
  test("data/og-cards.json lists exactly the cards in public/og", () => {
    expect([...cards].sort()).toEqual(savedFiles());
  });

  test(`every published post has its own card (${fix})`, () => {
    const missing = publishedSlugs("blog").filter(
      (slug) => !savedOgCard(`/blog/${slug}`)
    );
    expect(missing).toEqual([]);
  });

  test(`every project has its own card (${fix})`, () => {
    const missing = publishedSlugs("projects").filter(
      (slug) => !savedOgCard(`/projects/${slug}`)
    );
    expect(missing).toEqual([]);
  });

  test("a saved card is a full URL to its file, a missing one is undefined", () => {
    const [name] = savedFiles().filter((file) => file.startsWith("blog-"));
    expect(savedOgCard(`/blog/${name.slice("blog-".length)}`)).toBe(
      `https://jiaweing.com/og/${name}.png`
    );
    expect(savedOgCard("/blog/no-post-has-this-slug")).toBeUndefined();
  });
});
