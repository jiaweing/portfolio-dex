import { describe, expect, test } from "bun:test";
import { absoluteUrl, decodeSlug, isSiteGone, postDay } from "./content-values";

const ymd = (d: Date) => [d.getFullYear(), d.getMonth() + 1, d.getDate()];

describe("postDay", () => {
  test("keeps the day that was written, whatever the offset", () => {
    expect(ymd(postDay("2026-03-13T00:27:00.000+08:00"))).toEqual([
      2026, 3, 13,
    ]);
    expect(ymd(postDay("2026-03-12T23:59:00.000Z"))).toEqual([2026, 3, 12]);
    expect(ymd(postDay("2026-04-01"))).toEqual([2026, 4, 1]);
  });
});

describe("absoluteUrl", () => {
  test("adds https to a bare domain", () => {
    expect(absoluteUrl("vephius.com")).toBe("https://vephius.com");
  });
  test("leaves full addresses alone", () => {
    expect(absoluteUrl("http://loot.tf")).toBe("http://loot.tf");
    expect(absoluteUrl("https://ryuhq.com")).toBe("https://ryuhq.com");
  });
  test("has nothing for an empty address", () => {
    expect(absoluteUrl(undefined)).toBeUndefined();
    expect(absoluteUrl("  ")).toBeUndefined();
  });
});

describe("decodeSlug", () => {
  test("reads %24 as $", () => {
    expect(decodeSlug("%24725b-and-no-one-knows-why")).toBe(
      "$725b-and-no-one-knows-why"
    );
  });
  test("leaves plain and broken slugs as they are", () => {
    expect(decodeSlug("apple-didnt-see-it-coming")).toBe(
      "apple-didnt-see-it-coming"
    );
    expect(decodeSlug("100%-wrong")).toBe("100%-wrong");
  });
});

describe("isSiteGone", () => {
  test("knows the projects whose domain is gone", () => {
    expect(isSiteGone("loot")).toBe(true);
    expect(isSiteGone("ryu")).toBe(false);
  });
});
