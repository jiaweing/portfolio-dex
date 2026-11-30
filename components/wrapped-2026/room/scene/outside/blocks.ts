/* The HDB blocks outside: three rows of them, near, middle and far. */

import { A_MAX, type Estate, hash, mix } from "./common";
import { BULBS, STRIPS } from "./look";

export function buildRows(e: Estate) {
  const { ball, box, festive, floorAt, lite, win, X, Y } = e;

  /* ---------- Blocks ---------- */

  interface BlockOptions {
    /** Floor to floor */
    fh: number;
    /** Windows across the front */
    cols: number;
    haze: number;
    strip: number;
    seed: number;
    /** near: every window, both ends and a roof worth looking at.
        mid: every window. far: one band of glass a floor and a few lights. */
    detail: "near" | "mid" | "far";
  }

  /** An HDB slab block: `x` is its middle, `top` its roof, `z` its front */
  const block = (
    x: number,
    top: number,
    z: number,
    w: number,
    d: number,
    b: BlockOptions
  ) => {
    const { fh, cols, haze, seed, detail } = b;
    const back = -z + d;
    const bottom = floorAt(back);
    const zc = z - d / 2;
    box([x, (top + bottom) / 2, zc], [w, top - bottom, d], "block", haze);
    // The parapet round the roof, and the roof itself a step down inside it
    const lip = detail === "far" ? 0.012 : 0.022;
    box(
      [x, top + lip / 2, zc],
      [w + lip, lip, d + lip],
      festive ? "snow" : "roof",
      haze
    );
    // The water tank and the lift room
    const tw = w * (0.2 + hash(seed + 1) * 0.12);
    const th = fh * (0.55 + hash(seed + 2) * 0.4);
    const tx = x + (hash(seed + 3) - 0.5) * w * 0.5;
    box([tx, top + lip + th / 2, zc], [tw, th, d * 0.5], "shade", haze);
    if (festive) {
      box(
        [tx, top + lip + th + 0.006, zc],
        [tw + 0.012, 0.012, d * 0.5 + 0.012],
        "snow",
        haze
      );
    }
    if (detail !== "far") {
      box(
        [x - w * 0.34, top + lip + th * 0.3, zc - d * 0.18],
        [w * 0.12, th * 0.6, d * 0.3],
        "block",
        haze
      );
    }
    if (detail === "near" && !festive) {
      // Solar panels, tilted rows of them
      const rows = 3;
      for (let i = 0; i < rows; i++) {
        const px = x + w * (0.12 + i * 0.13);
        box(
          [px, top + lip + 0.012, zc],
          [w * 0.09, 0.012, d * 0.62],
          "panel",
          haze
        );
      }
    }
    if (detail === "near" && festive) {
      // Fairy lights along the front of the roof
      const n = Math.round(w / 0.07);
      for (let i = 0; i <= n; i++) {
        ball(
          [x - w / 2 + (i / n) * w, top - 0.012, z + 0.012],
          [0.013, 0.013, 0.013],
          "block",
          0,
          { tint: BULBS[i % BULBS.length], glow: true }
        );
      }
    }
    // The strip of colour up one side of the front
    const tint = STRIPS[b.strip % STRIPS.length];
    const proud = 0.006;
    box(
      [x - w / 2 + w * 0.07, (top + bottom) / 2, z + proud / 2],
      [w * 0.08, top - bottom, proud],
      "block",
      haze,
      { tint }
    );
    // Floors: a corridor line and a row of windows on each
    const span = w * 0.8;
    const x0 = x - w / 2 + w * 0.15;
    const pitch = span / cols;
    let f = 0;
    for (let y = top - fh * 0.62; y > bottom + fh; y -= fh) {
      if (detail === "far") {
        box(
          [x0 + span / 2, y, z + proud / 2],
          [span, fh * 0.4, proud],
          "glass",
          haze
        );
        // A light or two on some floors, which only show after dark
        if (hash(seed * 31 + f) > (lite ? 0.75 : 0.5)) {
          const c = Math.floor(hash(seed * 17 + f) * cols);
          box(
            [x0 + (c + 0.5) * pitch, y, z + proud],
            [pitch * 0.6, fh * 0.4, proud],
            "glass",
            haze * 0.6,
            { win: seed * 1000 + f * 40 + c }
          );
        }
      } else {
        box(
          [x0 + span / 2, y - fh * 0.4, z + proud / 2],
          [span, fh * 0.1, proud],
          "shade",
          haze
        );
        for (let c = 0; c < cols; c++) {
          box(
            [x0 + (c + 0.5) * pitch, y, z + proud / 2],
            [pitch * 0.58, fh * 0.5, proud],
            "glass",
            haze,
            { win: seed * 1000 + f * 40 + c }
          );
        }
        // The two ends of the block: a couple of windows a floor
        if (!(lite && detail === "mid")) {
          const ends = detail === "near" ? 3 : 2;
          for (const side of [-1, 1]) {
            for (let c = 0; c < ends; c++) {
              box(
                [x + side * (w / 2 + proud / 2), y, z - ((c + 0.5) / ends) * d],
                [proud, fh * 0.5, (d / ends) * 0.5],
                "glass",
                haze,
                { win: seed * 1000 + f * 40 + 20 + c + (side > 0 ? 6 : 0) }
              );
            }
          }
        }
      }
      f++;
    }
  };

  /** A row of blocks side by side, `d` metres back, wide enough to fill the
      window however far the room is turned */
  const row = (
    d: number,
    r: {
      w: [number, number];
      gap: [number, number];
      deep: [number, number];
      /** Where the roofs come in the window from the home view */
      roof: [number, number];
      /** How often a block is a tower, and how much taller */
      tall?: [number, number];
      fh: number;
      cols: number;
      haze: number;
      seed: number;
      detail: BlockOptions["detail"];
      /** Where the first block starts, across the glass from the home view */
      from: number;
    }
  ) => {
    const reach = A_MAX * d + win.w;
    const lay = (dir: 1 | -1, start: number, seed0: number) => {
      let edge = start;
      let i = 0;
      while (Math.abs(edge - win.x) < reach) {
        const s = seed0 + i * 7;
        const w = mix(r.w[0], r.w[1], hash(s));
        const deep = mix(r.deep[0], r.deep[1], hash(s + 1));
        let v = mix(r.roof[0], r.roof[1], hash(s + 2));
        if (r.tall && hash(s + 3) < r.tall[0]) {
          v += r.tall[1] * (0.6 + hash(s + 4) * 0.6);
        }
        const x = edge + (dir * w) / 2;
        block(x, Y(v, d), -d, w, deep, {
          fh: r.fh,
          cols: r.cols,
          haze: r.haze,
          strip: Math.floor(hash(s + 5) * STRIPS.length),
          seed: s,
          detail: r.detail,
        });
        edge += dir * (w + mix(r.gap[0], r.gap[1], hash(s + 6)));
        i++;
      }
    };
    const start = X(r.from, d);
    lay(1, start, r.seed);
    lay(-1, start - mix(r.gap[0], r.gap[1], hash(r.seed + 99)), r.seed + 500);
  };

  // The big block close by: its roof is in plain view from the home angle
  row(1.45, {
    w: [1.05, 1.3],
    gap: [0.95, 1.5],
    deep: [0.5, 0.6],
    roof: [1.36, 1.5],
    fh: 0.15,
    cols: 7,
    haze: 0,
    seed: 11,
    detail: "near",
    from: 0.6,
  });
  // The second row, in the gaps of the first
  row(2.5, {
    w: [0.5, 0.74],
    gap: [0.2, 0.5],
    deep: [0.36, 0.44],
    roof: [1.56, 1.9],
    fh: 0.11,
    cols: 5,
    haze: 0.3,
    seed: 40,
    detail: "mid",
    from: 0.03,
  });
  // The third, nearly lost in the haze, with a tower here and there
  row(3.55, {
    w: [0.3, 0.5],
    gap: [0.08, 0.26],
    deep: [0.28, 0.34],
    roof: [1.66, 2],
    tall: [0.22, 0.42],
    fh: 0.12,
    cols: 3,
    haze: 0.62,
    seed: 90,
    detail: "far",
    from: -0.1,
  });
}
