import { describe, expect, test } from "bun:test";
import { bestEntries, fold, matchScore, searchEntry } from "./search-match";

describe("matchScore", () => {
  test("word starts beat matches inside a word", () => {
    expect(matchScore("project ryu tauri", "ryu")).toBe(1);
    expect(matchScore("post all claws compared", "claws")).toBe(1);
    expect(matchScore("post all claws compared", "laws")).toBe(0.9);
  });

  test("every word somewhere, then letters in order, then nothing", () => {
    expect(matchScore("post claude code vs codex", "codex claude")).toBe(0.8);
    expect(matchScore("page about who i am", "abt")).toBe(0.5);
    expect(matchScore("page about who i am", "zebra")).toBe(0);
  });

  test("curly quotes, accents and case do not matter", () => {
    expect(matchScore(fold("post It’s only been a week"), "it's only")).toBe(1);
    expect(matchScore("setup café", "CAFE")).toBe(1);
  });
});

describe("bestEntries", () => {
  const posts = [
    searchEntry("post", "Agent security 101", "", "/blog/a"),
    searchEntry("post", "Optimize for agents", "", "/blog/b"),
    searchEntry("post", "Reagents", "", "/blog/c"),
  ];

  test("needs two letters", () => {
    expect(bestEntries(posts, "a", 5)).toEqual([]);
  });

  test("best first, list order among equals, fuzzy matches left out", () => {
    expect(bestEntries(posts, "agent", 5).map((p) => p.href)).toEqual([
      "/blog/a",
      "/blog/b",
      "/blog/c",
    ]);
    expect(bestEntries(posts, "agnt", 5)).toEqual([]);
  });

  test("keeps at most the asked number", () => {
    expect(bestEntries(posts, "agent", 2)).toHaveLength(2);
  });
});
