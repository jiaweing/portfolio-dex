import {
  AlwaysDepth,
  AlwaysStencilFunc,
  BoxGeometry,
  type BufferGeometry,
  Color,
  EqualStencilFunc,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  ReplaceStencilOp,
  type Texture,
  Vector3,
} from "three";
import type { SkyPhase } from "../season";
import { oklch } from "./kit";
import { SKY_FRAME, SKY_H, SKY_W } from "./sky";

/* What is outside the window: a small Singapore estate built of real shapes
   standing behind the glass, so the window is a hole in the wall and not a
   picture on it. Through it, front to back: the thickness of the wall
   itself, a big HDB block with its roof in view, the tops of rain trees, a
   second and a third row of blocks fading into the haze, and behind them
   all the painted sky (sky.ts). Turn the room and the near things slide
   past the far ones.

   The camera has no perspective, so distance does not shrink anything: the
   far rows are simply built smaller, the way a diorama is, and they stand
   only a few metres back.

   Nothing here can show anywhere but through the glass. The glass marks
   the pixels it covers (the stencil), and everything outside draws only on
   those. It is all three draw calls, unlit, with the shading baked into
   the shapes: the blocks, the leaves, and the sky. */

const DEG = Math.PI / 180;
/* The home view the estate is composed for: the camera 26 degrees round
   and 31 up (HOME_AZ in build.ts, EL in index.ts). Seen through the glass,
   a thing `d` metres behind it stands `HOME_A * d` to the side and
   `HOME_K * d` below where it appears. */
const HOME_A = Math.tan(26 * DEG);
const HOME_K = Math.tan(31 * DEG) / Math.cos(26 * DEG);
/** Past these the wall is nearly edge on, and the view stops sliding */
const A_MAX = 1.6;
const K_MAX = 1.5;
/** How much of the camera's rise and fall the estate follows. All of it
    would empty the window whenever the camera came down low. */
const LIFT = 0.5;
const soft = (a: number) => A_MAX * Math.tanh(a / A_MAX);
const HOME_A_SOFT = soft(HOME_A);
/** The steepest the view ever looks down, after LIFT */
const K_LOW = HOME_K + (K_MAX - HOME_K) * LIFT;
/** How far the painted sky turns, in its own units */
const SKY_TURN = 70;
const SKY_RISE = 50;
/** As thick as the room's walls (T in build.ts) */
const WALL = 0.16;

/** The same scatter every time */
const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43_758.5453;
  return v - Math.floor(v);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------- Colour ---------- */

type Tone =
  | "block"
  | "shade"
  | "roof"
  | "glass"
  | "leaf"
  | "leafLight"
  | "trunk"
  | "ground"
  | "reveal"
  | "snow"
  | "panel";

interface Look {
  tones: Record<Tone, Color>;
  /** What everything fades toward with distance */
  haze: Color;
  lit: Color;
  /** How many windows are lit, 0 to 1 */
  lights: number;
  /** How bright the painted colours (the strips, the fairy lights) stay */
  dim: number;
}

