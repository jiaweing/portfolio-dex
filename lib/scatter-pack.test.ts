import { describe, expect, test } from "bun:test";
import {
  type Box,
  gapBetween,
  overlapArea,
  packScatter,
  type Size,
} from "./scatter-pack";

const prints: Size[] = Array.from({ length: 12 }, () => ({ w: 200, h: 170 }));
const icons: Size[] = Array.from({ length: 7 }, () => ({ w: 90, h: 86 }));
const books: Size[] = [
  { w: 160, h: 220 },
  { w: 160, h: 220 },
];
const sizes = [...prints, ...books, ...icons];

// A 2560 wide screen: the bio column in the middle, the wheel nav on the left
const field: Box = { x: 24, y: 136, w: 2512, h: 1180 };
const bio: Box = { x: 940, y: 136, w: 680, h: 1180 };
const nav: Box = { x: 0, y: 560, w: 180, h: 300 };

const boxes = (spots: { x: number; y: number }[]) =>
  spots.map((spot, index) => ({ ...spot, ...sizes[index] }));

describe("packScatter", () => {
  test("keeps every piece clear of the others and of the keep-outs", () => {
    const result = packScatter({ field, keepOut: [bio, nav], sizes, gap: 20 });
    expect(result.overlaps).toBe(0);
    const placed = boxes(result.spots);
    for (const [index, box] of placed.entries()) {
      expect(overlapArea(box, bio)).toBe(0);
      expect(overlapArea(box, nav)).toBe(0);
      expect(box.x).toBeGreaterThanOrEqual(field.x);
      expect(box.x + box.w).toBeLessThanOrEqual(field.x + field.w + 0.001);
      expect(box.y).toBeGreaterThanOrEqual(field.y);
      for (const other of placed.slice(index + 1)) {
        expect(gapBetween(box, other)).toBeGreaterThanOrEqual(20);
      }
    }
  });

  test("gives the same layout every time", () => {
    const a = packScatter({ field, keepOut: [bio], sizes });
    const b = packScatter({ field, keepOut: [bio], sizes });
    expect(a).toEqual(b);
  });

  test("uses both sides and does not line pieces up in columns", () => {
    const placed = boxes(
      packScatter({ field, keepOut: [bio, nav], sizes: prints }).spots
    );
    const left = placed.filter((box) => box.x + box.w <= bio.x).length;
    const right = placed.filter((box) => box.x >= bio.x + bio.w).length;
    expect(left).toBeGreaterThan(2);
    expect(right).toBeGreaterThan(2);
    // No two prints share a left edge to the pixel, as a column would
    const edges = new Set(placed.map((box) => Math.round(box.x)));
    expect(edges.size).toBe(placed.length);
  });

  test("grows the field downwards rather than piling pieces up", () => {
    const narrow: Box = { x: 0, y: 0, w: 420, h: 500 };
    const result = packScatter({
      field: narrow,
      sizes: prints.slice(0, 6),
      gap: 16,
    });
    expect(result.height).toBeGreaterThan(narrow.h);
    expect(result.overlaps).toBe(0);
  });
});
