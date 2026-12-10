import { describe, expect, test } from "bun:test";
import { postSlugFromPath, viewsBySlug } from "./blog-view-paths";

describe("postSlugFromPath", () => {
  test("reads the slug of one post", () => {
    expect(postSlugFromPath("/blog/10x")).toBe("10x");
    expect(postSlugFromPath("/blog/10x/")).toBe("10x");
    expect(postSlugFromPath("/blog/%24242-billion-bought-us-nothing")).toBe(
      "$242-billion-bought-us-nothing"
    );
  });

  test("skips anything that is not a single post", () => {
    expect(postSlugFromPath("/blog")).toBeNull();
    expect(postSlugFromPath("/blog/")).toBeNull();
    expect(postSlugFromPath("/blog/a/b")).toBeNull();
    expect(postSlugFromPath("/api/blog/preview/10x")).toBeNull();
    expect(postSlugFromPath("//evil.com/blog/10x")).toBeNull();
  });
});

describe("viewsBySlug", () => {
  test("sums every path of a post and drops unknown posts", () => {
    const views = viewsBySlug(
      [
        { path: "/blog/10x", pageviews: 120 },
        { path: "/blog/10x/", pageviews: 3 },
        { path: "/blog/%24242-billion", pageviews: 7 },
        { path: "/blog/made-up", pageviews: 999 },
        { path: "/blog/quiet", pageviews: 0 },
      ],
      ["10x", "$242-billion", "quiet"]
    );
    expect(views).toEqual({ "10x": 123, "$242-billion": 7 });
  });
});