const LOOKS: Record<SkyPhase, Look> = {
  dawn: {
    tones: {
      block: oklch(0.8, 0.06, 35),
      shade: oklch(0.66, 0.07, 320),
      roof: oklch(0.7, 0.06, 330),
      glass: oklch(0.5, 0.07, 300),
      leaf: oklch(0.42, 0.08, 165),
      leafLight: oklch(0.56, 0.1, 140),
      trunk: oklch(0.34, 0.04, 40),
      ground: oklch(0.5, 0.08, 160),
      reveal: oklch(0.8, 0.04, 40),
      snow: oklch(0.94, 0.03, 30),
      panel: oklch(0.42, 0.09, 270),
    },
    haze: oklch(0.72, 0.09, 335),
    lit: oklch(0.9, 0.12, 80),
    lights: 0.12,
    dim: 0.85,
  },
  day: {
    tones: {
      block: oklch(0.97, 0.018, 88),
      shade: oklch(0.86, 0.03, 250),
      roof: oklch(0.83, 0.025, 250),
      glass: oklch(0.56, 0.1, 245),
      leaf: oklch(0.55, 0.13, 148),
      leafLight: oklch(0.7, 0.15, 135),
      trunk: oklch(0.42, 0.05, 50),
      ground: oklch(0.66, 0.13, 145),
      reveal: oklch(0.93, 0.03, 88),
      snow: oklch(0.99, 0.005, 240),
      panel: oklch(0.45, 0.12, 255),
    },
    haze: oklch(0.82, 0.07, 228),
    lit: oklch(0.56, 0.1, 245),
    lights: 0,
    dim: 1,
  },
  dusk: {
    tones: {
      block: oklch(0.56, 0.09, 320),
      shade: oklch(0.42, 0.08, 300),
      roof: oklch(0.46, 0.08, 305),
      glass: oklch(0.33, 0.06, 295),
      leaf: oklch(0.32, 0.07, 185),
      leafLight: oklch(0.42, 0.08, 160),
      trunk: oklch(0.26, 0.04, 320),
      ground: oklch(0.34, 0.07, 200),
      reveal: oklch(0.5, 0.07, 320),
      snow: oklch(0.8, 0.06, 330),
      panel: oklch(0.3, 0.08, 280),
    },
    haze: oklch(0.56, 0.14, 335),
    lit: oklch(0.9, 0.13, 82),
    lights: 0.35,
    dim: 0.7,
  },
  night: {
    tones: {
      block: oklch(0.34, 0.05, 282),
      shade: oklch(0.26, 0.045, 280),
      roof: oklch(0.29, 0.045, 280),
      glass: oklch(0.21, 0.035, 280),
      leaf: oklch(0.23, 0.045, 220),
      leafLight: oklch(0.31, 0.055, 200),
      trunk: oklch(0.18, 0.02, 280),
      ground: oklch(0.24, 0.05, 230),
      reveal: oklch(0.33, 0.05, 290),
      snow: oklch(0.8, 0.035, 280),
      panel: oklch(0.2, 0.05, 270),
    },
    haze: oklch(0.34, 0.09, 295),
    lit: oklch(0.9, 0.13, 85),
    lights: 0.5,
    dim: 0.5,
  },
};

/** The strip of colour up the side of each block */
const STRIPS = [
  oklch(0.74, 0.12, 200),
  oklch(0.8, 0.13, 70),
  oklch(0.72, 0.15, 350),
  oklch(0.76, 0.13, 150),
  oklch(0.7, 0.14, 290),
];
/** Fairy lights, in December */
const BULBS = [
  oklch(0.86, 0.17, 85),
  oklch(0.7, 0.22, 25),
  oklch(0.82, 0.16, 160),
  oklch(0.78, 0.13, 220),
];

/* ---------- Shapes ---------- */

/** One thing outside: where it stands and what colour it takes */
interface Piece {
  m: Matrix4;
  tone: Tone;
  /** How far into the haze, 0 to 1 */
  haze: number;
  /** A painted colour of its own, in place of the tone */
  tint?: Color;
  /** A window: the number decides whether its light is on */
  win?: number;
  /** A light that glows whatever the hour */
  glow?: boolean;
}

/* The estate is shaded in the shader, from each face's own normal: lit
   from above and from the south west, so it costs nothing to draw. (A
   colour attribute on the geometry came out black next to the instance
   colours, so the light is worked out here instead.) */
/** A cube a metre across: the top lightest, then the front, then the sides */
const BOX_SHADE =
  "n.y > 0.5 ? 1.0 : n.z > 0.5 ? 0.9 : n.x < -0.5 ? 0.74 : n.x > 0.5 ? 0.8 : n.z < -0.5 ? 0.62 : 0.56";
/** A soft ball, lighter on top */
const BALL_SHADE =
  "0.66 + 0.34 * clamp(dot(n, normalize(vec3(-0.35, 0.82, 0.45))) * 0.6 + 0.5, 0.0, 1.0)";

/** A flat-colour material that darkens each face by `shade`, a GLSL
    expression of the face's own normal `n` */
