import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/* The browser's own calendar, clock and select list look nothing like the
   site. Days use components/ui/calendar.tsx with a typed date next to it,
   menus use components/ui/dropdown-menu.tsx. */

const ROOT = process.cwd();
const NATIVE_DATE =
  /\btype=\{?\s*["'](?:date|datetime-local|month|time|week)["']/;
const NATIVE_SELECT = /<select[\s>]|createElement\(\s*["']select["']/;
const COMMENT = /\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm;

function isNative(source: string) {
  const code = source.replace(COMMENT, "");
  return NATIVE_DATE.test(code) || NATIVE_SELECT.test(code);
}

function components() {
  const listed = spawnSync("git", ["ls-files", "--", "*.tsx"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  if (listed.status !== 0) {
    throw new Error(`git ls-files failed: ${listed.stderr}`);
  }
  return listed.stdout
    .split("\n")
    .filter((file) => file && existsSync(path.join(ROOT, file)));
}

describe("native fields", () => {
  test("no component opens the browser's own calendar or menu", () => {
    const files = components();
    expect(files.length).toBeGreaterThan(300);
    expect(
      files.filter((file) =>
        isNative(readFileSync(path.join(ROOT, file), "utf8"))
      )
    ).toEqual([]);
  });

  test("the check sees a native field and passes the shared ones", () => {
    for (const native of [
      '<Input type="date" />',
      '<input type={"datetime-local"} />',
      '<input\n  type="time"\n/>',
      '<select id="sort">',
      "<select\n  id={id}\n>",
      'createElement("select")',
    ]) {
      expect(isNative(native)).toBe(true);
    }
    for (const shared of [
      '<Calendar mode="range" />',
      "<Select value={sort}>",
      '<Input type="number" />',
      "/* not a <select> */",
    ]) {
      expect(isNative(shared)).toBe(false);
    }
  });
});
