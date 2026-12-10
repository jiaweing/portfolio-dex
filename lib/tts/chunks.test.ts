import { describe, expect, test } from "bun:test";
import { chunkAt, MAX_CHUNK_CHARS, sayable, speechChunks } from "./chunks";

describe("speechChunks", () => {
  test("cuts at sentence ends and line breaks, keeping offsets", () => {
    const text =
      "Hello there. Version 3.5 shipped on jiaweing.com today!\n\nNext part";
    const chunks = speechChunks(text);
    expect(chunks.map((c) => c.say)).toEqual([
      "Hello there.",
      "Version 3.5 shipped on jiaweing.com today!",
      "Next part",
    ]);
    for (const chunk of chunks) {
      expect(text.slice(chunk.start, chunk.end)).toBe(chunk.say);
    }
  });

  test("splits a long sentence at a comma within the limit", () => {
    const clause = "this clause keeps going for a while";
    const text = `${Array.from({ length: 12 }, () => clause).join(", ")}.`;
    const chunks = speechChunks(text);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(chunk.end - chunk.start).toBeLessThanOrEqual(MAX_CHUNK_CHARS);
    }
    expect(chunks.at(-1)?.end).toBe(text.length);
    expect(chunks[0]?.say.endsWith(",")).toBe(true);
  });

  test("drops list marks and pieces with no words", () => {
    const text = "- First item\n- Second item\n\n---\n\nA | B\n";
    expect(speechChunks(text).map((c) => c.say)).toEqual([
      "First item",
      "Second item",
      "A, B",
    ]);
  });

  test("handles a word longer than the limit", () => {
    const text = "x".repeat(MAX_CHUNK_CHARS + 20);
    const chunks = speechChunks(text);
    expect(chunks).toHaveLength(2);
    expect(chunks[1]?.end).toBe(text.length);
  });
});

describe("chunkAt", () => {
  test("finds the piece holding a char, or the next one", () => {
    const chunks = speechChunks("One. Two. Three.");
    expect(chunkAt(chunks, 0)).toBe(0);
    expect(chunkAt(chunks, 6)).toBe(1);
    expect(chunkAt(chunks, 4)).toBe(1);
    expect(chunkAt(chunks, 99)).toBe(3);
  });
});

test("sayable trims a to-do mark", () => {
  expect(sayable("[ ] Ship it")).toBe("Ship it");
});
