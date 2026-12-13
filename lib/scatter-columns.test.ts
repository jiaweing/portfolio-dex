import { describe, expect, test } from "bun:test";
import { columnsAcross, columnsOf } from "./scatter-columns";
import type { Box, FrameOptions, Piece } from "./scatter-frame";

const small: Piece[] = Array.from({ length: 8 }, () => ({
  w: 130,
  h: 120,
  rank: 1,
}));
const big: Piece[] = Array.from({ length: 8 }, () => ({
  w: 200,
  h: 190,
  rank: 1,
}));

const optionsFor = (pieces: Piece[], keepOut: Box[]): FrameOptions => ({
  sides: [
    { x: 0, y: 0, w: 0, h: 0 },
    { x: 0, y: 0, w: 0, h: 0 },
  ],
  page: { x: 0, w: 0 },
  bandTop: 0,
  pieces,
  keepOut,
});
const random = () => 0.5;

describe("columnsAcross", () => {
  test("gives as many columns as fit, each as wide as the room allows", () => {
    expect(columnsAcross(710, 200, 40)).toEqual({ n: 3, w: 210 });
    expect(columnsAcross(480, 200, 40)).toEqual({ n: 2, w: 220 });
  });

  test("keeps one column when the side is narrower than the widest", () => {
    expect(columnsAcross(150, 200, 40)).toEqual({ n: 1, w: 150 });
    expect(columnsAcross(0, 200, 40)).toEqual({ n: 0, w: 0 });
  });
});

describe("columnsOf", () => {
  // The wheel nav half way down the left edge of a 1376 tall screen
  const nav: Box = { x: 0, y: 478, w: 176, h: 420 };

  test("cuts a wide side's edge column above and below the nav", () => {
    const box: Box = { x: 24, y: 184, w: 874, h: 1168 };
    const columns = columnsOf(box, 0, 216, optionsFor(big, [nav]), random);
    expect(columns.length).toBe(4);
    const [above, below, middle, inner] = columns;
    expect(above.x).toBe(24);
    expect(above.top).toBe(184);
    expect(above.bottom).toBe(478 - 28);
    expect(below.x).toBe(24);
    expect(below.top).toBe(478 + 420 + 28);
    expect(below.bottom).toBe(184 + 1168);
    expect(above.outer).toBe(true);
    expect(below.outer).toBe(true);
    expect(above.kept).toBeUndefined();
    for (const column of [middle, inner]) {
      expect(column.x).toBeGreaterThan(nav.x + nav.w);
      expect(column.top).toBe(184);
      expect(column.bottom).toBe(184 + 1168);
      expect(column.outer).toBe(false);
    }
    expect(middle.inner).toBe(false);
    expect(inner.inner).toBe(true);
  });

  test("keeps a full column beside the nav on a narrow side", () => {
    const box: Box = { x: 24, y: 150, w: 300, h: 700 };
    const short: Box = { x: 0, y: 240, w: 176, h: 420 };
    const columns = columnsOf(box, 0, 160, optionsFor(small, [short]), random);
    expect(columns.length).toBe(3);
    const [beside, above, below] = columns;
    // Clear of the nav by the stray, from the top of the side to its foot
    expect(beside.x).toBe(176 + 12);
    expect(beside.w).toBe(324 - 188);
    expect(beside.top).toBe(150);
    expect(beside.bottom).toBe(850);
    expect(beside.kept).toBe(true);
    // What is left of the edge, above the nav and below it
    expect(above.x).toBe(24);
    expect(above.w).toBe(176 - 24);
    expect(above.bottom).toBe(240 - 28);
    expect(below.top).toBe(240 + 420 + 28);
    expect(below.bottom).toBe(850);
  });

  test("cuts across when the pieces are too wide to lie beside the nav", () => {
    const box: Box = { x: 24, y: 150, w: 300, h: 700 };
    const short: Box = { x: 0, y: 240, w: 176, h: 420 };
    const columns = columnsOf(box, 0, 216, optionsFor(big, [short]), random);
    expect(columns.length).toBe(2);
    for (const column of columns) {
      expect(column.x).toBe(24);
      expect(column.w).toBe(300);
      expect(column.kept).toBeUndefined();
    }
    expect(columns[0].bottom).toBe(240 - 28);
    expect(columns[1].top).toBe(240 + 420 + 28);
  });

  test("leaves a side the keep-out does not reach whole", () => {
    const box: Box = { x: 1646, y: 184, w: 710, h: 1168 };
    const columns = columnsOf(box, 1, 200, optionsFor(big, [nav]), random);
    expect(columns.length).toBe(3);
    expect(columns[0].inner).toBe(true);
    expect(columns[2].outer).toBe(true);
    for (const column of columns) {
      expect(column.w).toBe(210);
      expect(column.top).toBe(184);
      expect(column.bottom).toBe(184 + 1168);
    }
  });
});
