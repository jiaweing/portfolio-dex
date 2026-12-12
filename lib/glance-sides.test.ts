import { describe, expect, test } from "bun:test";
import type { TileSize } from "./glance-scatter";
import { EDGE, SIDE_SIZE, sideScatter } from "./glance-sides";
import { type Box, overlapArea } from "./scatter-frame";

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
const REM = 16;
// The reading column is this wide, in the middle of the page
const COLUMN = 624;
// The lists start this far down the page and are about this tall
const TOP = 1500;
const TALL = 1690;
// A tile's padding: what another tile may lie over
const PADDING = 1.25 * REM;
// How far a tile may stray out of its column
const STRAY = 12;
// The screens the tiles lie beside the lists on
const WIDTHS = [1680, 1728, 1920, 2048, 2544, 3440];

const listsAt = (width: number, tall = TALL): Box => ({
  x: (width - COLUMN) / 2,
  y: TOP,
  w: COLUMN,
  h: tall,
});

function layFor(width: number, tall = TALL) {
  const lists = listsAt(width, tall);
  const laid = sideScatter({ lists, width, rem: REM, sizes: SIZES });
  const boxes = laid.spots.map(
    (spot, tile): Box => ({
      x: spot.x,
      y: spot.y,
      w: SIDE_SIZE[SIZES[tile]].w * REM * laid.fit,
      h: SIDE_SIZE[SIZES[tile]].h * REM * laid.fit,
    })
  );
  return { lists, laid, boxes };
}

describe("sideScatter", () => {
  for (const width of WIDTHS) {
    describe(`on a ${width}px screen`, () => {
      const { lists, laid, boxes } = layFor(width);

      test("every tile lies beside the lists", () => {
        expect(laid.spots.filter(Boolean)).toHaveLength(SIZES.length);
        expect(laid.beside).toBe(SIZES.length);
        expect(laid.band).toBe(0);
      });

      test("no tile lies over the lists or off the page", () => {
        for (const box of boxes) {
          expect(overlapArea(box, lists)).toBe(0);
          expect(box.x).toBeGreaterThanOrEqual(EDGE - STRAY);
          expect(box.x + box.w).toBeLessThanOrEqual(width - EDGE + STRAY);
          expect(box.y).toBeGreaterThanOrEqual(lists.y - 1);
          expect(box.y + box.h).toBeLessThanOrEqual(lists.y + lists.h + 1);
        }
      });

      test("the lists keep clear room on both sides", () => {
        for (const box of boxes) {
          const isLeft = box.x < lists.x;
          const room = isLeft
            ? lists.x - (box.x + box.w)
            : box.x - (lists.x + lists.w);
          expect(room).toBeGreaterThanOrEqual(48 - STRAY);
        }
      });

      test("a tile lies over another by no more than its padding", () => {
        for (const [a, one] of boxes.entries()) {
          for (const other of boxes.slice(a + 1)) {
            if (overlapArea(one, other) === 0) {
              continue;
            }
            const down =
              Math.min(one.y + one.h, other.y + other.h) -
              Math.max(one.y, other.y);
            expect(down).toBeLessThanOrEqual(PADDING);
          }
        }
      });

      test("both sides weigh about the same", () => {
        const weight = [0, 0];
        for (const box of boxes) {
          weight[box.x < lists.x ? 0 : 1] += box.w * box.h;
        }
        const [light, heavy] = weight.sort((a, b) => a - b);
        expect(light / heavy).toBeGreaterThan(0.8);
      });

      test("the year's tile is the first on its side", () => {
        const [lead] = boxes;
        const onLeft = (box: Box) => box.x < lists.x;
        const above = boxes.filter(
          (box) =>
            box !== lead &&
            onLeft(box) === onLeft(lead) &&
            box.y < lead.y &&
            box.x < lead.x + lead.w &&
            lead.x < box.x + box.w
        );
        expect(above).toHaveLength(0);
      });
    });
  }

  test("is the same every time", () => {
    expect(layFor(1920).laid).toEqual(layFor(1920).laid);
  });

  test("the tiles are full size where there is room", () => {
    expect(layFor(2544).laid.fit).toBe(1);
    expect(layFor(3440).laid.fit).toBe(1);
  });

  test("the tiles stay with the lists on the widest screens", () => {
    // The widest room next to the lists, and a side's reach
    const far = 112 + 33 * REM + STRAY;
    for (const width of [2544, 3440]) {
      const { lists, boxes } = layFor(width);
      for (const box of boxes) {
        expect(box.x).toBeGreaterThanOrEqual(lists.x - far);
        expect(box.x + box.w).toBeLessThanOrEqual(lists.x + lists.w + far);
      }
    }
  });

  test("short lists on a wide screen take the whole side first", () => {
    const { lists, laid, boxes } = layFor(3440, 1000);
    expect(laid.band).toBe(0);
    expect(laid.fit).toBe(1);
    for (const box of boxes) {
      expect(overlapArea(box, lists)).toBe(0);
      expect(box.x).toBeGreaterThanOrEqual(EDGE - STRAY);
      expect(box.x + box.w).toBeLessThanOrEqual(3440 - EDGE + STRAY);
    }
  });

  test("short lists hand the rest to a band under them", () => {
    const { lists, laid, boxes } = layFor(1680, 600);
    expect(laid.band).toBeGreaterThan(0);
    expect(laid.beside).toBeLessThan(SIZES.length);
    expect(laid.spots.filter(Boolean)).toHaveLength(SIZES.length);
    for (const box of boxes) {
      expect(overlapArea(box, lists)).toBe(0);
    }
  });
});
