import { describe, expect, test } from "bun:test";

import { isForeignError } from "./error-report";
import {
  formatErrorReport,
  isValidRequestId,
  newErrorId,
  parseClientErrorReport,
  resolveRequestId,
  scrubSecrets,
  stripUrlQuery,
} from "./tracing";

const HEX_ID = /^[0-9a-f]{8}$/;

describe("request and error ids", () => {
  test("keeps a well formed request id and replaces anything else", () => {
    expect(resolveRequestId("abc12345-run")).toBe("abc12345-run");
    expect(resolveRequestId("bad id with spaces")).not.toBe(
      "bad id with spaces"
    );
    expect(isValidRequestId(resolveRequestId(null))).toBe(true);
    expect(isValidRequestId("x".repeat(65))).toBe(false);
  });

  test("an error id is 8 hex characters", () => {
    expect(newErrorId()).toMatch(HEX_ID);
  });

  test("the copied text lists id, version, page and time", () => {
    const text = formatErrorReport({
      errorId: "ab12cd34",
      page: "https://jiaweing.com/blog",
      time: new Date("2026-12-14T00:00:00Z"),
      version: "",
    });
    expect(text).toBe(
      [
        "Error id: ab12cd34",
        "Version: dev",
        "Page: https://jiaweing.com/blog",
        "Time: 2026-12-14T00:00:00.000Z",
      ].join("\n")
    );
  });
});

describe("scrubSecrets", () => {
  test("takes out emails, tokens, keys and secret pairs", () => {
    const out = scrubSecrets(
      "mail me@x.com Bearer abcdefgh123 eyJhbGciOiJI.eyJzdWIiOiIx.sig sk_live_abcdefghijklmnop password=hunter2 token: zzz"
    );
    expect(out).not.toContain("me@x.com");
    expect(out).not.toContain("abcdefgh123");
    expect(out).not.toContain("eyJhbGciOiJI");
    expect(out).not.toContain("sk_live_abcdefghijklmnop");
    expect(out).not.toContain("hunter2");
    expect(out).not.toContain("zzz");
    expect(out).toContain("[email]");
  });

  test("drops the query and hash of an address", () => {
    expect(stripUrlQuery("https://a.com/p?token=1#x")).toBe("https://a.com/p");
    expect(stripUrlQuery("/p")).toBe("/p");
  });
});

describe("parseClientErrorReport", () => {
  const good = {
    errorId: "ab12cd34",
    kind: "error",
    message: "TypeError: x is undefined, from me@x.com",
    stack: "at f (https://jiaweing.com/_next/a.js?token=abc:1:2)",
    url: "https://jiaweing.com/blog?secret=1",
    screen: "390x844",
    build: "abc123",
  };

  test("reads a report and scrubs it again", () => {
    const report = parseClientErrorReport(good);
    expect(report?.url).toBe("https://jiaweing.com/blog");
    expect(report?.message).toContain("[email]");
    expect(report?.stack).toContain("token=[redacted]");
    expect(report?.screen).toBe("390x844");
  });

  test("refuses what is not a report", () => {
    expect(parseClientErrorReport(null)).toBeNull();
    expect(parseClientErrorReport({ ...good, kind: "other" })).toBeNull();
    expect(parseClientErrorReport({ ...good, errorId: "<b>" })).toBeNull();
    expect(parseClientErrorReport({ ...good, message: "" })).toBeNull();
  });

  test("drops fields that are not well formed", () => {
    const report = parseClientErrorReport({
      ...good,
      screen: "big",
      build: "a b",
    });
    expect(report?.screen).toBeUndefined();
    expect(report?.build).toBeUndefined();
  });
});

describe("isForeignError", () => {
  const origin = "https://jiaweing.com";

  test("leaves out other sites, extensions and browser noise", () => {
    expect(isForeignError({ message: "Script error." }, origin)).toBe(true);
    expect(
      isForeignError({ message: "ResizeObserver loop limit exceeded" }, origin)
    ).toBe(true);
    expect(
      isForeignError(
        { message: "x", filename: "https://cdn.other.com/a.js" },
        origin
      )
    ).toBe(true);
    expect(
      isForeignError(
        { message: "x", stack: "at y (chrome-extension://abc/a.js:1:1)" },
        origin
      )
    ).toBe(true);
  });

  test("keeps the site's own errors", () => {
    expect(
      isForeignError(
        { message: "TypeError: boom", filename: `${origin}/_next/a.js` },
        origin
      )
    ).toBe(false);
    expect(isForeignError({ message: "Error: boom" }, origin)).toBe(false);
  });
});
