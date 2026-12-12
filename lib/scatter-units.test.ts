import { describe, expect, test } from "bun:test";
import { type Size, unitsOf } from "./scatter-units";

const card: Size = { w: 200, h: 190 };
const book: Size = { w: 150, h: 210 };
const photo: Size = { w: 140, h: 180 };
const names = [60, 104, 72, 96, 60, 88, 64];
const icon = (w: number): Size => ({ w, h: 84 });

const kinds = [
  ...Array.from({ length: 6 }, () => "card"),
  ...names.map(() => "icon"),
  "book",
  "book",
  ...Array.from({ length: 4 }, () => "photo"),
];
const sizes = [
  ...Array.from({ length: 6 }, () => card),
  ...names.map(icon),
  book,
  book,
  ...Array.from({ length: 4 }, () => photo),
];

describe("unitsOf", () => {
  test("gathers the icons in huddles and keeps every piece once", () => {
    const units = unitsOf(kinds, sizes, 500);
    // 6 prints, 2 books, 4 photos and 2 huddles for the 7 icons
    expect(units.length).toBe(14);
    const parts = units.flatMap((unit) => unit.parts.map((part) => part.index));
    expect([...parts].sort((a, b) => a - b)).toEqual(kinds.map((_, i) => i));
    const huddles = units.filter((unit) => unit.parts.length > 1);
    const counts = huddles.map((unit) => unit.parts.length);
    expect(counts.sort((a, b) => a - b)).toEqual([3, 4]);
    for (const unit of huddles) {
      expect(unit.piece.apart).toBe(true);
      for (const [a, part] of unit.parts.entries()) {
        const box = sizes[part.index];
        // Inside the huddle, and clear of the huddle's other icons
        expect(part.x).toBeGreaterThanOrEqual(0);
        expect(part.y).toBeGreaterThanOrEqual(0);
        expect(part.x + box.w).toBeLessThanOrEqual(unit.piece.w + 0.001);
        expect(part.y + box.h).toBeLessThanOrEqual(unit.piece.h + 0.001);
        for (const other of unit.parts.slice(a + 1)) {
          const size = sizes[other.index];
          const apartX =
            part.x + box.w <= other.x || other.x + size.w <= part.x;
          const apartY =
            part.y + box.h <= other.y || other.y + size.h <= part.y;
          expect(apartX || apartY).toBe(true);
        }
      }
    }
  });

  test("only prints and photos may be lain over", () => {
    const units = unitsOf(kinds, sizes, 500);
    for (const unit of units) {
      const kind = kinds[unit.parts[0].index];
      if (kind === "card" || kind === "photo") {
        expect(unit.piece.under).toBeGreaterThan(0);
      } else {
        expect(unit.piece.under).toBeUndefined();
      }
    }
  });

  test("puts the books first and mixes the rest by kind", () => {
    const units = unitsOf(kinds, sizes, 500);
    const order = [...units].sort((a, b) => a.piece.rank - b.piece.rank);
    const first = order.map((unit) => kinds[unit.parts[0].index]);
    expect(first.slice(0, 2)).toEqual(["book", "book"]);
    // The first half already holds some of every kind
    const half = new Set(first.slice(0, Math.ceil(first.length / 2)));
    expect(half.has("card")).toBe(true);
    expect(half.has("photo")).toBe(true);
    expect(half.has("icon")).toBe(true);
  });

  test("lays every icon on its own where a side is too narrow", () => {
    const units = unitsOf(kinds, sizes, 120);
    expect(units.length).toBe(kinds.length);
    expect(units.every((unit) => unit.parts.length === 1)).toBe(true);
  });
});
