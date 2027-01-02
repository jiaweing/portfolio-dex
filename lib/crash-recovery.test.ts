import { describe, expect, test } from "bun:test";

import { claimCrashReload, isBrokenCodeError } from "./crash-recovery";
import { claimReload } from "./fresh-build";
import { memoryMarks } from "./test-marks";
import { parseClientErrorReport } from "./tracing";

const SAFARI = new TypeError(
  "(0,c.f) is not a function. (In '(0,c.f)()', '(0,c.f)' is undefined)"
);

describe("isBrokenCodeError", () => {
  test("knows a missing import in every browser's words", () => {
    expect(isBrokenCodeError(SAFARI)).toBe(true);
    for (const message of [
      "(0 , c.f) is not a function",
      "(0, c.$) is not a function",
      "Module 123 was instantiated because it was required from module 4, but the module factory is not available.",
      "Minified React error #130; visit https://react.dev/errors/130",
    ]) {
      expect(isBrokenCodeError(new Error(message))).toBe(true);
    }
    const chunk = new Error("Failed to load chunk /_next/static/chunks/a.js");
    chunk.name = "ChunkLoadError";
    expect(isBrokenCodeError(chunk)).toBe(true);
  });

  test("leaves ordinary bugs alone", () => {
    for (const message of [
      "posts.map is not a function",
      "undefined is not an object (evaluating 'a.b')",
      "Minified React error #1301; visit https://react.dev",
    ]) {
      expect(isBrokenCodeError(new TypeError(message))).toBe(false);
    }
    expect(isBrokenCodeError(null)).toBe(false);
  });
});

describe("claimCrashReload", () => {
  test("loads the page again once per build, then shows the error", () => {
    const marks = memoryMarks();
    const page = { build: "b1", marks: () => marks, online: true };
    expect(claimCrashReload(SAFARI, page)).toBe(true);
    expect(claimCrashReload(SAFARI, page)).toBe(false);
    expect(claimCrashReload(SAFARI, { ...page, build: "b2" })).toBe(true);
  });

  test("shares its one reload with the stale-code guard", () => {
    const marks = memoryMarks();
    const page = { build: "b1", marks: () => marks, online: true };
    claimReload(marks, { build: "b1", kind: "stale-code" });
    expect(claimCrashReload(SAFARI, page)).toBe(false);
  });

  test("not offline, not without storage, not for an ordinary bug", () => {
    const marks = memoryMarks();
    const page = { build: "b1", marks: () => marks, online: true };
    expect(claimCrashReload(SAFARI, { ...page, online: false })).toBe(false);
    expect(
      claimCrashReload(SAFARI, {
        ...page,
        marks: () => {
          throw new Error("SecurityError");
        },
      })
    ).toBe(false);
    expect(claimCrashReload(new Error("boom"), page)).toBe(false);
    expect(marks.keys()).toEqual([]);
  });
});

describe("the report of a crash", () => {
  const report = {
    build: "b1",
    errorId: "ab12cd34",
    kind: "render",
    message: String(SAFARI),
    stack: "f@https://jiaweing.com/_next/static/chunks/1a-2b.js:1:2345",
    url: "https://jiaweing.com/blog/a-post",
  };

  test("keeps Safari's stack, the build and how the page was opened", () => {
    expect(
      parseClientErrorReport({
        ...report,
        loadedBy: "back_forward",
        openSeconds: 912,
        reloading: true,
      })
    ).toMatchObject({
      ...report,
      loadedBy: "back_forward",
      openSeconds: 912,
      reloading: true,
    });
  });

  test("drops values that are not well formed", () => {
    const parsed = parseClientErrorReport({
      ...report,
      loadedBy: "me@x.com",
      openSeconds: -1,
      reloading: "yes",
    });
    expect(parsed?.loadedBy).toBeUndefined();
    expect(parsed?.openSeconds).toBeUndefined();
    expect(parsed?.reloading).toBeUndefined();
  });
});
