import { describe, expect, test } from "bun:test";
import {
  type Box,
  type FrameOptions,
  frameScatter,
  gapBetween,
  overlapArea,
  type Piece,
} from "./scatter-frame";

const prints: Piece[] = Array.from({ length: 14 }, () => ({
  w: 200,
  h: 190,
  rank: 1,
}));
const icons: Piece[] = Array.from({ length: 6 }, () => ({
  w: 96,
  h: 88,
  rank: 2,
}));
const books: Piece[] = [
  { w: 160, h: 220, rank: 0 },
  { w: 160, h: 220, rank: 0 },
];
const pieces = [...prints, ...books, ...icons];

// A 2544 by 1376 screen: the bio's words in the middle, 620 wide
const bio: Box = { x: 962, y: 300, w: 620, h: 720 };
const side = 898 - 188;
const wide: FrameOptions = {
  sides: [
    { x: 188, y: 184, w: side, h: 1168 },
    { x: 1646, y: 184, w: side, h: 1168 },
  ],
  page: { x: 188, w: 2544 - 376 },
  bandTop: 1408,
  pieces,
  keepOut: [{ x: 2172, y: 1192, w: 372, h: 184 }],
};

// The same table laid in runs: prints may lie under the piece above them,
// books are never covered, icons lie on their own
const UNDER = 0.3;
const lapped: Piece[] = [
  ...prints.map((piece) => ({ ...piece, under: UNDER })),
  ...books,
  ...icons.map((piece) => ({ ...piece, apart: true })),
];
const runs: FrameOptions = {
  ...wide,
  pieces: lapped,
  run: 3,
  loose: 0.3,
  air: 0.05,
};

// The same screen framed out to its edges: the wheel nav half way down the
// left edge, the notes in the bottom right corner
const nav: Box = { x: 0, y: 478, w: 176, h: 420 };
const note: Box = { x: 2172, y: 1192, w: 372, h: 184 };
const edge: FrameOptions = {
  ...runs,
  sides: [
    { x: 24, y: 184, w: 738, h: 1168 },
    { x: 1782, y: 184, w: 738, h: 1168 },
  ],
  keepOut: [note, nav],
  loose: 0.08,
  airy: 0.25,
  hug: true,
};

const boxes = (spots: { x: number; y: number }[], list: Piece[]) =>
  spots.map((spot, index) => ({ ...spot, w: list[index].w, h: list[index].h }));

