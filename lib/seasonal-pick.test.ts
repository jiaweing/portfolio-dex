import { describe, expect, test } from "bun:test";
import { decodePick, encodePick } from "./seasonal-pick";

describe("seasonal pick", () => {
  test("a pick made this season comes back", () => {
    expect(decodePick(encodePick("snow", "christmas"), "christmas")).toBe(
      "snow"
    );
    expect(decodePick(encodePick("hearts", "christmas"), "christmas")).toBe(
      "hearts"
    );
  });

  test("no effects is a pick of its own", () => {
    expect(decodePick(encodePick(null, "christmas"), "christmas")).toBeNull();
    expect(decodePick(encodePick(null, null), null)).toBeNull();
  });

  test("a pick from another season is dropped", () => {
    expect(
      decodePick(encodePick(null, "christmas"), "newyear")
    ).toBeUndefined();
    expect(decodePick(encodePick("snow", "christmas"), null)).toBeUndefined();
  });

  test("nothing saved, or something unreadable, is no pick", () => {
    expect(decodePick(null, "christmas")).toBeUndefined();
    expect(decodePick("not json", "christmas")).toBeUndefined();
    expect(
      decodePick('{"effect":"lasers","season":"christmas"}', "christmas")
    ).toBeUndefined();
    expect(decodePick('{"season":"christmas"}', "christmas")).toBeUndefined();
  });
});