function shaded(shade: string, key: string) {
  const mat = new MeshBasicMaterial();
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vShade;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\n{ vec3 n = normal; vShade = ${shade}; }`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vShade;")
      .replace(
        "#include <color_fragment>",
        "#include <color_fragment>\ndiffuseColor.rgb *= vShade;"
      );
  };
  mat.customProgramCacheKey = () => `u26-outside-${key}`;
  return mat;
}

export interface OutsideOptions {
  /** The middle of the glass on the wall, and its size */
  window: { x: number; y: number; w: number; h: number };
  /** Every sky the glass may show: all of them turn with the camera */
  skies: Texture[];
  /** December: snow on the roofs and falling, and fairy lights */
  festive: boolean;
  /** A phone or the miniature: fewer windows in the far blocks */
  lite: boolean;
  /** Which sky is showing: the room decides, from the visitor's clock */
  phase: () => SkyPhase;
  /** The room's own clock, which stands still when motion is turned off */
  time: () => number;
}

export function buildOutside(glass: Mesh, o: OutsideOptions) {
  const wall = glass.parent;
  if (!wall) {
    return;
  }
  const { festive, lite } = o;
  const win = o.window;
  const left = win.x - win.w / 2;
  const right = win.x + win.w / 2;
  const sill = win.y - win.h / 2;
  const head = win.y + win.h / 2;
  /** Where something `d` metres back must stand to show `u` across the
      glass and at height `v` from the home view */
  const X = (u: number, d: number) => left + u + HOME_A_SOFT * d;
  const Y = (v: number, d: number) => v - HOME_K * d;
  /** The lowest height the camera can ever see at `d` metres back */
  const floorAt = (d: number) => sill - K_LOW * d - 0.12;

  const boxes: Piece[] = [];
  const balls: Piece[] = [];
  const turn = new Quaternion();
  const size = new Vector3();
  const place = new Vector3();
  const put = (
    list: Piece[],
    at: [number, number, number],
    dims: [number, number, number],
    tone: Tone,
    haze = 0,
    more: Partial<Piece> = {}
  ) => {
    const piece: Piece = {
      m: new Matrix4().compose(
        place.set(at[0], at[1], at[2]),
        turn,
        size.set(dims[0], dims[1], dims[2])
      ),
      tone,
      haze,
      ...more,
    };
    list.push(piece);
    return piece;
  };
  /** A box by its middle */
  const box = (
    at: [number, number, number],
    dims: [number, number, number],
    tone: Tone,
    haze = 0,
    more?: Partial<Piece>
  ) => put(boxes, at, dims, tone, haze, more);
  /** A ball by its middle and its three radii */
  const ball = (
    at: [number, number, number],
    radii: [number, number, number],
    tone: Tone,
    haze = 0,
    more?: Partial<Piece>
  ) => put(balls, at, radii, tone, haze, more);

  /* ---------- The opening ---------- */

  // The wall is 16 cm thick, and the glass sits on its inside face: looking
  // out, the sill and one side of the opening are in view before anything
  // else. A lip runs along the outside of the sill.
  const deep = WALL + 0.07;
  const mid = 0.04 - deep / 2;
  box([win.x, sill - 0.2, mid], [win.w + 0.6, 0.4, deep], "reveal");
  box([win.x, head + 0.2, mid], [win.w + 0.6, 0.4, deep], "reveal");
  box([left - 0.2, win.y, mid], [0.4, win.h, deep], "reveal");
  box([right + 0.2, win.y, mid], [0.4, win.h, deep], "reveal");
  box(
    [win.x, sill - 0.03, 0.04 - deep - 0.03],
    [win.w + 0.7, 0.06, 0.06],
    festive ? "snow" : "shade"
  );
  if (festive) {
    // Snow lying along the sill, and a string of lights across it
    for (let i = 0; i < 9; i++) {
      const x = left + 0.06 + (i / 8) * (win.w - 0.12);
      ball(
        [x, sill + 0.005, -0.06 - hash(i + 3) * 0.05],
        [0.09, 0.028 + hash(i + 9) * 0.02, 0.07],
        "snow"
      );
    }
    for (let i = 0; i < 12; i++) {
      const x = left + 0.05 + (i / 11) * (win.w - 0.1);
      ball(
        [x, sill + 0.045 + Math.sin(i * 1.7) * 0.008, -deep + 0.045],
        [0.016, 0.016, 0.016],
        "block",
        0,
        { tint: BULBS[i % BULBS.length], glow: true }
      );
    }
  }

  /* ---------- Trees ---------- */

  /** A rain tree: a trunk and a wide, soft crown of leaf clusters */
  const tree = (x: number, top: number, z: number, s: number, haze: number) => {
    const d = -z;
    box(
      [x, mix(floorAt(d), top, 0.5) - 0.1 * s, z],
      [0.05 * s, top - floorAt(d), 0.05 * s],
      "trunk",
      haze
    );
    const clumps: [number, number, number, number][] = [
      [-0.3, -0.16, 0.02, 0.2],
      [-0.12, -0.08, -0.08, 0.24],
      [0.1, -0.06, 0.06, 0.25],
      [0.3, -0.15, -0.02, 0.2],
      [0, -0.2, 0.14, 0.22],
    ];
    clumps.forEach(([dx, dy, dz, r], i) => {
      const at: [number, number, number] = [
        x + dx * s,
        top + (dy - 0.1) * s,
        z + dz * s,
      ];
      ball(at, [r * s, r * 0.8 * s, r * s], "leaf", haze);
      if (i < 4) {
        ball(
          [at[0] - 0.03 * s, at[1] + r * 0.42 * s, at[2] + 0.02 * s],
          [r * 0.62 * s, r * 0.42 * s, r * 0.62 * s],
          festive ? "snow" : "leafLight",
          haze
        );
      }
    });
  };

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

  /* ---------- The ground, far below ---------- */

  // Only in view when the camera climbs and looks down: grass between the
  // rows, a step lower each time, and the haze closing it off at the back
  const wide = A_MAX * 4.4 * 2 + win.w + 2;
  const lawn = (from: number, to: number, haze: number) => {
    const top = sill - 0.93 * from;
    box(
      [win.x, top - 1, -(from + to) / 2],
      [wide, 2, to - from],
      "ground",
      haze
    );
    return top;
  };
  const near = lawn(WALL + 0.1, 1.45, 0);
  const second = lawn(2.05, 2.5, 0.3);
  const third = lawn(2.94, 3.55, 0.55);
  box([win.x, Y(1.32, 4.3) - 3, -4.4], [wide, 6, 0.2], "ground", 0.82);

  // Rain trees: two in view from the home angle, their crowns just clear of
  // the sill, and the rest scattered along the grass for the other angles
  tree(X(0.2, 1), Y(1.5, 1), -1, 1, 0);
  tree(X(0.52, 0.72), Y(1.3, 0.72), -0.72, 0.8, 0);
  for (let i = 0; i < 9; i++) {
    const d = 0.55 + hash(i + 200) * 0.7;
    const x = win.x + (i - 4 + hash(i + 210) * 0.7) * 0.9;
    if (Math.abs(x - X(0.36, d)) < 0.75) {
      continue;
    }
    tree(
      x,
      near + 0.75 + hash(i + 220) * 0.45,
      -d,
      0.75 + hash(i + 230) * 0.3,
      0
    );
  }
  for (let i = 0; i < (lite ? 7 : 14); i++) {
    const x = win.x + (i - 6.5 + hash(i + 300) * 0.6) * (lite ? 1.5 : 0.75);
    tree(x, second + 0.42 + hash(i + 310) * 0.2, -2.28, 0.55, 0.3);
  }
  for (let i = 0; i < (lite ? 8 : 16); i++) {
    const x = win.x + (i - 7.5 + hash(i + 400) * 0.6) * (lite ? 1.9 : 0.95);
    tree(x, third + 0.36 + hash(i + 410) * 0.16, -3.25, 0.45, 0.55);
  }

  /* ---------- Snow, in December ---------- */

  const FLAKES = festive ? (lite ? 60 : 110) : 0;
  const flakes = Array.from({ length: FLAKES }, (_, i) => {
    const d = 0.12 + hash(i + 500) ** 1.5 * 2.6;
    return {
      piece: ball([0, 0, 0], [0.012, 0.012, 0.012], "snow", d * 0.12),
      d,
      // Across what the window can see at that depth, and a little more
      x:
        win.x + (hash(i + 510) - 0.5) * (win.w + 2 * d + 0.6) + HOME_A_SOFT * d,
      y: hash(i + 520),
      fall: 0.05 + hash(i + 530) * 0.06,
      size: 0.009 + hash(i + 540) * 0.009,
      sway: hash(i + 550) * 6.3,
    };
  });
  const firstFlake = balls.length - FLAKES;

  /* ---------- Onto the screen ---------- */

  // The glass itself is now two things. One, unseen, marks the pixels the
  // glass covers: it is drawn after the room, so the curtains, the screens
  // on the desk and anything else in front of the window keep their place.
  const mask = new Mesh(
    glass.geometry,
    new MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: AlwaysStencilFunc,
      stencilZPass: ReplaceStencilOp,
    })
  );
  mask.position.copy(glass.position);
  mask.rotation.copy(glass.rotation);
  mask.renderOrder = 40;
  mask.raycast = () => undefined;
  wall.add(mask);

  // The other is the sky. It draws on those pixels only, and as far away as
  // there is, so that the estate, which really is behind the wall, can draw
  // over it and sort itself out by depth.
  /** Only where the glass marked */
  const through = (mat: MeshBasicMaterial) => {
    mat.stencilWrite = true;
    mat.stencilRef = 1;
    mat.stencilFunc = EqualStencilFunc;
    return mat;
  };
  const pane = through(glass.material as MeshBasicMaterial);
  pane.depthFunc = AlwaysDepth;
  pane.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      "#include <project_vertex>\n\tgl_Position.z = gl_Position.w * 0.9999;"
    );
  };
  glass.renderOrder = 41;
  for (const tex of o.skies) {
    tex.repeat.set(SKY_FRAME.w / SKY_W, SKY_FRAME.h / SKY_H);
  }

  /** How the estate leans for this camera: see `aim` */
  const lean = new Matrix4();
  const meshOf = (
    geo: BufferGeometry,
    mat: MeshBasicMaterial,
    list: Piece[],
    order: number
  ) => {
    const mesh = new InstancedMesh(geo, through(mat), list.length);
    // The colours come with the first frame, but the buffer for them has to
    // be there before the mesh is first drawn, or it draws black
    const white = new Color(1, 1, 1);
    list.forEach((piece, i) => {
      mesh.setMatrixAt(i, piece.m);
      mesh.setColorAt(i, white);
    });
    mesh.renderOrder = order;
    // It is always looked at through the window, wherever its middle is
    mesh.frustumCulled = false;
    mesh.raycast = () => undefined;
    mesh.matrixAutoUpdate = false;
    mesh.matrixWorldAutoUpdate = false;
    mesh.onBeforeRender = () => {
      mesh.matrixWorld.multiplyMatrices(wall.matrixWorld, lean);
    };
    wall.add(mesh);
    return mesh;
  };
  const boxMesh = meshOf(
    new BoxGeometry(1, 1, 1),
    shaded(BOX_SHADE, "box"),
    boxes,
    42
  );
  const ballMesh = meshOf(
    new IcosahedronGeometry(1, 1),
    shaded(BALL_SHADE, "ball"),
    balls,
    43
  );

  /* ---------- Colour, by the hour ---------- */

  const lights = boxes
    .map((piece, i) => ({ piece, i }))
    .filter(({ piece }) => piece.win !== undefined);
  /** Windows that have been switched since the sky last changed */
  const flipped = new Set<number>();
  const colour = new Color();
  const paint = (piece: Piece, look: Look, i: number) => {
    if (piece.win !== undefined) {
      const on =
        look.lights > 0 && hash(piece.win) < look.lights !== flipped.has(i);
      colour.copy(on ? look.lit : look.tones.glass);
      return colour.lerp(look.haze, on ? piece.haze * 0.35 : piece.haze);
    }
    if (piece.tint) {
      colour.copy(piece.tint);
      if (!piece.glow) {
        colour.multiplyScalar(look.dim);
      }
    } else {
      colour.copy(look.tones[piece.tone]);
    }
    return colour.lerp(look.haze, piece.haze);
  };
  let phase: SkyPhase | null = null;
  const repaint = (next: SkyPhase) => {
    phase = next;
    flipped.clear();
    const look = LOOKS[next];
    boxes.forEach((piece, i) => boxMesh.setColorAt(i, paint(piece, look, i)));
    balls.forEach((piece, i) => ballMesh.setColorAt(i, paint(piece, look, i)));
    for (const mesh of [boxMesh, ballMesh]) {
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }
    }
  };

  /* ---------- Every frame ---------- */

  let flickAt = 0;
  let flick = 0;
  const m = new Matrix4();
  const tick = (time: number) => {
    const next = o.phase();
    if (next !== phase) {
      repaint(next);
    }
    const look = LOOKS[next];
    // After dark a window goes on or off every so often
    if (look.lights > 0 && lights.length > 0 && time - flickAt > 0.9) {
      flickAt = time;
      flick++;
      const { piece, i } =
        lights[Math.floor(hash(flick * 3.7) * lights.length)];
      if (flipped.has(i)) {
        flipped.delete(i);
      } else {
        flipped.add(i);
      }
      boxMesh.setColorAt(i, paint(piece, look, i));
      if (boxMesh.instanceColor) {
        boxMesh.instanceColor.needsUpdate = true;
      }
    }
    if (FLAKES > 0) {
      flakes.forEach((f, i) => {
        const top = head + 0.1 - HOME_K * f.d * 0.4;
        const drop = win.h + 0.3 + K_LOW * f.d;
        const y = top - ((f.y + time * f.fall) % 1) * drop;
        const x = f.x + Math.sin(time * 0.8 + f.sway) * 0.035;
        m.makeScale(f.size, f.size, f.size).setPosition(x, y, -f.d);
        ballMesh.setMatrixAt(firstFlake + i, m);
      });
      ballMesh.instanceMatrix.needsUpdate = true;
    }
  };

  /* Which way this camera looks, as the window sees it: how far the view
     slides sideways and down for each metre of depth. The estate is built
     for the true slide. Where the true slide would run away (the wall
     nearly edge on, or the camera right up or down), the estate leans to
     meet a gentler one, and the sky turns by the same gentler measure. */
  const look = new Vector3();
  const facing = new Quaternion();
  mask.onBeforeRender = (_renderer, _scene, camera) => {
    tick(o.time());
    camera.getWorldDirection(look);
    look.applyQuaternion(wall.getWorldQuaternion(facing).invert());
    // The glass faces +z, into the room: looking out is -z
    const out = Math.max(-look.z, 0.0001);
    const a = look.x / out;
    const k = -look.y / out;
    const aSoft = soft(a);
    const kSoft = HOME_K + (Math.min(k, K_MAX) - HOME_K) * LIFT;
    lean.identity();
    // x and y each shift by a measure of z
    lean.elements[8] = aSoft - a;
    lean.elements[9] = k - kSoft;
    const tex = pane.map;
    if (tex) {
      const x = SKY_FRAME.x + SKY_TURN * (aSoft - HOME_A_SOFT);
      const y = SKY_FRAME.y + SKY_RISE * (kSoft - HOME_K);
      tex.offset.set(
        Math.min(Math.max(x, 0), SKY_W - SKY_FRAME.w) / SKY_W,
        1 -
          (Math.min(Math.max(y, 0), SKY_H - SKY_FRAME.h) + SKY_FRAME.h) / SKY_H
      );
    }
  };
}
