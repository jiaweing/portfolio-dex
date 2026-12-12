import { describe, expect, test } from "bun:test";
import {
  type Box,
  huddlesOf,
  TILE_SIZE,
  type TileSize,
  waysIn,
} from "./glance-scatter";

// The home page's tiles, in the order of its stats
const SIZES: TileSize[] = [
  "lead",
  "small",
  "small",
  "wide",
  "tall",
  "small",
  "small",
  "small",
  "small",
  "wide",
  "small",
  "big",
  "small",
  "small",
];
// A tile's padding, in rem: what another tile may lie over
const PADDING = 1.25;

const boxOf = (spot: { tile: number; x: number; y: number }): Box => ({
  x: spot.x,
  y: spot.y,
  ...TILE_SIZE[SIZES[spot.tile] ?? "small"],
});

describe("huddlesOf", () => {
  const huddles = huddlesOf(SIZES);

  test("deals every tile once", () => {
    const tiles = huddles.flatMap((huddle) =>
      huddle.spots.map((spot) => spot.tile)
    );
    expect([...tiles].sort((a, b) => a - b)).toEqual(SIZES.map((_, i) => i));
  });

  test("keeps every tile inside its huddle", () => {
    for (const huddle of huddles) {
      for (const spot of huddle.spots) {
        const box = boxOf(spot);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.x + box.w).toBeLessThanOrEqual(huddle.w + 0.001);
        expect(box.y + box.h).toBeLessThanOrEqual(huddle.h + 0.001);
      }
    }
  });

  test("lets two tiles cross only at the edge, never over the words", () => {
    for (const huddle of huddles) {
      const boxes = huddle.spots.map(boxOf);
      for (const [i, a] of boxes.entries()) {
        for (const b of boxes.slice(i + 1)) {
          const across = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          const down = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          expect(Math.min(across, down)).toBeGreaterThan(0);
          expect(Math.min(across, down)).toBeLessThan(PADDING);
        }
      }
    }
  });

  test("gives two crossing tiles different layers and leans", () => {
    for (const huddle of huddles.filter((one) => one.spots.length > 1)) {
      const [a, b] = huddle.spots;
      expect(a.layer).not.toBe(b.layer);
      expect(Math.sign(a.lean)).not.toBe(Math.sign(b.lean));
    }
  });

  test("lays a tile no huddle names on its own, after the rest", () => {
    const more = huddlesOf([...SIZES, "wide"]);
    expect(more).toHaveLength(huddles.length + 1);
    expect(more.at(-1)).toMatchObject({
      w: TILE_SIZE.wide.w,
      h: TILE_SIZE.wide.h,
      spots: [{ tile: SIZES.length, x: 0, y: 0 }],
    });
  });

  test("leaves out the spots of tiles that are not there", () => {
    const few = huddlesOf(SIZES.slice(0, 2));
    expect(
      few.flatMap((huddle) => huddle.spots.map((spot) => spot.tile))
    ).toEqual([0, 1]);
  });
});

describe("waysIn", () => {
  const boxes: Box[] = [
    { x: 0, y: 0, w: 100, h: 100 },
    { x: 400, y: 0, w: 100, h: 100 },
    { x: 0, y: 300, w: 100, h: 100 },
    { x: 400, y: 300, w: 100, h: 100 },
  ];
  const pile = { x: 250, y: 200 };
  const ways = waysIn(boxes, pile);

  test("brings every tile back to the pile, give or take its spread", () => {
    for (const [index, way] of ways.entries()) {
      const box = boxes[index];
      expect(Math.abs(box.x + box.w / 2 + way.dx - pile.x)).toBeLessThanOrEqual(
        30
      );
      expect(Math.abs(box.y + box.h / 2 + way.dy - pile.y)).toBeLessThanOrEqual(
        18
      );
      expect(Math.abs(way.lean)).toBeLessThanOrEqual(12);
    }
  });

  test("gives every tile its own turn", () => {
    expect(ways.map((way) => way.turn).sort((a, b) => a - b)).toEqual([
      0, 1, 2, 3,
    ]);
  });

  test("is the same every time", () => {
    expect(waysIn(boxes, pile)).toEqual(ways);
  });
});