describe("frameScatter", () => {
  test("fits everything beside the bio on a big screen, clear of all", () => {
    const result = frameScatter(wide);
    expect(result.band).toBe(0);
    expect(result.beside).toBe(pieces.length);
    const placed = boxes(result.spots, pieces);
    expect(placed.filter(Boolean).length).toBe(pieces.length);
    for (const [index, box] of placed.entries()) {
      expect(overlapArea(box, bio)).toBe(0);
      expect(overlapArea(box, wide.keepOut?.[0] as Box)).toBe(0);
      expect(box.y).toBeGreaterThanOrEqual(184);
      expect(box.y + box.h).toBeLessThanOrEqual(184 + 1168 + 0.001);
      expect(box.x).toBeGreaterThanOrEqual(188 - 12);
      expect(box.x + box.w).toBeLessThanOrEqual(2544 - 188 + 12);
      for (const other of placed.slice(index + 1)) {
        expect(gapBetween(box, other)).toBeGreaterThanOrEqual(16);
      }
    }
  });

  test("fills both sides as full as each other", () => {
    const placed = boxes(frameScatter(wide).spots, pieces);
    const left = placed.filter((box) => box.x < bio.x);
    const right = placed.filter((box) => box.x > bio.x);
    expect(Math.abs(left.length - right.length)).toBeLessThanOrEqual(3);
    const area = (list: Box[]) => list.reduce((s, b) => s + b.w * b.h, 0);
    // The corner notes take 188 off the foot of one of the right's columns
    const room = [3 * 1168, 2 * 1168 + 980];
    const ratio = area(left) / room[0] / (area(right) / room[1]);
    expect(ratio).toBeGreaterThan(0.9);
    expect(ratio).toBeLessThan(1.1);
    // One book a side
    expect(placed[14].x < bio.x).not.toBe(placed[15].x < bio.x);
  });

  test("never lines pieces up in rows or columns", () => {
    const placed = boxes(frameScatter(wide).spots, pieces);
    const tops = new Set(placed.map((box) => Math.round(box.y)));
    const lefts = new Set(placed.map((box) => Math.round(box.x)));
    expect(tops.size).toBeGreaterThan(placed.length - 3);
    expect(lefts.size).toBeGreaterThan(placed.length - 3);
  });

  test("gives the same layout every time", () => {
    expect(frameScatter(wide)).toEqual(frameScatter(wide));
    expect(frameScatter(runs)).toEqual(frameScatter(runs));
  });

  test("lays what does not fit in a band under the bio, centred", () => {
    const narrow: FrameOptions = {
      sides: [
        { x: 188, y: 180, w: 170, h: 700 },
        { x: 1082, y: 180, w: 170, h: 700 },
      ],
      page: { x: 188, w: 1440 - 376 },
      bandTop: 960,
      pieces: prints.map((p) => ({ ...p, w: 152, h: 150 })),
    };
    const result = frameScatter(narrow);
    expect(result.band).toBeGreaterThan(0);
    expect(result.beside).toBeLessThan(narrow.pieces.length);
    const placed = boxes(result.spots, narrow.pieces);
    const band = placed.filter((box) => box.y >= 960);
    expect(band.length).toBe(narrow.pieces.length - result.beside);
    const left = Math.min(...band.map((b) => b.x));
    const right = Math.max(...band.map((b) => b.x + b.w));
    // Centred on the page, give or take the stray
    expect(Math.abs(left - 188 - (1440 - 188 - right))).toBeLessThan(60);
    for (const [index, box] of placed.entries()) {
      for (const other of placed.slice(index + 1)) {
        expect(gapBetween(box, other)).toBeGreaterThanOrEqual(16);
      }
    }
  });

  test("keeps the column next to the bio emptier when asked", () => {
    const airy = { ...wide, airy: 0.4 };
    const result = frameScatter(airy);
    expect(result.band).toBe(0);
    const near = (spots: { x: number; y: number }[]) =>
      boxes(spots, pieces).filter((box) => gapBetween(box, bio) < 200).length;
    expect(near(result.spots)).toBeLessThan(near(frameScatter(wide).spots));
    const placed = boxes(result.spots, pieces);
    for (const [index, box] of placed.entries()) {
      expect(overlapArea(box, bio)).toBe(0);
      for (const other of placed.slice(index + 1)) {
        expect(gapBetween(box, other)).toBeGreaterThanOrEqual(16);
      }
    }
  });

  test("lays runs: a piece only ever lies over the top of the next one", () => {
    const result = frameScatter(runs);
    expect(result.band).toBe(0);
    const placed = boxes(result.spots, lapped);
    let crossings = 0;
    for (const [a, box] of placed.entries()) {
      expect(overlapArea(box, bio)).toBe(0);
      expect(overlapArea(box, runs.keepOut?.[0] as Box)).toBe(0);
      expect(box.y).toBeGreaterThanOrEqual(184);
      expect(box.y + box.h).toBeLessThanOrEqual(184 + 1168 + 0.001);
      expect(box.x).toBeGreaterThanOrEqual(188 - 12);
      expect(box.x + box.w).toBeLessThanOrEqual(2544 - 188 + 12);
      for (const [offset, other] of placed.slice(a + 1).entries()) {
        const b = a + 1 + offset;
        if (overlapArea(box, other) === 0) {
          continue;
        }
        crossings++;
        const [upper, lower] = box.y < other.y ? [a, b] : [b, a];
        // Only a piece that may be covered is, by no more than its share,
        // and the one above lies on top
        expect(lapped[lower].under).toBe(UNDER);
        expect(lapped[upper].apart).toBeUndefined();
        const covered =
          placed[upper].y + placed[upper].h - placed[lower].y - 0.001;
        expect(covered).toBeLessThanOrEqual(UNDER * placed[lower].h);
        expect(result.layers[upper]).toBeGreaterThan(result.layers[lower]);
        // The two step apart, so the run never reads as a straight stack
        expect(
          Math.abs(placed[upper].x - placed[lower].x)
        ).toBeGreaterThanOrEqual(10);
      }
    }
    expect(crossings).toBeGreaterThan(4);
  });

  test("reaches both edges of the screen, clear of the nav", () => {
    const result = frameScatter(edge);
    expect(result.band).toBe(0);
    const placed = boxes(result.spots, lapped);
    for (const box of placed) {
      expect(overlapArea(box, bio)).toBe(0);
      expect(overlapArea(box, nav)).toBe(0);
      expect(overlapArea(box, note)).toBe(0);
      // Never past the edge of its side: not into the page's margin, and
      // not toward the bio
      expect(box.x).toBeGreaterThanOrEqual(24);
      expect(box.x + box.w).toBeLessThanOrEqual(2544 - 24);
      expect(gapBetween(box, bio)).toBeGreaterThanOrEqual(200);
    }
    // Out to both edges, give or take a column's slack
    expect(Math.min(...placed.map((box) => box.x))).toBeLessThan(24 + 80);
    expect(Math.max(...placed.map((box) => box.x + box.w))).toBeGreaterThan(
      2544 - 24 - 80
    );
    // The edge of the screen is used above the nav and below it
    const atEdge = placed.filter((box) => box.x < nav.x + nav.w);
    expect(atEdge.some((box) => box.y + box.h <= nav.y)).toBe(true);
    expect(atEdge.some((box) => box.y >= nav.y + nav.h)).toBe(true);
  });

  test("shares the pieces by the room each side has", () => {
    const list = Array.from({ length: 18 }, () => prints[0]);
    const result = frameScatter({
      ...wide,
      sides: [
        { x: 188, y: 184, w: side, h: 584 },
        { x: 1646, y: 184, w: side, h: 1168 },
      ],
      keepOut: [],
      pieces: list,
    });
    expect(result.band).toBe(0);
    const placed = boxes(result.spots, list);
    // Half the room on the left, so half as many pieces as on the right
    expect(placed.filter((box) => box.x < bio.x).length).toBe(6);
    expect(placed.filter((box) => box.x > bio.x).length).toBe(12);
  });

  test("lays a piece too wide for its side on the other side", () => {
    const list = prints.slice(0, 4);
    const result = frameScatter({
      ...wide,
      sides: [
        { x: 188, y: 184, w: 150, h: 1168 },
        { x: 1646, y: 184, w: side, h: 1168 },
      ],
      keepOut: [],
      pieces: list,
    });
    expect(result.band).toBe(0);
    expect(result.beside).toBe(4);
    for (const box of boxes(result.spots, list)) {
      expect(box.x).toBeGreaterThanOrEqual(1646 - 12);
    }
  });

  test("leaves part of every column bare when asked", () => {
    const bare = frameScatter({ ...runs, air: 0.6 });
    expect(bare.band).toBeGreaterThan(0);
    expect(bare.beside).toBeLessThan(lapped.length);
    const placed = boxes(bare.spots, lapped);
    const beside = placed.filter((box) => box.y < 1408);
    expect(beside.length).toBe(bare.beside);
  });
});
