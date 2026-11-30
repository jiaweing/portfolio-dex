import {
  BoxGeometry,
  type BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  type Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  OctahedronGeometry,
  PlaneGeometry,
  SRGBColorSpace,
  type Texture,
  TubeGeometry,
  Vector3,
} from "three";
import {
  arc,
  ball,
  box,
  cyl,
  easeBack,
  easeInOut,
  easeOut,
  FOIL_SPEED,
  foilAt,
  foilSlice,
  INK,
  INK_LIST,
  type Mats,
  oklch,
  shape,
  weld,
} from "./kit";
import { dozy, elephant, nibble, rabbit, redPanda } from "./plushies";
import type { Screens } from "./screens";
import { softBox, softPlane } from "./soft";
import type { Cue } from "./sound";

/* The room itself. It follows the real one, wall by wall, and the gear on
   the desks follows the gear page. The window wall has both desks in one
   line, both brown standing desks: the main desk on the left with its three
   screens on arms, one stood on end, and the SM7B on a low arm, then the
   second desk in front of the curtain with the Dell and the Acer on its
   end, an ALEX under its right end, and the white chair, running all the
   way into the corner. The high
   shelf and the air conditioner sit above. The wardrobe stands on the next
   wall, just past the end of that desk, with the neon on top. Then the
   queen bed along the far wall, with its row of plush toys under the wavy
   light, and a third ALEX at its foot. The TV and the door close the loop,
   and the IKEA MALM and two ALEX units run along the left wall from the
   end of the main desk. The mess is left out. Sizes are in metres, more or
   less. */

export const ROOM = { w: 4.4, d: 3.5, h: 2.7 };
/** Where the camera rests: on the window wall, a little from the left */
export const HOME_AZ = (-26 * Math.PI) / 180;
/** The window, on the window wall: its centre and the size of the glass */
export const WINDOW = { x: 3.14, y: 1.6, w: 1.14, h: 1.24 };

/** n is the window wall. The rest follow clockwise, as the room is walked. */
export type WallId = "n" | "e" | "s" | "w";

export interface Wall {
  id: WallId;
  node: Group;
  /** Points out of the room */
  nx: number;
  nz: number;
  /** False once the camera has come round behind it */
  stand: boolean;
  /** 1 when it stands, 0 when it has dropped out of the camera's way */
  up: number;
}

export type V3 = [number, number, number];

export interface Actor {
  id: string;
  /** Counts toward the collection; the rest are toys */
  collect: boolean;
  root: Object3D;
  baseY: number;
  hit: Mesh;
  /** Where its name tag sits, in the room */
  anchor: Vector3;
  /** Where the camera looks when it is picked, and how close it gets */
  focus: Vector3;
  zoom: number;
  /** The side the camera swings to, so the thing shows its face */
  az: number;
  /** The wall it hangs on, if any: it goes when the wall goes */
  wall?: WallId;
  /** Seconds its reaction lasts */
  dur: number;
  /** p runs 0 to 1 over the reaction, t is seconds since the click */
  react?: (p: number, t: number) => void;
  /** Called once on each press, for things that switch between states */
  tap?: () => void;
  /** What the press sounds like, asked after `tap`, so a switch can sound
      different going on and going off */
  cue?: () => Cue;
  hover: number;
  clickedAt: number;
}

export const C = {
  wall: oklch(0.945, 0.028, 88),
  trim: oklch(0.985, 0.012, 90),
  floor: oklch(0.82, 0.022, 78),
  plinth: oklch(0.3, 0.024, 62),
  wood: oklch(0.74, 0.1, 68),
  woodDark: oklch(0.56, 0.09, 58),
  white: oklch(0.97, 0.008, 90),
  cream: oklch(0.93, 0.03, 88),
  black: oklch(0.27, 0.014, 285),
  coal: oklch(0.36, 0.014, 280),
  grey: oklch(0.66, 0.012, 265),
  curtain: oklch(0.45, 0.03, 165),
  sheet: oklch(0.42, 0.04, 300),
  duvet: oklch(0.88, 0.06, 192),
  duvet2: oklch(0.8, 0.07, 198),
  leaf: oklch(0.7, 0.15, 150),
  teal: oklch(0.62, 0.09, 215),
  sky: oklch(0.78, 0.1, 235),
  yellow: oklch(0.88, 0.17, 98),
  red: oklch(0.63, 0.21, 25),
};

/** The same room every time: a small seeded dice */
function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a * 9301 + 49_297) % 233_280;
    return a / 233_280;
  };
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
/** A slice of the reaction, stretched back out to 0 to 1 */
const part = (p: number, from: number, to: number) =>
  clamp01((p - from) / (to - from));

export function group(parent: Object3D, at: V3 = [0, 0, 0], own = false) {
  const g = new Group();
  g.position.set(...at);
  g.userData.own = own;
  parent.add(g);
  return g;
}

/** A mesh with its own material, left out of the weld */
export function plain(
  parent: Object3D,
  geo: BufferGeometry,
  mat: Material,
  at: V3,
  rot?: V3
) {
  const mesh = new Mesh(geo, mat);
  mesh.position.set(...at);
  if (rot) {
    mesh.rotation.set(...rot);
  }
  parent.add(mesh);
  return mesh;
}

/** A flat picture. It faces +z until it is turned. `round` is the radius of
    its corners, for a screen that sits in a rounded case. */
function picture(
  parent: Object3D,
  tex: Texture,
  w: number,
  h: number,
  at: V3,
  rotY = 0,
  cutout = false,
  round = 0
) {
  const mat = new MeshBasicMaterial({
    map: tex,
    transparent: cutout,
    depthWrite: !cutout,
  });
  if (cutout) {
    mat.side = DoubleSide;
  }
  const geo = round > 0 ? softPlane(w, h, round) : new PlaneGeometry(w, h);
  return plain(parent, geo, mat, at, [0, rotY, 0]);
}

/** A screen on a clamp-on arm: the clamp at the back of the desk, a short
    post, an arm out to the back of the screen, and a light bar along its top
    edge throwing a little light down. `at` is where the screen would stand. */
function armedMonitor(
  k: Kit,
  at: V3,
  w: number,
  h: number,
  tex: Texture,
  rotY: number,
  lift = 0.14
) {
  const g = group(k.root, at, true);
  g.rotation.y = rotY;
  // Clamp and post, behind the screen
  box(g, C.black, [0.07, 0.03, 0.08], [0, 0, -0.13], { r: 0.008 });
  cyl(g, C.black, [0.018, 0.018, lift + h * 0.55], [0, 0.03, -0.13]);
  // The arm out to the screen's back plate
  box(g, C.coal, [0.03, 0.03, 0.11], [0, lift + h * 0.45, -0.075], { r: 0.01 });
  box(g, C.black, [0.09, 0.09, 0.012], [0, lift + h * 0.45 - 0.03, -0.03], {
    r: 0.006,
  });
  const head = group(g, [0, lift, 0], true);
  box(head, C.black, [w + 0.03, h + 0.03, 0.026], [0, 0, 0], { corner: 0.02 });
  picture(head, tex, w, h, [0, (h + 0.03) / 2, 0.0145], 0, false, 0.012);
  // The light bar: a black rod clipped over the top edge, lit underneath
  const bar = Math.min(0.46, w * 0.72);
  cyl(head, C.black, [0.012, 0.012, bar], [0, 0, 0], {
    rot: [0, 0, Math.PI / 2],
    r: 0.004,
  }).position.set(0, h + 0.042, 0.012);
  box(
    head,
    oklch(0.97, 0.03, 85),
    [bar * 0.9, 0.003, 0.008],
    [0, h + 0.03, 0.02],
    {
      glow: true,
    }
  );
  return { g, head };
}

/** A Secretlab gaming chair, facing +z, like the two in the room. The seat
    spins on its base. A tall backrest with wide shoulder wings and side
    bolsters, a bucket seat with raised edges, a black head pillow on a strap,
    and the name on the backrest and the pillow. Every part is a fat cushion:
    nothing on it is thinner than a hand. */
function chair(
  parent: Object3D,
  at: V3,
  rotY: number,
  shell: Color,
  pad: Color,
  logos: { back: Texture; pillow: Texture }
) {
  const g = group(parent, at, true);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = box(g, C.black, [0.32, 0.05, 0.07], [0, 0.03, 0], { r: 0.024 });
    leg.position.x = Math.cos(a) * 0.16;
    leg.position.z = Math.sin(a) * 0.16;
    leg.rotation.y = -a;
    ball(g, C.coal, 0.042, [Math.cos(a) * 0.3, 0.042, Math.sin(a) * 0.3]);
  }
  cyl(g, C.black, [0.04, 0.05, 0.3], [0, 0.07, 0]);
  const top = group(g, [0, 0, 0], true);
  top.rotation.y = rotY;

  // The bucket seat: a base, a softer middle and two raised edges
  box(top, C.black, [0.5, 0.08, 0.46], [0, 0.33, -0.01], { r: 0.035 });
  box(top, shell, [0.56, 0.12, 0.52], [0, 0.38, 0], { r: 0.06, corner: 0.14 });
  box(top, pad, [0.36, 0.05, 0.42], [0, 0.49, 0.02], { r: 0.024, corner: 0.1 });
  for (const side of [-1, 1]) {
    box(top, shell, [0.1, 0.08, 0.46], [side * 0.235, 0.47, 0.02], {
      r: 0.04,
      corner: 0.06,
    });
  }

  // The backrest leans back on its own hinge. Its parts are placed in its
  // own space: up is up the backrest, +z is out of its face.
  const back = group(top, [0, 0.5, -0.27], true);
  back.rotation.x = -0.14;
  box(back, shell, [0.44, 0.86, 0.14], [0, 0, 0], { r: 0.06, corner: 0.16 });
  // Wide shoulders, the Secretlab wings
  box(back, shell, [0.6, 0.24, 0.15], [0, 0.5, -0.005], {
    r: 0.065,
    corner: 0.1,
  });
  // Side bolsters that hug the back
  for (const side of [-1, 1]) {
    box(back, shell, [0.1, 0.5, 0.17], [side * 0.215, 0.02, 0.02], {
      r: 0.045,
      corner: 0.05,
    });
  }
  // The soft middle, in the second colour
  box(back, pad, [0.28, 0.42, 0.03], [0, 0.05, 0.07], {
    r: 0.014,
    corner: 0.08,
  });
  // The lumbar pillow at the small of the back
  box(back, C.black, [0.3, 0.13, 0.08], [0, 0.1, 0.1], {
    r: 0.04,
    corner: 0.06,
  });
  // The black head pillow on its strap
  box(back, C.black, [0.34, 0.15, 0.1], [0, 0.56, 0.1], {
    r: 0.045,
    corner: 0.07,
  });
  picture(back, logos.pillow, 0.14, 0.056, [0, 0.637, 0.152], 0, true);
  // The name across the top of the backrest
  picture(back, logos.back, 0.15, 0.06, [0, 0.79, 0.072], 0, true);

  // The armrests
  for (const side of [-1, 1]) {
    box(top, C.black, [0.045, 0.19, 0.045], [side * 0.31, 0.44, 0.0]);
    box(top, C.black, [0.09, 0.05, 0.3], [side * 0.31, 0.62, 0.04], {
      r: 0.024,
      corner: 0.04,
    });
  }
  return { g, top };
}

/** One letter in its envelope, lying flat on `at` */
function envelope(parent: Object3D, at: V3, rot: V3, own = false) {
  const g = group(parent, at, own);
  g.rotation.set(...rot);
  box(g, C.cream, [0.27, 0.014, 0.18], [0, 0, 0]);
  box(g, INK.pink, [0.045, 0.004, 0.045], [0.09, 0.014, -0.05]);
  return g;
}

export interface Kit {
  root: Group;
  /** True in December, when the room is dressed up */
  festive: boolean;
  /** Things a later builder may want to dress up */
  refs: { bigPlush?: Group; monitor?: Group };
  mats: Mats;
  screens: Screens;
  logos: Logos;
  walls: Record<WallId, Wall>;
  rand: () => number;
  idles: ((time: number, dt: number) => void)[];
  /** Pieces of foil: each shows a slice of the gradient, and it all drifts */
  foil: (
    parent: Object3D,
    geo: BufferGeometry,
    at: V3,
    from: number,
    to: number,
    rot?: V3
  ) => Mesh;
  /** Makes a thing in the room something you can press */
  add: (id: string, node: Object3D, o: Press) => void;
}

interface Press {
  collect?: boolean;
  /** Size and centre of the part you can press, in its own space */
  hit: V3;
  hitAt: V3;
  /** Height of its name tag, in its own space */
  top: number;
  /** Where the name tag sits, if not straight above */
  markAt?: V3;
  zoom: number;
  /** Degrees round the room, if the home view shows its back */
  az?: number;
  wall?: WallId;
  dur?: number;
  react?: Actor["react"];
  tap?: Actor["tap"];
  /** A sound that never changes, or one that depends on the state */
  cue?: Cue | Actor["cue"];
}

const { w: W, d: D, h: H } = ROOM;
const TURN = Math.PI / 2;
/** Thickness of a wall */
const T = 0.16;
/** How far the top of a wall is rolled over, and how round the outside
    corners of the room are */
const EDGE = 0.04;
const CORNER = T - EDGE;

/** How round a chest of drawers or a cupboard is */
const CHEST = { r: 0.04, corner: 0.07 };

/** A holder that turns a thing built to face +x */
function turned(parent: Object3D, at: V3, rotY: number) {
  const g = group(parent, at, true);
  g.rotation.y = rotY;
  return g;
}

/* CJ Hendry's plush flowers, from her Flower Market: fat felt stems with a
   leaf, and soft stuffed heads. A spiky chrysanthemum, a tulip cup, a rose
   and a fluffy pompom, the mix in the vase in the real room. */
type Bloom = "mum" | "tulip" | "rose" | "pom";

const STEM = oklch(0.56, 0.13, 148);

/** A spiky chrysanthemum: two rings of long petals round a small heart */
function mum(g: Object3D, petal: Color, heart: Color) {
  ball(g, heart, 0.022, [0, 0.012, 0], { squash: [1, 0.7, 1] });
  for (const [n, reach, lift, tip, turn] of [
    [11, 0.046, 0.008, 0.32, 0],
    [9, 0.034, 0.022, 0.75, 0.3],
  ]) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + turn;
      const p = ball(
        g,
        petal,
        0.03,
        [Math.cos(a) * reach, lift, Math.sin(a) * reach],
        { squash: [1, 0.26, 0.34] }
      );
      p.rotation.set(0, -a, tip);
    }
  }
}

/** A tulip: three fat petals closed into a cup */
function tulip(g: Object3D, petal: Color, heart: Color) {
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const p = ball(
      g,
      petal,
      0.032,
      [Math.cos(a) * 0.018, 0.04, Math.sin(a) * 0.018],
      { squash: [0.62, 1.35, 0.9] }
    );
    p.rotation.set(0, -a, -0.2);
  }
  ball(g, heart, 0.02, [0, 0.03, 0]);
}

/** A rose: a round bud wrapped in five soft outer petals */
function rose(g: Object3D, petal: Color, heart: Color) {
  ball(g, petal, 0.042, [0, 0.03, 0], { squash: [1, 0.82, 1] });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const p = ball(
      g,
      petal,
      0.026,
      [Math.cos(a) * 0.034, 0.024, Math.sin(a) * 0.034],
      { squash: [0.5, 0.9, 1] }
    );
    p.rotation.y = -a;
  }
  ball(g, heart, 0.022, [0, 0.058, 0], { squash: [1, 0.7, 1] });
}

/** A fluffy pompom: a ball covered in little tufts */
function pom(g: Object3D, petal: Color, heart: Color) {
  ball(g, petal, 0.044, [0, 0.04, 0]);
  for (let i = 0; i < 16; i++) {
    // Spread evenly over the ball, a golden-angle spiral
    const yy = 1 - (i + 0.5) / 8;
    const r = Math.sqrt(Math.max(0, 1 - yy * yy));
    const a = i * 2.4;
    ball(g, i % 3 ? petal : heart, 0.016, [
      Math.cos(a) * r * 0.044,
      0.04 + yy * 0.044,
      Math.sin(a) * r * 0.044,
    ]);
  }
}

/** Each plush flower head, built facing up from its own origin */
const BLOOMS: Record<Bloom, (g: Object3D, petal: Color, heart: Color) => void> =
  { mum, tulip, rose, pom };

/** A white vase of CJ Hendry plush flowers, standing on `at` */
function flowers(parent: Object3D, at: V3) {
  const [x, y, z] = at;
  cyl(parent, C.trim, [0.048, 0.04, 0.17], [x, y, z]);
  cyl(parent, C.cream, [0.05, 0.05, 0.02], [x, y + 0.16, z]);
  const heads: [Bloom, Color, Color, number, number, number][] = [
    // kind, petal, heart, angle round the vase, lean, height
    ["mum", C.red, INK.amber, 0.3, 0.32, 0.36],
    ["tulip", INK.pink, C.yellow, 2.2, 0.26, 0.31],
    ["pom", C.cream, INK.pink, 4.1, 0.2, 0.28],
    ["rose", oklch(0.58, 0.2, 18), oklch(0.5, 0.19, 18), 5.3, 0.12, 0.4],
  ];
  for (const [kind, petal, heart, a, lean, tall] of heads) {
    const g = group(parent, [x, y + 0.08, z], false);
    g.rotation.set(Math.sin(a) * lean, 0, -Math.cos(a) * lean);
    cyl(g, STEM, [0.009, 0.011, tall], [0, 0, 0]);
    const leaf = ball(g, STEM, 0.03, [0.024, tall * 0.5, 0], {
      squash: [0.9, 0.3, 0.5],
    });
    leaf.rotation.z = 0.7;
    const head = group(g, [0, tall, 0], false);
    BLOOMS[kind](head, petal, heart);
  }
}

/** A fan on a stem, blowing toward +x. Its blades turn on their own group. */
function fan(parent: Object3D, at: V3, stem: number, r: number) {
  const g = group(parent, at, true);
  cyl(g, C.black, [r * 0.55, r * 0.65, 0.03], [0, 0, 0]);
  box(g, C.black, [0.035, stem, 0.035], [0, 0.03, 0]);
  const cage = cyl(g, C.coal, [r, r, 0.07], [0, 0, 0], {
    rot: [0, 0, TURN],
  });
  cage.position.set(0.02, stem + r, 0);
  const blades = group(g, [0.062, stem + r, 0], true);
  for (let i = 0; i < 3; i++) {
    const blade = box(blades, C.grey, [0.008, r * 0.82, r * 0.36], [0, 0, 0], {
      corner: r * 0.17,
    });
    const a = (i / 3) * Math.PI * 2;
    blade.position.set(0, Math.cos(a) * r * 0.44, Math.sin(a) * r * 0.44);
    blade.rotation.x = a;
  }
  cyl(blades, C.black, [0.03, 0.03, 0.016], [0, 0, 0], {
    rot: [0, 0, TURN],
  }).position.set(0.004, 0, 0);
  return { g, blades };
}

/** Turns a fan's blades. A press switches it off, and it slows to a stop; a
    press again switches it on, and it rushes up to speed and settles. */
function motor(k: Kit, blades: Object3D, speed: number, rush: number) {
  let on = true;
  let spin = speed;
  let kick = 0;
  k.idles.push((_time, dt) => {
    kick = Math.max(0, kick - dt * 0.8);
    const want = on ? speed + rush * kick : 0;
    spin += (want - spin) * Math.min(1, dt * (on ? 2 : 0.6));
    blades.rotation.x += dt * spin;
  });
  return {
    on: () => on,
    toggle: () => {
      on = !on;
      kick = on ? 1 : 0;
    },
  };
}

/** Whole turns of the gradient in one lap of the ceiling strip */
const STRIP_TURNS = 4;

/* The shell: a floor and four walls. Each wall carries its own cove, light
   strip and skirting, so it can drop out of the camera's way in one piece. */
function buildShell(k: Kit) {
  const { root, foil, walls } = k;

  // The slab the room stands on. The floor inside the walls stays put. The
  // strip under each wall belongs to that wall and drops with it, so when a
  // wall is out of the way the floor ends where the wall stood, and the bed
  // and the cabinets that stood against it sit right on the edge.
  const inside = { r: 0.012, corner: 0.012 };
  box(root, C.floor, [W, 0.3, D], [W / 2, -0.3, D / 2], {
    ...inside,
    flush: true,
  });
  box(root, C.plinth, [W, 0.14, D], [W / 2, -0.44, D / 2], inside);
  // A footing: floor over plinth, the same length as its wall. The long ones
  // own the corners, as their walls do, and turn them the same way.
  const footing = (
    id: WallId,
    size: [number, number],
    at: [number, number],
    corner: [number, number, number, number]
  ) => {
    const g = walls[id].node;
    const soft = { r: 0.05, corner, axis: "y" as const };
    box(g, C.floor, [size[0], 0.3, size[1]], [at[0], -0.3, at[1]], {
      ...soft,
      flush: true,
    });
    box(g, C.plinth, [size[0], 0.14, size[1]], [at[0], -0.44, at[1]], soft);
  };
  footing("n", [W + T * 2, T], [W / 2, -T / 2], [EDGE, EDGE, CORNER, CORNER]);
  footing(
    "s",
    [W + T * 2, T],
    [W / 2, D + T / 2],
    [CORNER, CORNER, EDGE, EDGE]
  );
  footing("w", [T, D], [-T / 2, D / 2], [EDGE, EDGE, EDGE, EDGE]);
  footing("e", [T, D], [W + T / 2, D / 2], [EDGE, EDGE, EDGE, EDGE]);

  // The window wall and the door wall run the full width and own the corners
  // A wall is a soft slab: its top is rolled over, and the two long ones
  // turn the outside corners of the room
  // The light strip under the cove is one run right round the room: each
  // wall shows its own stretch of the gradient, and where two walls meet
  // they show the same colour, so the colours travel round the corners
  // without a jump. `from` is the colour at the wall's low end (x or z of
  // 0) and `to` at its far end.
  const long = (
    id: WallId,
    z: number,
    inward: number,
    from: number,
    to: number
  ) => {
    const g = walls[id].node;
    box(g, C.wall, [W + T * 2, H, T], [W / 2, 0, z - (inward * T) / 2], {
      axis: "y",
      r: EDGE,
      flush: true,
      corner:
        inward > 0
          ? [EDGE, EDGE, CORNER, CORNER]
          : [CORNER, CORNER, EDGE, EDGE],
    });
    box(g, C.trim, [W, 0.09, 0.07], [W / 2, H - 0.12, z + inward * 0.035]);
    foil(
      g,
      softBox([W - 0.08, 0.035, 0.03]),
      [W / 2, H - 0.15, z + inward * 0.05],
      from,
      to
    );
    box(g, C.trim, [W, 0.09, 0.03], [W / 2, 0, z + inward * 0.015]);
  };
  const short = (
    id: WallId,
    x: number,
    inward: number,
    from: number,
    to: number
  ) => {
    const g = walls[id].node;
    box(g, C.wall, [T, H, D], [x - (inward * T) / 2, 0, D / 2], {
      axis: "y",
      r: EDGE,
      flush: true,
    });
    box(g, C.trim, [0.07, 0.09, D], [x + inward * 0.035, H - 0.12, D / 2]);
    foil(
      g,
      softBox([0.03, 0.035, D - 0.08]),
      [x + inward * 0.05, H - 0.15, D / 2],
      from,
      to
    );
    box(g, C.trim, [0.03, 0.09, D], [x + inward * 0.015, 0, D / 2]);
  };
  // Four whole turns of the gradient in one lap, so the end meets the start
  const lap = STRIP_TURNS / (2 * W + 2 * D);
  const corner = [0, W, W + D, 2 * W + D, 2 * W + 2 * D].map((m) => m * lap);
  long("n", 0, 1, corner[0], corner[1]);
  short("e", W, -1, corner[1], corner[2]);
  long("s", D, -1, corner[3], corner[2]);
  short("w", 0, 1, corner[4], corner[3]);
}

/** One fabric curtain from x0 to x1 on the window wall: a single sheet in
    soft pleats, a little deeper at the hem where it falls loose */
function drape(
  parent: Object3D,
  x0: number,
  x1: number,
  z: number,
  deep: number,
  /** The edge it hangs from when drawn back: 1 the left, -1 the right */
  side: 1 | -1
) {
  const w = x1 - x0;
  // Its own group, pinned at the outer edge, so it can gather toward it
  const g = group(parent, [side === 1 ? x0 : x1, 0, z], true);
  const h = 2.26;
  const pleats = Math.max(3, Math.round(w / 0.1));
  const geo = new PlaneGeometry(w, h, pleats * 10, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) + w / 2) / w;
    const v = (pos.getY(i) + h / 2) / h;
    const fall = deep * (1 + 0.5 * (1 - v));
    pos.setZ(i, Math.sin(u * pleats * Math.PI * 2) * fall);
  }
  geo.translate((side * w) / 2, h / 2, 0);
  geo.computeVertexNormals();
  shape(g, geo, C.curtain, [0, 0.18, 0]);
  // The heading tape along the top
  box(g, oklch(0.4, 0.03, 165), [w, 0.06, 0.03], [(side * w) / 2, 2.38, 0]);
  return g;
}

const STORE_CURTAINS = "u26-room-curtains";

/** The visitor's own choice, open or shut, from an earlier visit */
function savedCurtains() {
  try {
    const saved = window.localStorage.getItem(STORE_CURTAINS);
    return saved === "open" || saved === "shut" ? saved === "open" : undefined;
  } catch {
    return undefined;
  }
}

/* The window wall: the curtained window behind the second desk, the air
   conditioner, and the high shelf over the main desk */
function buildWindowWall(k: Kit) {
  const { screens, walls } = k;
  const n = walls.n.node;
  const cx = WINDOW.x;

  box(n, C.trim, [1.3, 1.4, 0.05], [cx, 0.9, 0.025], { corner: 0.09 });
  const glass = picture(
    n,
    screens.skies.day.tex,
    WINDOW.w,
    WINDOW.h,
    [cx, WINDOW.y, 0.052],
    0,
    false,
    0.04
  );
  box(n, C.trim, [0.04, 1.24, 0.03], [cx, 0.98, 0.055]);
  box(n, C.trim, [1.14, 0.04, 0.03], [cx, 1.58, 0.055]);
  cyl(n, C.black, [0.014, 0.014, 1.62], [cx, 2.44, 0.13], {
    rot: [0, 0, TURN],
  }).position.y = 2.44;
  // Full-height fabric curtains, one soft pleated drape on each side. A
  // press on either of them, or on the window, slides them open or shut,
  // and the room remembers. Left alone they are almost shut, and in December
  // drawn back to watch the snow.
  const curtains = group(n, [0, 0, 0], true);
  const left = drape(curtains, 2.38, 3.25, 0.12, 0.03, 1);
  const right = drape(curtains, 3.31, 3.92, 0.12, 0.03, -1);
  // Open, each bunches up clear of the glass
  const glassL = cx - WINDOW.w / 2 - 0.01;
  const glassR = cx + WINDOW.w / 2 + 0.01;
  const tightL = (glassL - 2.38) / (3.25 - 2.38);
  const tightR = (3.92 - glassR) / (3.92 - 3.31);
  let open = savedCurtains() ?? k.festive;
  /** A live event may hold them open or shut for a while, whatever was chosen */
  let held: boolean | null = null;
  let drawn = open ? 1 : 0;
  const hang = () => {
    left.scale.x = 1 + (tightL - 1) * drawn;
    right.scale.x = 1 + (tightR - 1) * drawn;
    // Gathered fabric folds deeper
    left.scale.z = 1 + 1.3 * drawn;
    right.scale.z = 1 + 1.3 * drawn;
  };
  hang();
  k.idles.push((_time, dt) => {
    const want = (held ?? open) ? 1 : 0;
    if (drawn === want) {
      return;
    }
    // With motion turned off the room passes no time: they just move
    drawn = dt === 0 ? want : drawn + (want - drawn) * Math.min(1, dt * 3.4);
    if (Math.abs(drawn - want) < 0.003) {
      drawn = want;
    }
    hang();
  });
  k.add("curtains", curtains, {
    collect: false,
    hit: [1.62, 2.26, 0.26],
    hitAt: [cx, 1.31, 0.13],
    top: 2.5,
    zoom: 2.6,
    wall: "n",
    dur: 0.4,
    tap: () => {
      open = !open;
      try {
        window.localStorage.setItem(STORE_CURTAINS, open ? "open" : "shut");
      } catch {
        // Private windows may refuse; it still works for this visit
      }
    },
    cue: () => (open ? "curtainsOpen" : "curtainsShut"),
  });

  // The air conditioner. A press switches it on: its light comes on and the
  // louvre along the bottom swings open. Another switches it off again.
  const ac = group(n, [1.92, 2.14, 0.1], true);
  box(ac, C.white, [0.92, 0.28, 0.2], [0, 0, 0], {
    axis: "x",
    r: 0.035,
    corner: 0.08,
  });
  box(ac, C.grey, [0.8, 0.02, 0.03], [0, 0.03, 0.1]);
  box(ac, C.cream, [0.84, 0.05, 0.02], [0, 0.16, 0.1]);
  const louvre = group(ac, [0, 0.006, 0.118], true);
  box(louvre, C.trim, [0.84, 0.06, 0.01], [0, 0, 0.005], { r: 0.004 });
  const acLight = group(ac, [0, 0, 0], true);
  ball(acLight, INK.cyan, 0.007, [0.36, 0.1, 0.104], { glow: true });
  acLight.visible = false;
  let cooling = false;
  let swung = 0;
  k.idles.push((_time, dt) => {
    const want = cooling ? 1 : 0;
    if (swung === want) {
      return;
    }
    swung = dt === 0 ? want : swung + (want - swung) * Math.min(1, dt * 2.6);
    if (Math.abs(swung - want) < 0.003) {
      swung = want;
    }
    louvre.rotation.x = swung * 1.9;
  });
  k.add("aircon", ac, {
    collect: false,
    hit: [0.96, 0.32, 0.26],
    hitAt: [0, 0.14, 0.02],
    top: 0.4,
    zoom: 2.4,
    wall: "n",
    dur: 0.4,
    tap: () => {
      cooling = !cooling;
      acLight.visible = cooling;
    },
    cue: () => (cooling ? "airconOn" : "airconOff"),
  });

  return {
    glass,
    holdCurtains: (value: boolean | null) => {
      held = value;
    },
  };
}

/** A static group turned about y. Unlike `turned`, it welds with the room. */
function spun(parent: Object3D, at: V3, rotY: number) {
  const g = group(parent, at);
  g.rotation.y = rotY;
  return g;
}

/* The two Xpanse standing desks, Maple Pro: a warm brown top on a black
   electric frame. Two T legs, a beam between them at the back, and the
   height keypad under the front edge on the right. */
function standingDesk(
  k: Kit,
  size: [number, number, number],
  at: V3,
  legs: [number, number]
) {
  const { root } = k;
  box(root, C.wood, size, at, { corner: 0.08, r: 0.012 });
  const under = at[1];
  const back = at[2] - size[2] / 2;
  const front = at[2] + size[2] / 2;
  for (const x of legs) {
    box(root, C.black, [0.1, under, 0.08], [x, 0, at[2] - 0.03]);
    box(root, C.black, [0.1, 0.03, size[2] - 0.1], [x, 0, at[2]]);
    box(root, C.black, [0.1, 0.03, size[2] - 0.12], [x, under - 0.03, at[2]]);
  }
  box(
    root,
    C.black,
    [legs[1] - legs[0], 0.045, 0.045],
    [(legs[0] + legs[1]) / 2, under - 0.1, back + 0.06]
  );
  box(
    root,
    C.black,
    [0.1, 0.024, 0.045],
    [legs[1] - 0.18, under - 0.024, front - 0.05],
    {
      r: 0.008,
    }
  );
  ball(root, INK.cyan, 0.004, [legs[1] - 0.16, under - 0.012, front - 0.026], {
    glow: true,
  });
}

/** Keyboard rows in key units; a negative number is a gap */
type KeyRows = number[][];
const ROWS_75: KeyRows = [
  [1, -0.25, 1, 1, 1, 1, -0.25, 1, 1, 1, 1, -0.25, 1, 1, 1, 1, -1.25, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 1],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25, 1],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75, 1, 1],
  [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1, 1],
];
const ROWS_60: KeyRows = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
];

/** A keyboard, front edge toward +z, standing on `at`: a case with its
    keys in real rows. `glow` lights the plate so it shows between keys. */
function keyboard(
  k: Kit,
  parent: Object3D,
  at: V3,
  rotY: number,
  o: {
    w: number;
    d: number;
    h: number;
    body: Color;
    cap: Color;
    rows: KeyRows;
    glow?: boolean;
  }
) {
  const g = spun(parent, at, rotY);
  box(g, o.body, [o.w, o.h, o.d], [0, 0, 0], { r: 0.006, corner: 0.012 });
  const rim = 0.01;
  const units = o.rows[0].reduce((a, n) => a + Math.abs(n), 0);
  const u = (o.w - rim * 2) / units;
  const deep = (o.d - rim * 2) / o.rows.length;
  if (o.glow) {
    k.foil(
      g,
      softBox([o.w - rim * 1.6, 0.003, o.d - rim * 1.6], { r: 0.001 }),
      [0, o.h + 0.0015, 0],
      0,
      0.55
    );
  }
  o.rows.forEach((row, r) => {
    let x = -o.w / 2 + rim;
    const z = -o.d / 2 + rim + deep * (r + 0.5);
    for (const n of row) {
      const span = Math.abs(n) * u;
      if (n > 0) {
        shape(g, new BoxGeometry(span - 0.0022, 0.009, deep - 0.0022), o.cap, [
          x + span / 2,
          o.h + 0.0075,
          z,
        ]);
      }
      x += span;
    }
  });
  return g;
}

/** A mouse, nose toward -z, standing on `at`: a flat sole, a rounded palm
    that is highest toward the back, two keys that slope down to the nose
    with the split showing between them, and the wheel standing up in the
    split. `wide` and `tall` are the whole mouse. */
function mouse(
  parent: Object3D,
  at: V3,
  rotY: number,
  o: { wide: number; tall: number; body: Color; keys: Color; wheel: Color }
) {
  const g = spun(parent, at, rotY);
  const { wide, tall } = o;
  const palm = 0.036;
  box(g, o.body, [wide, 0.012, 0.126], [0, 0, 0.002], {
    r: 0.005,
    corner: wide * 0.42,
  });
  ball(g, o.body, palm, [0, 0.012, 0.026], {
    squash: [(wide / 2 - 0.001) / palm, (tall - 0.012) / palm, 1.14],
  });
  const low = tall * 0.2;
  for (const side of [-1, 1]) {
    box(
      g,
      o.keys,
      [wide / 2 - 0.0035, 0.02, 0.066],
      [side * (wide / 4 + 0.0002), low, -0.031],
      { r: 0.008, corner: 0.012, rot: [-0.17, 0, 0] }
    );
  }
  cyl(g, o.wheel, [0.0095, 0.0095, 0.007], [0, 0, 0], {
    rot: [0, 0, TURN],
  }).position.set(0, low + 0.019, -0.036);
  return g;
}

/** Logitech G502 LIGHTSPEED, nose toward -z: black and angular, a wide
    thumb shelf with its side button, a metal wheel and the lit G on the
    palm */
function g502(parent: Object3D, at: V3, rotY: number) {
  const keys = oklch(0.43, 0.012, 280);
  const g = mouse(parent, at, rotY, {
    wide: 0.068,
    tall: 0.042,
    body: C.black,
    keys,
    wheel: C.grey,
  });
  box(g, C.black, [0.024, 0.012, 0.07], [-0.04, 0, 0.012], {
    r: 0.005,
    corner: 0.01,
    rot: [0, 0.14, 0],
  });
  box(g, keys, [0.004, 0.008, 0.032], [-0.034, 0.019, 0]);
  ball(g, INK.cyan, 0.007, [0, 0.0405, 0.034], {
    glow: true,
    squash: [1, 0.3, 1],
  });
  return g;
}

/** Logitech MX Master 3 in Graphite, nose toward -z: a tall sculpted body,
    a thumb rest on the left with its side wheel, and the steel wheel */
function mxMaster(parent: Object3D, at: V3, rotY: number) {
  const steel = oklch(0.82, 0.006, 250);
  const g = mouse(parent, at, rotY, {
    wide: 0.074,
    tall: 0.05,
    body: oklch(0.4, 0.008, 260),
    keys: oklch(0.52, 0.008, 260),
    wheel: steel,
  });
  ball(g, oklch(0.33, 0.008, 260), 0.03, [-0.041, 0.011, 0.022], {
    squash: [0.85, 0.42, 1.55],
  });
  cyl(g, steel, [0.007, 0.007, 0.016], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(-0.038, 0.03, 0.004);
  return g;
}

/** Focusrite Scarlett 2i2, front toward +z: the red sleeve, the black front
    with two inputs, two gain knobs in green halos and the big monitor knob */
function scarlett(parent: Object3D, at: V3, rotY: number) {
  const g = spun(parent, at, rotY);
  const red = oklch(0.52, 0.2, 25);
  box(g, red, [0.18, 0.0475, 0.11], [0, 0, 0], { r: 0.008, corner: 0.012 });
  box(g, C.black, [0.172, 0.04, 0.006], [0, 0.004, 0.055], { r: 0.003 });
  const face = 0.06;
  for (const x of [-0.072, -0.044]) {
    cyl(g, C.coal, [0.01, 0.01, 0.004], [x, 0.024, face], {
      rot: [TURN, 0, 0],
    });
  }
  for (const x of [-0.012, 0.016]) {
    cyl(g, INK.green, [0.011, 0.011, 0.003], [x, 0.024, face], {
      rot: [TURN, 0, 0],
      glow: true,
    });
    cyl(g, C.black, [0.008, 0.008, 0.008], [x, 0.024, face + 0.001], {
      rot: [TURN, 0, 0],
    });
  }
  cyl(g, C.black, [0.014, 0.014, 0.012], [0.052, 0.024, face + 0.002], {
    rot: [TURN, 0, 0],
  });
  cyl(g, C.coal, [0.006, 0.006, 0.006], [0.078, 0.024, face], {
    rot: [TURN, 0, 0],
  });
  return g;
}

/** Sony WH-1000XM5 in black, lying flat: two smooth oval cups and the thin
    band between them */
function xm5(parent: Object3D, at: V3, rotY: number) {
  const g = spun(parent, at, rotY);
  for (const side of [-1, 1]) {
    ball(g, C.black, 0.045, [side * 0.075, 0.018, 0], {
      squash: [0.75, 0.42, 1.05],
    });
    ball(g, C.coal, 0.03, [side * 0.075, 0.034, 0], {
      squash: [0.75, 0.15, 1.05],
    });
  }
  const band = new CatmullRomCurve3(
    Array.from({ length: 9 }, (_, i) => {
      const a = Math.PI * (i / 8);
      return new Vector3(
        -Math.cos(a) * 0.075,
        0.012,
        -0.04 - Math.sin(a) * 0.1
      );
    })
  );
  shape(g, new TubeGeometry(band, 24, 0.008, 6, false), C.black, [0, 0, 0]);
  return g;
}

/** The front edge of the main desk, where the cabinets on the left wall start */
const DESK_FRONT = 0.47 + 0.4;
/** The left end of the main desk, clear of the floor light in the corner */
const DESK_LEFT = 0.22;

/* Light that falls on things: a soft round wash laid flat on a surface. One
   shared falloff texture, and each wash its own material, so its colour and
   strength can move without any real-time light or shadow. */
let washTex: CanvasTexture | undefined;
function washTexture() {
  if (washTex) {
    return washTex;
  }
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (g) {
    const r = g.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.35, "rgba(255,255,255,0.55)");
    r.addColorStop(0.7, "rgba(255,255,255,0.14)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, size, size);
  }
  washTex = new CanvasTexture(c);
  washTex.colorSpace = SRGBColorSpace;
  return washTex;
}

/** A wash of light, w by h, facing +z until it is turned */
function wash(parent: Object3D, w: number, h: number, at: V3, rot?: V3) {
  const mat = new MeshBasicMaterial({
    map: washTexture(),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    opacity: 0,
  });
  const mesh = plain(parent, new PlaneGeometry(w, h), mat, at, rot);
  mesh.renderOrder = 2;
  return mat;
}

/** Slow and never still for long: two sines that drift against each other */
const breathe = (time: number, rate: number, phase = 0) =>
  0.5 +
  0.3 * Math.sin(time * rate + phase) +
  0.2 * Math.sin(time * rate * 0.37 + phase * 2.1);

/* The screens throw a soft cool light onto what is in front of them: the
   desk under the PRISM+ and the Acer, and the floor under the TV. It dips and
   lifts a little, slowly, the way a screen does as what is on it changes. */
function buildScreenGlow(k: Kit) {
  const { root, idles } = k;
  const cool = oklch(0.86, 0.07, 235);
  const spots = [
    {
      mat: wash(root, 1.15, 0.5, [1.38, 0.7726, 0.56], [-TURN, 0, 0]),
      power: 0.24,
    },
    {
      mat: wash(root, 0.66, 0.4, [3.07, 0.7726, 0.5], [-TURN, 0, 0]),
      power: 0.2,
    },
    // The screens stood on end: the one at the right of the main desk, and
    // the Acer beside the Dell
    {
      mat: wash(root, 0.42, 0.36, [2.2, 0.7726, 0.6], [-TURN, 0, 0]),
      power: 0.16,
    },
    {
      mat: wash(root, 0.38, 0.34, [3.55, 0.7726, 0.52], [-TURN, 0, 0]),
      power: 0.16,
    },
    {
      mat: wash(
        root,
        1.3,
        1.0,
        [TV_X - 0.14, 0.004, ROOM.d - 0.85],
        [-TURN, 0, 0]
      ),
      power: 0.16,
    },
  ];
  for (const spot of spots) {
    spot.mat.color.copy(cool);
  }
  idles.push((time) => {
    spots.forEach((spot, i) => {
      const flicker = 0.82 + 0.18 * breathe(time, 1.6 + i * 0.4, i * 1.7);
      spot.mat.opacity = spot.power * flicker;
    });
  });
}

/* The rainbow light stick: a tall bar on its own little foot, standing on the
   floor in the corner left of the main desk. Its colour turns slowly, and the
   light it gives off washes over the floor, both walls of the corner and the
   end of the desk in the same colour. */
function buildFloorLight(k: Kit) {
  const { root, walls, foil, idles, add } = k;
  const at: V3 = [0.11, 0, 0.2];
  const tall = 1.46;
  const stick = group(root, at, true);
  cyl(stick, C.black, [0.09, 0.1, 0.022], [0, 0, 0]);
  cyl(stick, C.black, [0.016, 0.016, 0.05], [0, 0.022, 0]);
  // Made lying along x and stood up, so the rainbow runs up its length
  const bar = foil(
    stick,
    softBox([tall, 0.045, 0.045], { r: 0.02 }),
    [0, 0.07 + tall / 2, 0],
    0,
    0.6,
    [0, 0, TURN]
  );
  box(stick, C.black, [0.05, 0.02, 0.05], [0, 0.07 + tall, 0], {
    r: 0.008,
  });
  // Switched off, the bar goes dark and its light leaves the walls
  const unlit = group(stick, [0, 0, 0], true);
  box(unlit, C.coal, [0.045, tall, 0.045], [0, 0.07, 0], { r: 0.02 });
  unlit.visible = false;
  let lampOn = true;
  let lit = 1;
  add("lamp", stick, {
    collect: false,
    hit: [0.14, 1.56, 0.14],
    hitAt: [0, 0.8, 0],
    top: 1.7,
    zoom: 2.6,
    dur: 0.3,
    tap: () => {
      lampOn = !lampOn;
      bar.visible = lampOn;
      unlit.visible = !lampOn;
    },
    cue: () => (lampOn ? "lampOn" : "lampOff"),
  });

  const washes = [
    // On the floor round its foot
    {
      mat: wash(root, 1.3, 1.3, [0.36, 0.004, 0.42], [-TURN, 0, 0]),
      power: 0.62,
      hue: 0.12,
    },
    // Up the left wall and the window wall, either side of the corner
    {
      mat: wash(walls.w.node, 1.2, 1.9, [0.004, 0.86, 0.36], [0, TURN, 0]),
      power: 0.5,
      hue: 0.3,
    },
    {
      mat: wash(walls.n.node, 1.2, 1.9, [0.4, 0.86, 0.004]),
      power: 0.5,
      hue: 0.45,
    },
    // Over the left end of the desk
    {
      mat: wash(
        root,
        0.7,
        0.7,
        [DESK_LEFT + 0.16, 0.7725, 0.32],
        [-TURN, 0, 0]
      ),
      power: 0.38,
      hue: 0.25,
    },
  ];
  idles.push((time, dt) => {
    const want = lampOn ? 1 : 0;
    lit = dt === 0 ? want : lit + (want - lit) * Math.min(1, dt * 9);
    const glow = (0.78 + 0.22 * breathe(time, 0.9)) * lit;
    for (const w of washes) {
      // The same travel as the foil on the bar, a step behind each other
      w.mat.color.copy(foilAt(time * FOIL_SPEED + w.hue));
      w.mat.opacity = w.power * glow;
    }
  });
}

/* The main desk (window wall, left) */
function buildMainDesk(k: Kit) {
  const { root, screens, add, foil } = k;

  // It runs left to a hand's width from the wall: the floor light stands in
  // that corner
  standingDesk(
    k,
    [2.22, 0.05, 0.8],
    [DESK_LEFT + 1.11, 0.72, DESK_FRONT - 0.4],
    [DESK_LEFT + 0.1, 2.28]
  );
  // The glow behind the monitors
  foil(root, softBox([1.36, 0.06, 0.05]), [1.42, 0.8, 0.11], 0.1, 0.5);
  // The Yunzii AL75: a silver aluminium case, Aifei Stealth caps in one dark
  // charcoal, and the thin light bar beside the arrows
  const yunzii = keyboard(k, root, [1.32, 0.77, 0.68], 0, {
    w: 0.315,
    d: 0.138,
    h: 0.026,
    body: oklch(0.84, 0.006, 250),
    cap: oklch(0.33, 0.008, 270),
    rows: ROWS_75,
  });
  // Its light bar breathes, and the glow under the board breathes with it
  const backlight = new MeshBasicMaterial({ color: INK.cyan.clone() });
  plain(
    yunzii,
    new BoxGeometry(0.03, 0.004, 0.004),
    backlight,
    [0.06, 0.032, 0.066]
  );
  const under = wash(root, 0.46, 0.26, [1.32, 0.7724, 0.68], [-TURN, 0, 0]);
  under.color.copy(INK.cyan);
  k.idles.push((time) => {
    const b = breathe(time, 1.3, 0.4);
    backlight.color.copy(INK.cyan).multiplyScalar(0.55 + 0.45 * b);
    under.opacity = 0.12 + 0.16 * b;
  });
  // The desk mat, the G502 and a cup
  box(root, C.coal, [0.3, 0.006, 0.27], [1.86, 0.77, 0.68]);
  g502(root, [1.86, 0.776, 0.68], -0.1);
  cyl(root, C.cream, [0.04, 0.032, 0.11], [2.1, 0.77, 0.56]);
  // The Scarlett 2i2 for the SM7B, and the XM5s put down beside it
  scarlett(root, [0.5, 0.77, 0.66], 0.35);
  xm5(root, [0.33, 0.77, 0.7], 0.5);

  // Three screens, as they stood before the PRISM+ went to the wall: two
  // side by side, angled in a little, and a third stood on its end at the
  // right of the desk and turned in. Each hangs on its own ULTI Core arm
  // and wears a Xiaomi light bar. The left one is the Dell S2725DSM, the
  // primary; the gear page does not name the other two.
  const monA = armedMonitor(
    k,
    [1.04, 0.77, 0.3],
    0.64,
    0.36,
    screens.left,
    0.14
  );
  const monB = armedMonitor(
    k,
    [1.72, 0.77, 0.3],
    0.64,
    0.36,
    screens.right,
    -0.14
  );
  k.refs.monitor = monA.head;
  const monitors = group(root, [1.38, 0.77, 0.3], true);
  add("monitors", monitors, {
    hit: [1.45, 0.6, 0.3],
    hitAt: [0, 0.4, 0.03],
    top: 0.76,
    zoom: 2.5,
    dur: 1.5,
    cue: "monitors",
    react: (p) => {
      screens.drawMonitors(easeOut(p));
      const s = 1 + 0.07 * arc(part(p, 0, 0.35));
      monA.head.scale.setScalar(s);
      monB.head.scale.setScalar(s);
    },
  });
  // The screens lift with their own group
  monitors.attach(monA.g);
  monitors.attach(monB.g);
  armedMonitor(k, [2.29, 0.77, 0.36], 0.36, 0.62, screens.code.tex, -0.5, 0.16);

  // The 13-inch iPad Air, stood on end with the hills on, held up over the
  // right corner of the desk by a boom arm. The arm clamps over the right
  // edge of the desk, stands up a short post, and reaches the back of the
  // iPad in two jointed sections with an elbow between them. Nothing but
  // the clamp touches the desk.
  const pad = spun(root, [2.2, 0.885, 0.75], -0.5);
  const slate = group(pad, [0, 0, 0]);
  slate.rotation.x = -0.2;
  const PAD = { w: 0.215, h: 0.281, t: 0.008 };
  box(slate, oklch(0.5, 0.006, 260), [PAD.w, PAD.h, PAD.t], [0, 0, 0], {
    r: 0.003,
    corner: 0.02,
  });
  picture(
    slate,
    screens.hills.tex,
    PAD.w - 0.017,
    PAD.h - 0.017,
    [0, PAD.h / 2, PAD.t / 2 + 0.001],
    0,
    false,
    0.013
  );
  // The holder on its back: a spine with a claw over the top and bottom
  // edges, and the round head the arm turns on
  box(slate, C.black, [0.04, PAD.h + 0.014, 0.008], [0, -0.007, -0.008], {
    r: 0.003,
  });
  for (const y of [-0.009, PAD.h - 0.003]) {
    box(slate, C.black, [0.07, 0.012, 0.022], [0, y, -0.002], { r: 0.004 });
  }
  cyl(slate, C.coal, [0.024, 0.024, 0.018], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(0, PAD.h / 2, -0.02);
  slate.updateWorldMatrix(true, false);
  const head = slate
    .localToWorld(new Vector3(0, PAD.h / 2, -0.04))
    .toArray() as V3;
  const clampX = 2.405;
  const clampZ = 0.6;
  // The clamp: a plate on the desk, a jaw under it and the spine that joins
  // them past the edge
  box(root, C.black, [0.08, 0.022, 0.085], [clampX + 0.005, 0.77, clampZ], {
    r: 0.008,
  });
  box(root, C.black, [0.07, 0.05, 0.075], [clampX, 0.66, clampZ], { r: 0.01 });
  box(root, C.black, [0.022, 0.15, 0.075], [2.449, 0.648, clampZ], {
    r: 0.006,
  });
  cyl(root, C.black, [0.017, 0.019, 0.105], [clampX, 0.79, clampZ]);
  const shoulder: V3 = [clampX, 0.905, clampZ];
  const elbow: V3 = [clampX + 0.012, 1.15, clampZ - 0.07];
  rod(root, C.black, shoulder, elbow, 0.014);
  rod(root, C.black, elbow, head, 0.012);
  // Each joint is a fat knuckle with its pin through it
  for (const [at, r] of [
    [shoulder, 0.026],
    [elbow, 0.026],
    [head, 0.021],
  ] as [V3, number][]) {
    ball(root, C.coal, r, at);
    cyl(root, C.grey, [r * 0.42, r * 0.42, r * 2.3], [0, 0, 0], {
      rot: [0, 0, TURN],
    }).position.set(...at);
  }

  // The iPhone 14 Pro Max on its stand: the Dynamic Island on the screen
  // and the square bump with three cameras on the back
  const phone = group(root, [1.63, 0.77, 0.52], true);
  box(phone, C.coal, [0.09, 0.02, 0.09], [0, 0, 0]);
  const handset = group(phone, [0, 0.02, 0], true);
  handset.rotation.set(0, -0.2, 0);
  const slab = group(handset, [0, 0, 0], true);
  slab.rotation.x = -0.22;
  box(slab, C.black, [0.08, 0.165, 0.009], [0, 0, 0], { corner: 0.012 });
  picture(
    slab,
    screens.phone.tex,
    0.072,
    0.156,
    [0, 0.0825, 0.0048],
    0,
    false,
    0.01
  );
  box(slab, C.black, [0.02, 0.006, 0.002], [0, 0.149, 0.0055], { r: 0.0009 });
  box(slab, C.coal, [0.036, 0.036, 0.004], [-0.016, 0.12, -0.0062], {
    r: 0.002,
    corner: 0.008,
  });
  for (const [x, y] of [
    [-0.025, 0.146],
    [-0.025, 0.128],
    [-0.008, 0.137],
  ]) {
    cyl(slab, C.black, [0.0068, 0.0068, 0.004], [x, y, -0.008], {
      rot: [TURN, 0, 0],
    });
  }
  add("phone", phone, {
    hit: [0.24, 0.34, 0.24],
    hitAt: [0, 0.14, 0],
    top: 0.34,
    zoom: 1.7,
    cue: "phone",
    react: (p) => {
      handset.position.y = 0.02 + arc(p) * 0.22;
      handset.rotation.y = -0.2 + easeInOut(p) * Math.PI * 2;
    },
  });
}

/* The PC under the main desk */
function buildPC(k: Kit) {
  const { root, add, foil, idles } = k;

  const pc = group(root, [2.04, 0.03, 0.5], true);
  box(pc, C.black, [0.24, 0.5, 0.5], [0, 0, 0], { r: 0.03, corner: 0.05 });
  box(pc, C.coal, [0.18, 0.42, 0.03], [0, 0.04, 0.245]);
  const fans: Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    fans.push(
      foil(
        pc,
        new CylinderGeometry(0.058, 0.058, 0.012, 20),
        [0, 0.11 + i * 0.14, 0.262],
        i * 0.3,
        i * 0.3 + 0.25,
        [TURN, 0, 0]
      )
    );
  }
  // Two light strips down the front edges, in a slow rainbow wave, and the
  // colour they throw on the floor in front
  const strips = [-1, 1].map((side) => {
    const mat = new MeshBasicMaterial();
    plain(pc, new BoxGeometry(0.008, 0.44, 0.006), mat, [
      side * 0.104,
      0.26,
      0.252,
    ]);
    return mat;
  });
  const floorGlow = wash(root, 0.62, 0.42, [2.04, 0.004, 0.86], [-TURN, 0, 0]);
  idles.push((time) => {
    const b = breathe(time, 0.8, 1.1);
    strips.forEach((mat, i) => {
      mat.color
        .copy(foilAt(time * FOIL_SPEED * 1.5 + i * 0.18))
        .multiplyScalar(0.7 + 0.3 * b);
    });
    floorGlow.color.copy(foilAt(time * FOIL_SPEED * 1.5 + 0.09));
    floorGlow.opacity = 0.16 + 0.14 * b;
  });
  let pcSpin = 1.4;
  idles.push((_time, dt) => {
    pcSpin += (1.4 - pcSpin) * Math.min(1, dt * 0.8);
    for (const blade of fans) {
      blade.rotation.y += dt * pcSpin;
    }
  });
  add("pc", pc, {
    collect: false,
    hit: [0.3, 0.54, 0.56],
    hitAt: [0, 0.26, 0.02],
    top: 0.62,
    zoom: 2.4,
    dur: 0.9,
    cue: "pc",
    react: (p, t) => {
      pcSpin = 26;
      pc.rotation.x = Math.sin(t * 46) * 0.03 * (1 - p);
    },
  });
}

/** A flat bar from a to b, lying flat side up, for low arms */
function bar(parent: Object3D, color: Color, a: V3, b: V3, w: number) {
  const from = new Vector3(...a);
  const to = new Vector3(...b);
  const run = to.clone().sub(from);
  const mesh = shape(
    parent,
    softBox([w, run.length(), 0.016], { r: 0.006 }),
    color,
    [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
  );
  // Lay the bar along the run, with its flat face looking up
  const dir = run.clone().normalize();
  const side = new Vector3(0, 1, 0).cross(dir).normalize();
  const up = dir.clone().cross(side).normalize();
  mesh.quaternion.setFromRotationMatrix(
    new Matrix4().makeBasis(side, dir, up.negate())
  );
  return mesh;
}

/** A round rod from a to b, for arms that reach up and over */
function rod(parent: Object3D, color: Color, a: V3, b: V3, r: number) {
  const from = new Vector3(...a);
  const run = new Vector3(...b).sub(from);
  const mesh = cyl(parent, color, [r, r, run.length()], [0, 0, 0], {
    r: r * 0.4,
  });
  mesh.position.copy(from).addScaledVector(run, 0.5);
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), run.normalize());
  return mesh;
}

/* The Shure SM7B on a low-profile arm, the flat kind that stays low: it is
   clamped to the left edge of the main desk, rises a hand's width, then
   runs out in two flat sections just over the desk and under the monitors,
   and holds the mic up in front of the chair. The SM7B as it really looks:
   a black tube in a yoke, with two big side knobs, a fat rounded foam
   windscreen on the front, and the switch plate on the back. It carries the
   find that used to sit on the stream light: going live. */
function buildMic(k: Kit) {
  const { root, add } = k;
  const clamp: V3 = [DESK_LEFT + 0.04, 0.77, 0.48];
  const post: V3 = [clamp[0], 0.86, clamp[2]];
  const elbow: V3 = [0.5, 0.87, 0.5];
  const tip: V3 = [0.86, 0.88, 0.6];

  // The clamp over the left edge, and the short post
  box(root, C.black, [0.07, 0.06, 0.08], [clamp[0], 0.72 - 0.07, clamp[2]], {
    r: 0.012,
  });
  box(root, C.black, [0.08, 0.02, 0.09], [clamp[0], clamp[1], clamp[2]], {
    r: 0.008,
  });
  cyl(
    root,
    C.black,
    [0.016, 0.018, post[1] - clamp[1]],
    [clamp[0], clamp[1], clamp[2]]
  );
  ball(root, C.coal, 0.024, post);
  // The two flat sections, with a round joint between them
  bar(root, C.black, post, elbow, 0.036);
  bar(root, C.black, elbow, tip, 0.032);
  ball(root, C.coal, 0.022, elbow);
  ball(root, C.coal, 0.02, tip);

  // The mic stands up off the end of the arm, pointed at the chair. Its yoke
  // sits under it here, so the whole mic is turned over inside its group.
  const mic = group(root, tip, true);
  mic.rotation.set(-0.18, 0.62, 0);
  const held = group(mic, [0, 0.06, 0], true);
  held.rotation.z = Math.PI;
  // The yoke: a short stem, a bar over the top, plates down both sides,
  // and the two big knobs where it holds the body
  box(held, C.black, [0.02, 0.04, 0.02], [0, 0.01, 0]);
  box(held, C.black, [0.13, 0.016, 0.03], [0, 0, 0], { r: 0.006 });
  const body = group(held, [0, -0.08, 0], true);
  for (const side of [-1, 1]) {
    box(held, C.black, [0.012, 0.09, 0.034], [side * 0.058, -0.088, 0], {
      r: 0.005,
    });
    cyl(held, C.coal, [0.024, 0.024, 0.02], [0, 0, 0], {
      rot: [0, 0, side * (Math.PI / 2)],
    }).position.set(side * 0.07, -0.08, 0);
  }
  // The body: a black tube along +z, ribbed at the back, with the switch
  // plate on its tail
  const tube = cyl(body, C.black, [0.042, 0.042, 0.15], [0, 0, 0], {
    rot: [Math.PI / 2, 0, 0],
    r: 0.01,
  });
  tube.position.set(0, 0, -0.01);
  for (const z of [-0.06, -0.035]) {
    cyl(body, C.coal, [0.044, 0.044, 0.01], [0, 0, 0], {
      rot: [Math.PI / 2, 0, 0],
    }).position.set(0, 0, z);
  }
  box(body, C.grey, [0.05, 0.03, 0.008], [0, -0.015, -0.088], { r: 0.004 });
  // The foam windscreen: a fat soft dome a little wider than the body
  cyl(body, C.coal, [0.05, 0.05, 0.05], [0, 0, 0], {
    rot: [Math.PI / 2, 0, 0],
    r: 0.02,
  }).position.set(0, 0, 0.085);
  ball(body, C.coal, 0.05, [0, 0, 0.11], { squash: [1, 1, 0.8] });

  add("light", mic, {
    hit: [0.24, 0.26, 0.32],
    hitAt: [0, 0.14, 0.03],
    top: 0.3,
    zoom: 2.2,
    dur: 1.1,
    cue: "mic",
    react: (p, t) => {
      body.rotation.x = Math.sin(t * 16) * 0.12 * (1 - p);
      body.scale.setScalar(1 + 0.12 * arc(part(p, 0, 0.4)));
    },
  });
}

/* The stretch of the high shelf that runs along the left wall. From the
   corner: a little arcade machine of our own that lights up and can be
   played with a press, a row of books with the last one leaning, a lava lamp
   that takes its colour from the light strips and switches off and on, and
   a trailing plant that hangs over the edge and off the end of the shelf. */
function buildShelfCorner(k: Kit) {
  const { walls, add, foil, idles } = k;
  const w = walls.w.node;
  const top = 2.24;

  // The arcade machine, facing into the room
  const arcade = group(turned(w, [0.145, top, 0.45], TURN), [0, 0, 0], true);
  const navy = oklch(0.4, 0.09, 272);
  box(arcade, navy, [0.12, 0.11, 0.1], [0, 0, 0], { r: 0.008 });
  box(arcade, C.black, [0.124, 0.022, 0.058], [0, 0.098, 0.034], {
    r: 0.006,
    rot: [0.2, 0, 0],
  });
  box(arcade, navy, [0.12, 0.118, 0.075], [0, 0.11, -0.0125], { r: 0.008 });
  box(arcade, C.black, [0.104, 0.084, 0.004], [0, 0.128, 0.0242], {
    r: 0.0015,
  });
  foil(arcade, new PlaneGeometry(0.092, 0.072), [0, 0.17, 0.0288], 0.3, 0.62);
  // A pixel heart on the screen
  const px = 0.008;
  [" x x ", "xxxxx", " xxx ", "  x  "].forEach((row, r) => {
    [...row].forEach((dot, c) => {
      if (dot === "x") {
        box(
          arcade,
          C.white,
          [px, px, 0.001],
          [(c - 2) * px, 0.178 - r * px, 0.0292],
          { glow: true }
        );
      }
    });
  });
  box(arcade, C.black, [0.124, 0.032, 0.092], [0, 0.226, -0.004], {
    r: 0.006,
  });
  box(arcade, INK.amber, [0.1, 0.016, 0.001], [0, 0.234, 0.0422], {
    glow: true,
  });
  for (const side of [-1, 1]) {
    box(arcade, INK.pink, [0.002, 0.2, 0.05], [side * 0.061, 0.02, -0.005], {
      glow: true,
    });
  }
  const stick = group(arcade, [-0.03, 0.118, 0.036], true);
  cyl(stick, C.grey, [0.003, 0.003, 0.022], [0, 0, 0]);
  ball(stick, C.red, 0.0085, [0, 0.026, 0]);
  cyl(arcade, INK.lime, [0.007, 0.007, 0.006], [0.012, 0.116, 0.04]);
  cyl(arcade, INK.cyan, [0.007, 0.007, 0.006], [0.036, 0.119, 0.034]);
  add("arcade", arcade, {
    collect: false,
    hit: [0.16, 0.28, 0.16],
    hitAt: [0, 0.13, 0],
    top: 0.32,
    zoom: 1.8,
    wall: "w",
    dur: 0.9,
    cue: "arcade",
    react: (p, t) => {
      arcade.position.y += arc(part(p, 0, 0.4)) * 0.05;
      stick.rotation.z = Math.sin(t * 22) * 0.5 * (1 - p);
      stick.rotation.x = Math.cos(t * 17) * 0.4 * (1 - p);
    },
  });

  // The books: spines to the room, a paper label on each, the last one
  // leaning on the rest
  const books: [Color, number, number, number][] = [
    // cover, thick, tall, deep
    [INK.indigo, 0.03, 0.2, 0.15],
    [C.cream, 0.022, 0.17, 0.13],
    [INK.pink, 0.034, 0.21, 0.15],
    [C.teal, 0.024, 0.18, 0.14],
    [INK.amber, 0.028, 0.19, 0.15],
    [C.black, 0.02, 0.16, 0.13],
  ];
  const front = 0.21;
  let z = 0.6;
  for (const [cover, thick, tall, deep] of books) {
    box(w, cover, [deep, tall, thick], [front - deep / 2, top, z + thick / 2], {
      r: 0.003,
    });
    box(
      w,
      cover === C.cream ? C.woodDark : C.cream,
      [0.002, 0.034, thick * 0.66],
      [front + 0.0006, top + tall * 0.6, z + thick / 2]
    );
    z += thick + 0.002;
  }
  box(
    w,
    INK.green,
    [0.14, 0.19, 0.026],
    [front - 0.07, top + 0.002, z + 0.04],
    {
      r: 0.003,
      rot: [-0.28, 0, 0],
    }
  );

  // The lava lamp: a black foot and cap, and the glass between them in one
  // colour of the gradient, which washes up the wall behind. A press
  // switches it off and on.
  const lava = group(w, [0.15, top, 0.99], true);
  cyl(lava, C.black, [0.028, 0.044, 0.07], [0, 0, 0], { r: 0.006 });
  cyl(lava, C.black, [0.012, 0.02, 0.036], [0, 0.216, 0], { r: 0.004 });
  const glass = foil(
    lava,
    new CylinderGeometry(0.019, 0.034, 0.15, 18),
    [0, 0.145, 0],
    0,
    0.1
  );
  const cold = group(lava, [0, 0, 0], true);
  cyl(cold, C.coal, [0.019, 0.034, 0.15], [0, 0.07, 0]);
  cold.visible = false;
  const halo = wash(w, 0.7, 0.7, [0.004, top + 0.17, 0.99], [0, TURN, 0]);
  let lavaOn = true;
  let lit = 1;
  idles.push((time, dt) => {
    const want = lavaOn ? 1 : 0;
    lit = dt === 0 ? want : lit + (want - lit) * Math.min(1, dt * 6);
    halo.color.copy(foilAt(time * FOIL_SPEED + 0.05));
    halo.opacity = 0.4 * lit * (0.82 + 0.18 * breathe(time, 0.7, 0.9));
  });
  add("lava", lava, {
    collect: false,
    hit: [0.13, 0.28, 0.13],
    hitAt: [0, 0.13, 0],
    top: 0.32,
    zoom: 1.8,
    wall: "w",
    dur: 0.3,
    tap: () => {
      lavaOn = !lavaOn;
      glass.visible = lavaOn;
      cold.visible = !lavaOn;
    },
    cue: () => (lavaOn ? "lavaOn" : "lavaOff"),
  });

  // The trailing plant: a cream pot, a mound of leaves, one vine over the
  // front edge of the shelf and one off its end
  const pot: V3 = [0.15, top, 1.17];
  cyl(w, C.cream, [0.058, 0.044, 0.08], pot, { r: 0.008 });
  cyl(w, C.woodDark, [0.05, 0.05, 0.008], [pot[0], top + 0.074, pot[2]]);
  const greens = [C.leaf, oklch(0.6, 0.14, 152), oklch(0.78, 0.15, 132)];
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4;
    const out = 0.012 + 0.045 * (i / 10);
    const leaf = ball(
      w,
      greens[i % 3],
      0.027,
      [
        pot[0] + Math.cos(a) * out,
        top + 0.125 - (i / 10) * 0.035,
        pot[2] + Math.sin(a) * out,
      ],
      { squash: [1, 0.5, 0.8] }
    );
    leaf.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5);
  }
  const vines: V3[][] = [
    [
      [0.19, top + 0.1, 1.19],
      [0.265, top + 0.07, 1.205],
      [0.305, top - 0.03, 1.215],
      [0.3, top - 0.15, 1.2],
      [0.308, top - 0.27, 1.22],
      [0.3, top - 0.4, 1.205],
    ],
    [
      [0.16, top + 0.1, 1.21],
      [0.17, top + 0.07, 1.275],
      [0.165, top - 0.03, 1.312],
      [0.175, top - 0.14, 1.305],
      [0.165, top - 0.25, 1.318],
    ],
  ];
  vines.forEach((points, v) => {
    const path = new CatmullRomCurve3(points.map((q) => new Vector3(...q)));
    shape(w, new TubeGeometry(path, 28, 0.0045, 6, false), STEM, [0, 0, 0]);
    const n = points.length * 2 - 1;
    for (let i = 1; i < n; i++) {
      const at = path.getPoint(i / (n - 1));
      const side = i % 2 ? 1 : -1;
      const leaf = ball(
        w,
        greens[(i + v) % 3],
        0.026,
        // Out to one side of the stem and the other, in turn
        v === 0
          ? [at.x + 0.008, at.y - 0.012, at.z + side * 0.022]
          : [at.x + side * 0.022, at.y - 0.012, at.z + 0.008],
        { squash: v === 0 ? [0.3, 1, 0.8] : [0.8, 1, 0.3] }
      );
      leaf.rotation.set(v === 0 ? side * 0.5 : 0, 0, v === 0 ? 0 : -side * 0.5);
    }
  });
}

/* The high shelf in the corner over the main desk, and its trophies */
function buildHighShelfAndItsTrophies(k: Kit) {
  const { screens, logos, add, walls } = k;
  const n = walls.n.node;
  const w = walls.w.node;

  box(n, C.trim, [1.42, 0.04, 0.28], [0.71, 2.2, 0.14]);
  for (const x of [0.34, 0.84, 1.34]) {
    box(n, C.trim, [0.03, 0.12, 0.2], [x, 2.08, 0.1]);
  }
  // It turns the corner and runs on a little way
  box(w, C.trim, [0.28, 0.04, 1.0], [0.14, 2.2, 0.78]);
  box(w, C.trim, [0.2, 0.12, 0.03], [0.1, 2.08, 1.2]);
  buildShelfCorner(k);

  const yellow = redPanda(n, [0.17, 2.24, 0.16], 0.085, 0.3);
  add("yellow", yellow, {
    collect: false,
    hit: [0.26, 0.3, 0.26],
    hitAt: [0, 0.13, 0],
    top: 0.34,
    zoom: 1.9,
    wall: "n",
    dur: 0.7,
    react: (p) => {
      yellow.scale.set(1 + 0.2 * arc(p), 1 - 0.25 * arc(p), 1 + 0.2 * arc(p));
    },
  });

  // BLOCK71: the cup
  const cup = group(turned(n, [0.52, 2.24, 0.15], -TURN), [0, 0, 0], true);
  box(cup, C.black, [0.13, 0.035, 0.13], [0, 0, 0]);
  cyl(cup, INK.lime, [0.025, 0.04, 0.08], [0, 0.035, 0]);
  cyl(cup, INK.lime, [0.085, 0.04, 0.13], [0, 0.115, 0]);
  for (const side of [-1, 1]) {
    box(cup, INK.lime, [0.02, 0.07, 0.02], [0, 0.15, side * 0.1]);
    box(cup, INK.lime, [0.02, 0.02, 0.05], [0, 0.2, side * 0.08]);
  }
  picture(cup, screens.n71.tex, 0.075, 0.075, [0.071, 0.18, 0], TURN);
  add("cup", cup, {
    hit: [0.26, 0.34, 0.3],
    hitAt: [0, 0.14, 0],
    top: 0.36,
    zoom: 1.8,
    wall: "n",
    react: (p) => {
      cup.position.y += arc(p) * 0.26;
      cup.rotation.y = easeInOut(p) * Math.PI * 4;
    },
  });

  // Anthropic partner: the plaque
  const plaque = group(turned(n, [0.86, 2.24, 0.15], -TURN), [0, 0, 0], true);
  box(plaque, C.woodDark, [0.1, 0.03, 0.26], [0, 0, 0]);
  const slab = group(plaque, [-0.01, 0.03, 0], true);
  slab.rotation.z = 0.16;
  box(slab, C.woodDark, [0.03, 0.24, 0.24], [0, 0, 0]);
  box(slab, C.cream, [0.006, 0.19, 0.19], [0.017, 0.025, 0]);
  if (logos.claude) {
    picture(slab, logos.claude, 0.13, 0.13, [0.0215, 0.12, 0], TURN, true);
  }
  add("plaque", plaque, {
    hit: [0.26, 0.34, 0.32],
    hitAt: [0, 0.14, 0],
    top: 0.36,
    zoom: 1.8,
    wall: "n",
    react: (p, t) => {
      plaque.position.y += arc(part(p, 0, 0.5)) * 0.16;
      slab.rotation.z = 0.16 + Math.sin(t * 11) * 0.22 * (1 - p);
    },
  });

  // Comebck mentor: the medal on its hook
  const medal = group(turned(n, [1.2, 2.24, 0.15], -TURN), [0, 0, 0], true);
  box(medal, C.black, [0.12, 0.03, 0.12], [0, 0, 0]);
  box(medal, C.black, [0.02, 0.3, 0.02], [-0.03, 0.03, 0]);
  box(medal, C.black, [0.09, 0.02, 0.02], [0.005, 0.31, 0]);
  const swing = group(medal, [0.04, 0.31, 0], true);
  box(swing, INK.indigo, [0.012, 0.14, 0.035], [0, -0.13, -0.022], {
    rot: [0.28, 0, 0],
  });
  box(swing, INK.indigo, [0.012, 0.14, 0.035], [0, -0.13, 0.022], {
    rot: [-0.28, 0, 0],
  });
  cyl(swing, INK.amber, [0.058, 0.058, 0.018], [0, -0.19, 0], {
    rot: [0, 0, TURN],
  }).position.set(0, -0.18, 0);
  add("medal", medal, {
    hit: [0.26, 0.4, 0.28],
    hitAt: [0, 0.17, 0],
    top: 0.42,
    zoom: 1.8,
    wall: "n",
    dur: 1.8,
    react: (p, t) => {
      swing.rotation.x = Math.sin(t * 8.5) * 0.75 * (1 - p) ** 1.5;
    },
  });
}

/* The IKEA pieces along the left wall, at the sizes on their product pages,
   all white and flush to the wall, facing into the room. From the desk
   toward the door:
   MALM chest of 3 drawers, 80 wide, 48 deep, 78 high. Three equal fronts
   set between the sides under a top that sits over them, no handles, and a
   low plinth.
   ALEX drawer unit on castors, 58 deep and 76 high as on its page, but
   drawn 48 wide instead of 36 so it holds its own next to the MALM. Five
   fronts set inside the frame, two shallow over three deep, each with a
   scoop cut out of its top edge.
   ALEX storage unit on castors, the same size. One door inside the frame
   with a scoop cut out of its opening edge.
   The MALM starts right where the main desk ends, and the two ALEX units
   follow it toward the door.
   The desk fan stands at the back of the desk, by the wall. */
export const MALM = { w: 0.8, d: 0.48, h: 0.78 };
/** A 70 cm body on 6 cm castors */
const ALEX = { w: 0.48, d: 0.58, h: 0.76, castor: 0.06 };
/** Flat-pack board: rounded like the rest of the room, but tighter */
const BOARD = { r: 0.02, corner: 0.035 };
/** Where the three start: the front edge of the main desk */
const RUN_START = DESK_FRONT;
// From the desk toward the door: MALM, then the ALEX storage unit, then the
// ALEX drawer unit.
export const MALM_Z = RUN_START + MALM.w / 2;
const STORE_Z = MALM_Z + MALM.w / 2 + 0.02 + ALEX.w / 2;
const ALEX_Z = STORE_Z + ALEX.w + 0.015;
/** The middle of the top of the two ALEX units, where the tree stands */
export const ALEX_TOP: V3 = [ALEX.d / 2, ALEX.h, (STORE_Z + ALEX_Z) / 2];

/** The dark of a pull cut out of a front: half a disc on the face of a unit
    that looks along +x. `wide` runs along the wall and `tall` up it. */
function scoop(
  parent: Object3D,
  at: V3,
  wide: number,
  tall: number,
  from: number
) {
  const cut = shape(
    parent,
    new CircleGeometry(1, 16, from, Math.PI),
    C.coal,
    at
  );
  cut.rotation.y = TURN;
  cut.scale.set(wide, tall, 1);
  return cut;
}

/** An ALEX body: the white frame on four black twin-wheel castors, and the
    shadow inside it that shows as the thin gap round each front */
function alexUnit(parent: Object3D, z: number) {
  const unit = group(parent, [ALEX.d / 2, 0, z]);
  for (const x of [-0.235, 0.235]) {
    for (const cz of [-0.125, 0.125]) {
      box(unit, C.black, [0.042, 0.012, 0.042], [x, ALEX.castor - 0.012, cz], {
        r: 0.004,
      });
      cyl(unit, C.black, [0.011, 0.011, 0.026], [x, ALEX.castor - 0.036, cz]);
      cyl(unit, C.black, [0.026, 0.026, 0.036], [x - 0.008, 0.008, cz], {
        rot: [TURN, 0, 0],
        r: 0.008,
      });
    }
  }
  box(
    unit,
    C.white,
    [ALEX.d, ALEX.h - ALEX.castor, ALEX.w],
    [0, ALEX.castor, 0],
    BOARD
  );
  box(
    unit,
    C.grey,
    [0.004, ALEX_OPEN.h, ALEX_OPEN.w],
    [ALEX.d / 2, ALEX_OPEN.y, 0]
  );
  return unit;
}
/** The opening in the front of an ALEX frame */
const ALEX_OPEN = { y: ALEX.castor + 0.019, h: 0.664, w: ALEX.w - 0.032 };
/** Where the face of an ALEX front is */
const ALEX_FACE = ALEX.d / 2 + 0.0115;

/** An ALEX drawer unit on castors: three deep drawers under two shallow
    ones. It stands with its back on x = 0 of `parent`, facing +x. */
function alexDrawers(parent: Object3D, z: number) {
  const alex = alexUnit(parent, z);
  const gap = 0.004;
  let y = ALEX_OPEN.y + 0.002;
  for (const h of [0.15, 0.15, 0.15, 0.097, 0.097]) {
    box(
      alex,
      C.trim,
      [0.012, h, ALEX_OPEN.w - 0.004],
      [ALEX.d / 2 + 0.004, y, 0],
      { r: 0.004 }
    );
    scoop(alex, [ALEX_FACE, y + h - 0.003, 0], 0.085, 0.026, Math.PI);
    y += h + gap;
  }
  return alex;
}

function buildDrawersAndTheFan(k: Kit) {
  const { root, add } = k;

  // ALEX storage unit on castors, in the middle: one door, with the scoop on
  // its opening edge a little over half way up
  const store = alexUnit(root, STORE_Z);
  const door = { h: ALEX_OPEN.h - 0.004, w: ALEX_OPEN.w - 0.004 };
  box(
    store,
    C.trim,
    [0.012, door.h, door.w],
    [ALEX.d / 2 + 0.004, ALEX_OPEN.y + 0.002, 0],
    { r: 0.004 }
  );
  scoop(
    store,
    [ALEX_FACE, ALEX_OPEN.y + door.h * 0.56, -door.w / 2],
    0.03,
    0.085,
    TURN
  );

  // ALEX drawer unit on castors
  alexDrawers(root, ALEX_Z);

  // MALM chest of 3 drawers, nearer the desk, carrying the drawers find and
  // the flowers. The body stops short of the front so the top sits over the
  // drawer fronts, as it does on the real one.
  const top = 0.036;
  const face = MALM.d / 2 - 0.016;
  const drawers = group(root, [MALM.d / 2, 0, MALM_Z], true);
  box(
    drawers,
    C.white,
    [MALM.d - 0.016, MALM.h - 0.016, MALM.w],
    [-0.008, 0, 0],
    BOARD
  );
  box(drawers, C.white, [MALM.d, top, MALM.w], [0, MALM.h - top, 0], {
    r: 0.014,
    corner: 0.03,
  });
  // The shadow behind the fronts: it shows as the gap you pull each one by
  box(drawers, C.grey, [0.004, 0.7, MALM.w - 0.036], [face, 0.044, 0]);
  const fronts = [0, 1, 2].map((i) => {
    const g = group(drawers, [face, 0.046 + i * 0.233, 0], true);
    box(g, C.trim, [0.014, 0.227, MALM.w - 0.04], [0.007, 0, 0], {
      r: 0.005,
    });
    box(
      g,
      C.cream,
      [MALM.d - 0.08, 0.18, MALM.w - 0.08],
      [-(MALM.d - 0.08) / 2, 0.02, 0]
    );
    return g;
  });
  const stars: Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const star = plain(
      drawers,
      new OctahedronGeometry(0.05, 0),
      new MeshBasicMaterial({ color: i % 2 ? INK.amber : INK.lime }),
      [0.36, 0.6, 0]
    );
    star.visible = false;
    stars.push(star);
  }
  flowers(drawers, [-0.04, MALM.h, -0.22]);
  add("drawers", drawers, {
    hit: [0.58, 0.82, 0.84],
    hitAt: [0.03, 0.4, 0],
    top: 1,
    markAt: [0.1, 1.04, 0.14],
    zoom: 2.6,
    az: 38,
    dur: 1.6,
    react: (p, t) => {
      fronts.forEach((f, i) => {
        const order = 2 - i;
        f.position.x =
          face + 0.2 * easeBack(part(p, order * 0.1, order * 0.1 + 0.35));
      });
      stars.forEach((star, i) => {
        const q = part(p, 0.18 + i * 0.05, 0.75 + i * 0.05);
        star.visible = q > 0 && q < 1;
        const a = (i / stars.length) * Math.PI * 2 + 0.6;
        star.position.set(
          0.36 + Math.cos(a) * 0.32 * q,
          0.66 + arc(q) * (0.5 + (i % 3) * 0.14),
          Math.sin(a) * 0.36 * q
        );
        star.rotation.y = t * 6 + i;
        star.scale.setScalar(0.6 + arc(q) * 0.7);
      });
    },
  });

  // The desk fan, at the back of the desk by the wall
  const desk = fan(
    turned(root, [0.36, 0.77, 0.24], -0.6),
    [0, 0, 0],
    0.16,
    0.17
  );
  const deskMotor = motor(k, desk.blades, 2.2, 24);
  add("fan", desk.g, {
    collect: false,
    hit: [0.3, 0.52, 0.4],
    hitAt: [0.02, 0.26, 0],
    top: 0.6,
    zoom: 2.2,
    dur: 0.6,
    react: (p) => {
      desk.g.rotation.y = Math.sin(p * Math.PI * 2) * 0.5;
    },
    tap: deskMotor.toggle,
    cue: () => (deskMotor.on() ? "deskFanOn" : "deskFanOff"),
  });
}

/* The second desk (window wall, right, in front of the curtain). It runs all
   the way into the corner, and the wardrobe stands just past its end. */
function buildSecondDesk(k: Kit) {
  const { root, screens, add, foil } = k;
  const right = W - 0.015;

  const legs: [number, number] = [2.63, right - 0.08];
  standingDesk(
    k,
    [right - 2.52, 0.05, 0.72],
    [(right + 2.52) / 2, 0.72, 0.43],
    legs
  );
  // An ALEX drawer unit under the right end, between the legs, turned so its
  // drawers face the main desk and can be pulled open from the room. Drawn a
  // little short so it fits under the top.
  const under = turned(root, [legs[1] - 0.06, 0, 0.43], Math.PI);
  under.scale.y = 0.66 / ALEX.h;
  alexDrawers(under, 0);

  // The second PC, a smaller tower under the left end, one fan lit
  box(root, C.black, [0.2, 0.42, 0.42], [2.74, 0.03, 0.36], {
    r: 0.025,
    corner: 0.04,
  });
  foil(
    root,
    new CylinderGeometry(0.055, 0.055, 0.01, 20),
    [2.74, 0.3, 0.575],
    0.55,
    0.8,
    [TURN, 0, 0]
  );

  // The Dell S2721DS, the second desk's main screen: a flat silver foot, a
  // slim silver column and a silver back. It shows the posts on the blog.
  const silver = oklch(0.86, 0.006, 250);
  const dell = group(root, [3.07, 0.77, 0.28], true);
  dell.rotation.y = 0.06;
  box(dell, silver, [0.26, 0.012, 0.17], [0, 0, -0.03], {
    r: 0.005,
    corner: 0.03,
  });
  box(dell, silver, [0.05, 0.2, 0.024], [0, 0.012, -0.075], { r: 0.008 });
  const dellHead = group(dell, [0, 0.11, 0], true);
  box(dellHead, silver, [0.6, 0.35, 0.026], [0, 0.005, -0.016], {
    corner: 0.02,
  });
  box(dellHead, C.black, [0.61, 0.36, 0.012], [0, 0, 0.002], { corner: 0.012 });
  picture(
    dellHead,
    screens.posts.tex,
    0.594,
    0.334,
    [0, 0.18, 0.0085],
    0,
    false,
    0.008
  );
  // Its light bar, like the ones on the main desk: a black rod clipped over
  // the top edge with its counterweight down the back, lit underneath, and
  // the warm light it throws on the desk below
  cyl(dellHead, C.black, [0.012, 0.012, 0.44], [0, 0, 0], {
    rot: [0, 0, Math.PI / 2],
    r: 0.004,
  }).position.set(0, 0.375, 0.014);
  box(dellHead, C.black, [0.07, 0.012, 0.05], [0, 0.361, -0.02], {
    r: 0.004,
  });
  box(dellHead, C.black, [0.05, 0.05, 0.016], [0, 0.31, -0.05], { r: 0.006 });
  box(
    dellHead,
    oklch(0.97, 0.03, 85),
    [0.4, 0.003, 0.008],
    [0, 0.3615, 0.022],
    {
      glow: true,
    }
  );
  const warm = wash(root, 0.74, 0.5, [3.09, 0.7728, 0.5], [-TURN, 0, 0]);
  warm.color.copy(oklch(0.9, 0.09, 80));
  k.idles.push((time) => {
    warm.opacity = 0.3 + 0.03 * breathe(time, 0.5, 2.3);
  });
  add("posts", dell, {
    hit: [0.66, 0.56, 0.2],
    hitAt: [0, 0.3, 0],
    top: 0.62,
    zoom: 2.3,
    dur: 1.5,
    cue: "screen",
    react: (p) => {
      screens.posts.draw(easeOut(p));
      dellHead.scale.setScalar(1 + 0.07 * arc(part(p, 0, 0.3)));
    },
  });

  // The Acer KG251Q, stood on its end to the right of the Dell and turned in
  // a little: black, with the deeper bezel along what is now its side
  const acer = group(root, [3.6, 0.77, 0.3], true);
  acer.rotation.y = -0.22;
  for (const a of [0.75, -0.75, Math.PI]) {
    const prong = spun(acer, [0, 0, -0.04], a);
    box(prong, C.black, [0.024, 0.012, 0.13], [0, 0, 0.055], { r: 0.004 });
  }
  box(acer, C.black, [0.04, 0.2, 0.03], [0, 0.012, -0.045], { r: 0.008 });
  const acerHead = group(acer, [0, 0.1, 0], true);
  box(acerHead, C.black, [0.33, 0.575, 0.03], [0, 0, 0], { corner: 0.012 });
  box(acerHead, C.black, [0.03, 0.575, 0.034], [-0.165, 0, 0], {
    corner: 0.01,
  });
  picture(
    acerHead,
    screens.hills.tex,
    0.31,
    0.55,
    [0.006, 0.0125, 0.0158],
    0,
    false,
    0.008
  );
  // It shows the hills from its bottom edge up
  acerHead.children.at(-1)?.position.setY(0.0125 + 0.275);

  // The M2 MacBook Air in Midnight, open on the right of the screens, with
  // the desk clear all round it: the mail tray stands past its right edge
  const midnight = oklch(0.3, 0.025, 265);
  const mac = spun(root, [3.93, 0.77, 0.55], -0.38);
  box(mac, midnight, [0.304, 0.011, 0.215], [0, 0, 0], {
    r: 0.004,
    corner: 0.015,
  });
  box(mac, C.black, [0.27, 0.002, 0.1], [0, 0.011, -0.03]);
  box(mac, oklch(0.26, 0.02, 265), [0.11, 0.001, 0.065], [0, 0.011, 0.065]);
  const lid = group(mac, [0, 0.011, -0.104]);
  lid.rotation.x = -0.26;
  box(lid, midnight, [0.304, 0.2, 0.006], [0, 0, 0], {
    r: 0.003,
    corner: 0.015,
  });
  box(lid, oklch(0.42, 0.13, 290), [0.284, 0.182, 0.001], [0, 0.01, 0.0035], {
    glow: true,
  });
  box(lid, C.black, [0.03, 0.008, 0.001], [0, 0.183, 0.0042]);

  // The Ducky One 2 Mini, white on white with its lights showing between the
  // keys, on its wooden rest, and the MX Master 3 beside it
  box(root, C.woodDark, [0.46, 0.015, 0.2], [3.1, 0.77, 0.64]);
  keyboard(k, root, [3.1, 0.785, 0.64], 0, {
    w: 0.302,
    d: 0.108,
    h: 0.024,
    body: C.white,
    cap: C.trim,
    rows: ROWS_60,
    glow: true,
  });
  mxMaster(root, [3.42, 0.77, 0.66], -0.15);
  // A row of small toys, one in each ink of the year
  box(root, C.woodDark, [0.52, 0.035, 0.08], [3.1, 0.77, 0.48]);
  INK_LIST.forEach((ink, i) => {
    ball(root, ink, 0.03, [2.88 + i * 0.073, 0.835, 0.48]);
  });
  flowers(root, [2.64, 0.77, 0.2]);
  // The small fan, switched on and off with a press like the others. It
  // stands at the front left corner, blowing along the desk at the chair.
  const small = fan(
    turned(root, [2.6, 0.77, 0.72], -0.93),
    [0, 0, 0],
    0.05,
    0.08
  );
  const smallMotor = motor(k, small.blades, 3.2, 30);
  add("smallFan", small.g, {
    collect: false,
    hit: [0.16, 0.26, 0.2],
    hitAt: [0.02, 0.12, 0],
    top: 0.3,
    zoom: 1.8,
    dur: 0.5,
    react: (p) => {
      small.g.rotation.y = Math.sin(p * Math.PI * 2) * 0.4;
    },
    tap: smallMotor.toggle,
    cue: () => (smallMotor.on() ? "smallFanOn" : "smallFanOff"),
  });
  // The Mac mini, on the left of the desk beside the screen: a small silver
  // square with round corners, its dark foot, and the white power light
  const mini = turned(root, [2.7, 0.77, 0.5], -TURN + 0.15);
  box(mini, C.coal, [0.14, 0.008, 0.14], [0, 0, 0], { corner: 0.03 });
  box(mini, oklch(0.88, 0.006, 250), [0.17, 0.055, 0.17], [0, 0.008, 0], {
    r: 0.012,
    corner: 0.035,
  });
  box(mini, oklch(0.8, 0.008, 250), [0.004, 0.014, 0.05], [0.086, 0.025, 0.03]);
  ball(mini, C.white, 0.0045, [0.087, 0.03, -0.055], { glow: true });

  // The white chair, turned to the desk, with its blanket and blue cushion
  const spin = Math.PI + 0.6;
  const guest = chair(root, [3.2, 0, 1.44], spin, C.white, C.cream, {
    back: screens.secretlabInk.tex,
    pillow: screens.secretlab.tex,
  });
  ball(guest.top, oklch(0.87, 0.04, 75), 0.25, [0, 0.42, 0.06], {
    squash: [1, 0.5, 1.05],
  });
  ball(guest.top, C.sky, 0.17, [0, 0.6, 0.04], { squash: [1.1, 0.8, 1] });
  for (const side of [-1, 1]) {
    ball(guest.top, C.sky, 0.05, [side * 0.12, 0.74, 0.04]);
  }
  add("guest", guest.g, {
    collect: false,
    hit: [0.66, 1.2, 0.66],
    hitAt: [0, 0.6, 0],
    top: 1.3,
    zoom: 2.8,
    dur: 1.4,
    react: (p) => {
      guest.top.rotation.y = spin + easeInOut(p) * Math.PI * 2;
    },
  });
}

/* The wardrobe, all white with sliding doors, along the right-hand wall just
   past the end of the second desk. Then comes the bed. */
function buildWardrobe(k: Kit) {
  const { root, screens } = k;
  const face = W - 0.61;
  // How far along the wall it starts: just clear of the desk
  const z0 = 0.82;

  box(root, C.white, [0.6, 2.1, 1.0], [W - 0.3, 0, z0 + 0.5], CHEST);
  // Two white sliding doors on their tracks, the front one overlapping the
  // back one, each with a long recessed pull
  box(root, C.trim, [0.035, 0.03, 0.96], [face - 0.012, 2.02, z0 + 0.5]);
  box(root, C.trim, [0.035, 0.03, 0.96], [face - 0.012, 0.06, z0 + 0.5]);
  const doors: [number, number][] = [
    [z0 + 0.27, 0],
    [z0 + 0.73, -0.022],
  ];
  for (const [z, out] of doors) {
    box(root, C.white, [0.02, 1.92, 0.5], [face + out, 0.09, z], {
      r: 0.008,
      corner: 0.02,
    });
  }
  box(root, C.cream, [0.008, 0.7, 0.025], [face - 0.012, 0.7, z0 + 0.045]);
  box(root, C.cream, [0.008, 0.7, 0.025], [face - 0.034, 0.7, z0 + 0.955]);
  // On top: the neon and two more toys
  const dream = picture(
    root,
    screens.dream.tex,
    0.62,
    0.27,
    [W - 0.56, 2.245, z0 + 0.5],
    -TURN,
    true
  );
  elephant(root, [W - 0.2, 2.1, z0 + 0.12], 0.085, -TURN + 0.5);
  nibble(root, [W - 0.2, 2.1, z0 + 0.9], 0.08, -0.6);
  return dream;
}

/* The far end of the second desk, in the corner: the stack of mail and the
   big fan. The wardrobe comes straight after it. */
function buildDeskEnd(k: Kit) {
  const { root, add, rand } = k;

  // The mail: a neat stack in a tray, at the front right corner of the
  // second desk, clear of the MacBook beside it
  const mail = turned(root, [W - 0.155, 0.77, 0.585], TURN);
  box(mail, C.grey, [0.34, 0.03, 0.25], [0, 0, 0]);
  let top = 0.03;
  for (let i = 0; i < 13; i++) {
    envelope(
      mail,
      [(rand() - 0.5) * 0.02, top, (rand() - 0.5) * 0.02],
      [0, (rand() - 0.5) * 0.16, 0]
    );
    top += 0.016;
  }
  const flyers = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    const home: V3 = [0, top + i * 0.016, 0];
    const turn = (rand() - 0.5) * 0.16;
    return {
      node: envelope(mail, home, [0, turn, 0], true),
      home,
      turn,
      a,
      reach: 0.3 + rand() * 0.3,
      high: 0.5 + rand() * 0.5,
    };
  });
  add("mail", mail, {
    hit: [0.4, 0.46, 0.32],
    hitAt: [0, 0.2, 0],
    top: 0.5,
    zoom: 2.4,
    dur: 1.7,
    react: (p) => {
      flyers.forEach((f, i) => {
        const q = part(p, i * 0.03, 0.72 + i * 0.03);
        const out = arc(q) * f.reach;
        f.node.position.set(
          f.home[0] + Math.cos(f.a) * out,
          f.home[1] + arc(q) * f.high,
          f.home[2] + Math.sin(f.a) * out
        );
        f.node.rotation.set(
          easeInOut(q) * Math.PI * 2,
          f.turn + easeInOut(q) * Math.PI * 2,
          0
        );
      });
    },
  });

  // The big fan, in the corner, blowing into the room
  const tall = fan(
    turned(root, [W - 0.17, 0.77, 0.2], -(Math.PI - 0.7)),
    [0, 0, 0],
    0.2,
    0.17
  );
  const tallMotor = motor(k, tall.blades, 1.6, 18);
  add("bigFan", tall.g, {
    collect: false,
    hit: [0.3, 0.6, 0.4],
    hitAt: [0.02, 0.28, 0],
    top: 0.66,
    zoom: 2.2,
    dur: 0.7,
    react: (p) => {
      tall.g.rotation.y = Math.sin(p * Math.PI * 2) * 0.35;
    },
    tap: tallMotor.toggle,
    cue: () => (tallMotor.on() ? "bigFanOn" : "bigFanOff"),
  });
}

/* The bed along the far wall, head to the wardrobe side, with its row of
   plush toys and the lights on the wall over its head */
function buildBed(k: Kit, dream: Mesh) {
  const { root, screens, add } = k;
  // A queen: a Singapore queen mattress is 152 by 190. The padded base is a
  // little bigger and runs under the headboard. Flush into the corner,
  // against both walls.
  const base = { l: 2.08, w: 1.58 };
  const bx = W - base.l / 2;
  const bz = D - base.w / 2;

  // A padded base, a fat mattress, a headboard with round shoulders, and
  // bedding that looks filled
  box(root, C.coal, [base.l, 0.26, base.w], [bx, 0, bz], {
    r: 0.05,
    corner: 0.12,
  });
  box(root, C.sheet, [1.9, 0.2, 1.52], [W - 0.14 - 0.95, 0.26, bz], {
    r: 0.08,
    corner: 0.14,
  });
  box(root, C.grey, [0.14, 0.98, base.w], [W - 0.07, 0, bz], {
    r: 0.055,
    corner: 0.18,
  });
  const bed = group(root, [bx, 0.46, bz], true);
  box(bed, C.white, [0.38, 0.14, 0.64], [0.7, -0.02, -0.28], {
    r: 0.066,
    corner: 0.15,
  });
  // The Kindle Paperwhite, put down between the duvet and the pillow
  const kindle = spun(bed, [0.445, 0, -0.34], 0.25);
  box(kindle, C.black, [0.125, 0.008, 0.175], [0, 0, 0], {
    r: 0.003,
    corner: 0.012,
  });
  box(kindle, oklch(0.9, 0.006, 90), [0.1, 0.001, 0.135], [0, 0.008, -0.01], {
    glow: true,
  });
  // The duvet is pulled to the room side, and leaves a strip of bare
  // mattress along the wall for the plush toys to sit on
  const duvet = group(bed, [-0.34, 0, -0.25], true);
  box(duvet, C.duvet, [1.42, 0.13, 1.06], [0, -0.01, 0], {
    r: 0.06,
    corner: 0.16,
  });
  box(duvet, C.duvet2, [0.28, 0.07, 1.06], [0.57, 0.105, 0], {
    r: 0.034,
    corner: 0.13,
  });
  const zeds: Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const z = picture(
      bed,
      screens.zed.tex,
      0.26,
      0.26,
      [0.72, 0.5, -0.28],
      HOME_AZ,
      true
    );
    z.visible = false;
    zeds.push(z);
  }
  add("bed", bed, {
    hit: [2.0, 0.5, 1.55],
    hitAt: [0, 0.05, 0],
    top: 0.75,
    markAt: [-0.2, 0.62, -0.3],
    zoom: 3.4,
    dur: 2.2,
    react: (p) => {
      duvet.scale.y = 1 + 0.7 * arc(part(p, 0, 0.35));
      zeds.forEach((z, i) => {
        const q = part(p, 0.1 + i * 0.16, 0.62 + i * 0.16);
        z.visible = q > 0 && q < 1;
        z.position.set(0.72 - q * 0.3 - i * 0.05, 0.4 + q * 1.0, -0.28);
        z.scale.setScalar((0.55 + i * 0.28) * easeBack(Math.min(1, q * 3)));
        (z.material as MeshBasicMaterial).opacity = 1 - part(q, 0.7, 1);
      });
    },
  });

  // The plush toys along the wall side of the bed, each sat on the bare
  // mattress between the duvet and the wall with room to itself: uneven
  // gaps, some forward, some back, each looking somewhere else and a few
  // leaning. None of them touches another, the duvet, the pillow, the
  // headboard or the wall.
  const pile = group(root, [bx, 0.46, D - 0.24], true);
  const look = -1.9;
  // Dozy, the big sleepy one, at the foot end, then a rabbit, the elephant,
  // Nibble with its biscuit, the red panda and a little flop eared rabbit
  const toys = [
    dozy(pile, [-0.72, 0, -0.01], 0.18, look + 0.4),
    rabbit(pile, [-0.33, 0, 0.08], 0.11, look - 0.5),
    elephant(pile, [-0.02, 0, -0.05], 0.12, look + 0.7),
    nibble(pile, [0.28, 0, 0.08], 0.1, look - 0.4),
    redPanda(pile, [0.57, 0, -0.04], 0.11, look + 0.9),
    rabbit(pile, [0.78, 0, 0.1], 0.085, look - 0.2, true),
  ];
  // Leans, as [forward, sideways]
  const leans: [number, number][] = [
    [0.04, -0.06],
    [0, 0.12],
    [-0.08, 0],
    [0.08, 0.1],
    [0, -0.14],
    [-0.05, -0.1],
  ];
  toys.forEach((toy, i) => {
    toy.rotation.x = leans[i][0];
    toy.rotation.z = leans[i][1];
  });
  k.refs.bigPlush = toys[0];
  add("plush", pile, {
    collect: false,
    hit: [2.0, 0.6, 0.5],
    hitAt: [0, 0.28, 0],
    top: 0.82,
    zoom: 2.8,
    dur: 1.1,
    react: (p) => {
      toys.forEach((toy, i) => {
        const q = arc(part(p, i * 0.07, 0.5 + i * 0.07));
        toy.scale.set(1 + 0.16 * q, 1 - 0.2 * q, 1 + 0.16 * q);
        toy.position.y =
          Math.sin(part(p, i * 0.07 + 0.2, 0.7 + i * 0.07) * Math.PI) * 0.14;
      });
    },
  });

  buildOverTheBed(k, dream, bz);
}

/* On the wall over the head of the bed: the wavy light, the speech bubble
   and the frames */
function buildOverTheBed(k: Kit, dream: Mesh, bz: number) {
  const { screens, add, foil, walls } = k;
  const e = walls.e.node;

  const wave = new CatmullRomCurve3(
    Array.from(
      { length: 9 },
      (_, i) =>
        new Vector3(
          W - 0.03,
          1.8 + Math.sin(i * 1.5) * 0.14 + i * 0.012,
          bz - 0.66 + i * 0.105
        )
    )
  );
  foil(e, new TubeGeometry(wave, 48, 0.02, 8), [0, 0, 0], 0, 0.9);
  const neon = turned(e, [W - 0.02, 1.9, bz + 0.46], -TURN);
  const bubble = picture(
    neon,
    screens.bubble.tex,
    0.42,
    0.42,
    [0, 0, 0],
    0,
    true
  );
  add("neon", neon, {
    collect: false,
    hit: [0.44, 0.44, 0.1],
    hitAt: [0, 0, 0.03],
    top: 0.3,
    zoom: 2.2,
    az: -52,
    wall: "e",
    dur: 0.9,
    cue: "neon",
    react: (p, t) => {
      bubble.visible = p >= 1 || Math.sin(t * 38) > -0.2;
      dream.visible = bubble.visible;
    },
  });

  // The certificate
  const diploma = group(
    turned(e, [W - 0.02, 1.4, bz - 0.2], -TURN),
    [0, 0, 0],
    true
  );
  box(diploma, C.woodDark, [0.5, 0.39, 0.03], [0, -0.195, 0]);
  picture(
    diploma,
    screens.diploma.tex,
    0.42,
    0.32,
    [0, 0, 0.0165],
    0,
    false,
    0.018
  );
  const cap = group(diploma, [0.2, 0.2, 0.05], true);
  cap.rotation.set(0.2, 0.5, -0.3);
  cyl(cap, C.black, [0.07, 0.075, 0.06], [0, -0.06, 0]);
  box(cap, C.black, [0.24, 0.016, 0.24], [0, 0, 0]);
  box(cap, INK.amber, [0.012, 0.11, 0.012], [0.11, -0.1, 0.11]);
  add("diploma", diploma, {
    hit: [0.6, 0.56, 0.2],
    hitAt: [0, 0.02, 0.04],
    top: 0.42,
    zoom: 2.2,
    az: -52,
    wall: "e",
    dur: 1.4,
    react: (p, t) => {
      diploma.rotation.z = Math.sin(t * 9) * 0.1 * (1 - p);
      const q = part(p, 0, 0.8);
      cap.position.set(0.2, 0.2 + arc(q) * 0.42, 0.05 + arc(q) * 0.2);
      cap.rotation.set(0.2 + easeInOut(q) * Math.PI * 2, 0.5, -0.3);
    },
  });
  // The small frame beside it
  box(e, C.black, [0.025, 0.2, 0.24], [W - 0.02, 1.34, bz + 0.34]);
  box(e, INK.cyan, [0.006, 0.15, 0.19], [W - 0.035, 1.365, bz + 0.34]);
}

/** The middle of the door, on the door wall, clear of the ALEX units */
/* The third ALEX drawer unit, at the foot of the bed against the door wall,
   clear of the wardrobe and the door. On it: the ANBERNIC RG40XX V and the
   Nest Mini. */
function buildFootOfTheBed(k: Kit) {
  const { root } = k;
  const x = 2.06;
  alexDrawers(turned(root, [x, 0, D], TURN), 0);
  const top = ALEX.h;
  const chalk = oklch(0.95, 0.006, 90);

  // The ANBERNIC RG40XX V lying flat: an upright Game Boy shape with the
  // screen in the top half, a d-pad, four buttons and the lit stick ring
  const rg = spun(root, [x - 0.06, top, D - 0.32], -0.3);
  const indigo = oklch(0.5, 0.14, 275);
  box(rg, indigo, [0.092, 0.022, 0.139], [0, 0, 0], { r: 0.01, corner: 0.012 });
  box(rg, C.black, [0.078, 0.001, 0.064], [0, 0.022, -0.03], { corner: 0.004 });
  box(rg, oklch(0.4, 0.06, 240), [0.066, 0.001, 0.05], [0, 0.0228, -0.03], {
    glow: true,
  });
  box(rg, C.coal, [0.02, 0.004, 0.006], [-0.026, 0.022, 0.025]);
  box(rg, C.coal, [0.006, 0.004, 0.02], [-0.026, 0.022, 0.025]);
  for (const [bx, bz] of [
    [0.026, 0.017],
    [0.026, 0.033],
    [0.018, 0.025],
    [0.034, 0.025],
  ]) {
    ball(rg, C.coal, 0.004, [bx, 0.024, bz]);
  }
  cyl(rg, INK.cyan, [0.01, 0.01, 0.003], [-0.024, 0.022, 0.053], {
    glow: true,
  });

  // The Nest Mini in Chalk, at the back. A press makes it thump.
  const nest = group(root, [x + 0.13, top, D - 0.12], true);
  cyl(nest, chalk, [0.049, 0.049, 0.042], [0, 0, 0], { r: 0.018 });
  k.add("speaker", nest, {
    collect: false,
    hit: [0.14, 0.1, 0.14],
    hitAt: [0, 0.03, 0],
    top: 0.14,
    zoom: 1.6,
    dur: 0.45,
    cue: "speaker",
    react: (p) => {
      const q = arc(part(p, 0, 0.6));
      nest.scale.set(1 + 0.14 * q, 1 - 0.2 * q, 1 + 0.14 * q);
    },
  });
}

/* On the cabinet tops by the main desk, spread out so no top is crowded. The
   MALM keeps the flowers, the Nest Hub in Chalk and the Switch OLED in its
   white dock with the Joy-Con in front. The ALEX storage unit beside it
   takes the two cameras: the Fujifilm X-T50 with its Sigma zoom and the DJI
   Pocket 3. Everything faces into the room and sits well inside its top,
   clear of the wall, the edges and each other. */
function buildOnTheMalm(k: Kit) {
  const { root } = k;
  const top = MALM.h;
  const chalk = oklch(0.95, 0.006, 90);
  /** Along the top, from its desk end */
  const along = (d: number) => MALM_Z - MALM.w / 2 + d;

  // Each of these can be pressed: the Hub and the Switch turn their screens
  // off and on, the cameras take a picture
  const gadget = (at: V3, rotY: number) => {
    const g = group(root, at, true);
    g.rotation.y = rotY;
    return g;
  };
  /** A screen that a press turns off and on */
  const lightUp = (parent: Object3D, size: V3, at: V3, ink: Color) => {
    const lit = group(parent, [0, 0, 0], true);
    box(lit, ink, size, at, { glow: true });
    const dark = group(parent, [0, 0, 0], true);
    box(dark, oklch(0.2, 0.012, 265), size, at);
    dark.visible = false;
    return () => {
      lit.visible = !lit.visible;
      dark.visible = !lit.visible;
      return lit.visible;
    };
  };

  // Nest Hub: the screen floats over a fabric speaker
  const hub = gadget([0.15, top, along(0.36)], TURN);
  box(hub, chalk, [0.165, 0.065, 0.07], [0, 0, -0.012], {
    r: 0.022,
    corner: 0.03,
  });
  const screen = group(hub, [0, 0.03, 0.02]);
  screen.rotation.x = -0.26;
  box(screen, C.white, [0.178, 0.12, 0.01], [0, 0, 0], { corner: 0.014 });
  const hubSwitch = lightUp(
    screen,
    [0.15, 0.095, 0.001],
    [0, 0.012, 0.0055],
    oklch(0.35, 0.05, 250)
  );
  let hubOn = true;
  k.add("hub", hub, {
    collect: false,
    hit: [0.2, 0.17, 0.1],
    hitAt: [0, 0.08, 0],
    top: 0.22,
    zoom: 1.6,
    dur: 0.3,
    tap: () => {
      hubOn = hubSwitch();
    },
    cue: () => (hubOn ? "hubOn" : "hubOff"),
  });

  // The Switch OLED standing in its dock, long side to the room, and the two
  // white Joy-Con lying in front of it
  const dock = gadget([0.14, top, along(0.62)], TURN);
  box(dock, chalk, [0.175, 0.105, 0.054], [0, 0, 0], {
    r: 0.012,
    corner: 0.018,
  });
  box(dock, C.black, [0.242, 0.1, 0.014], [0, 0.035, 0.032], { corner: 0.01 });
  const consoleSwitch = lightUp(
    dock,
    [0.2, 0.082, 0.001],
    [0, 0.044, 0.0395],
    oklch(0.22, 0.02, 270)
  );
  box(dock, C.red, [0.02, 0.012, 0.001], [-0.06, 0.07, 0.0275]);
  for (const dx of [-0.05, 0.05]) {
    box(dock, chalk, [0.036, 0.014, 0.102], [dx, 0, 0.13], {
      r: 0.006,
      corner: 0.014,
    });
  }
  let consoleOn = true;
  k.add("console", dock, {
    collect: false,
    hit: [0.26, 0.15, 0.1],
    hitAt: [0, 0.07, 0.01],
    top: 0.2,
    zoom: 1.6,
    dur: 0.3,
    tap: () => {
      consoleOn = consoleSwitch();
    },
    cue: () => (consoleOn ? "switchOn" : "switchOff"),
  });

  // The two cameras stand on the ALEX storage unit next door, so the MALM
  // is left to the flowers, the Nest Hub and the Switch. In December the
  // tree and its presents take the far end of that top, so they keep to the
  // MALM end of it.
  const festive = k.festive;

  // DJI Osmo Pocket 3, a little bigger than life so it reads from across the
  // room: a slim black handle, the small screen turned on its side across
  // the front the way it sits when it is on, the stick and the red record
  // button under it, and on top the gimbal: a round motor, an arm up one
  // side, and the square camera head with its big lens. A press swings the
  // head round and back.
  const pocket = gadget(
    festive ? [0.15, ALEX.h, STORE_Z - 0.17] : [0.17, ALEX.h, STORE_Z - 0.12],
    TURN
  );
  pocket.scale.setScalar(1.2);
  box(pocket, C.black, [0.042, 0.1, 0.032], [0, 0, 0], {
    r: 0.012,
    corner: 0.014,
  });
  box(pocket, C.coal, [0.034, 0.03, 0.002], [0, 0.008, 0.0155], { r: 0.001 });
  cyl(pocket, C.coal, [0.0055, 0.0055, 0.004], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(-0.009, 0.049, 0.017);
  cyl(pocket, C.red, [0.0055, 0.0055, 0.004], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(0.009, 0.049, 0.017);
  box(pocket, C.black, [0.06, 0.036, 0.006], [0, 0.059, 0.0175], {
    r: 0.002,
    corner: 0.006,
  });
  box(
    pocket,
    oklch(0.66, 0.11, 225),
    [0.052, 0.029, 0.001],
    [0, 0.0625, 0.0206],
    { glow: true }
  );
  box(pocket, C.red, [0.005, 0.005, 0.0012], [-0.02, 0.083, 0.0206], {
    glow: true,
  });
  const gimbal = group(pocket, [0, 0.1, 0], true);
  cyl(gimbal, C.coal, [0.013, 0.014, 0.014], [0, 0, 0]);
  box(gimbal, C.black, [0.032, 0.008, 0.015], [-0.012, 0.013, 0], {
    r: 0.003,
  });
  box(gimbal, C.black, [0.009, 0.044, 0.016], [-0.0265, 0.013, 0], {
    r: 0.003,
  });
  cyl(gimbal, C.coal, [0.01, 0.01, 0.008], [0, 0, 0], {
    rot: [0, 0, TURN],
  }).position.set(-0.019, 0.043, 0);
  box(gimbal, C.black, [0.034, 0.036, 0.026], [0.002, 0.025, 0], {
    r: 0.008,
    corner: 0.01,
  });
  cyl(gimbal, C.coal, [0.0125, 0.0125, 0.008], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(0.002, 0.043, 0.015);
  cyl(gimbal, oklch(0.3, 0.07, 255), [0.008, 0.008, 0.004], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(0.002, 0.043, 0.0185);
  ball(gimbal, C.white, 0.0022, [0.005, 0.046, 0.0205]);
  k.add("pocket", pocket, {
    collect: false,
    hit: [0.09, 0.18, 0.08],
    hitAt: [0, 0.085, 0],
    top: 0.24,
    zoom: 1.5,
    dur: 0.6,
    cue: "gimbal",
    react: (p) => {
      gimbal.rotation.y = Math.sin(easeInOut(p) * Math.PI * 2) * 0.9;
    },
  });

  // Fujifilm X-T50 with the Sigma 18-50mm: silver top plate over black, the
  // hump in the middle, dials on the top, and the black zoom on the front.
  // A press takes a picture: it ducks a little as the shutter goes.
  const cam = gadget(
    festive ? [0.4, ALEX.h, STORE_Z - 0.1] : [0.37, ALEX.h, STORE_Z + 0.05],
    TURN - 0.3
  );
  const silver = oklch(0.86, 0.006, 250);
  box(cam, C.black, [0.124, 0.072, 0.049], [0, 0, 0], {
    r: 0.008,
    corner: 0.01,
  });
  box(cam, silver, [0.124, 0.014, 0.049], [0, 0.072, 0], {
    r: 0.004,
    corner: 0.01,
  });
  box(cam, silver, [0.048, 0.024, 0.04], [0, 0.084, -0.002], { r: 0.008 });
  for (const [dx, r] of [
    [-0.044, 0.011],
    [0.032, 0.012],
    [0.052, 0.009],
  ]) {
    cyl(cam, silver, [r, r, 0.01], [dx, 0.086, 0]);
  }
  cyl(cam, C.black, [0.031, 0.031, 0.077], [0, 0, 0], {
    rot: [TURN, 0, 0],
    r: 0.006,
  }).position.set(0.004, 0.038, 0.062);
  cyl(cam, C.coal, [0.033, 0.033, 0.022], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(0.004, 0.038, 0.07);
  k.add("camera", cam, {
    collect: false,
    hit: [0.15, 0.12, 0.15],
    hitAt: [0, 0.05, 0.03],
    top: 0.18,
    zoom: 1.5,
    dur: 0.3,
    cue: "shutter",
    react: (p) => {
      cam.scale.y = 1 - 0.08 * arc(p);
    },
  });
}

export const DOOR_X = 1.17;
/** The TV on its arm, past the door frame */
const TV_X = 2.2;

/* The door wall: the TV on its arm by the foot of the bed, then the door,
   with the name on the shelf over it */
function buildDoorWall(k: Kit) {
  const { screens, add, walls } = k;
  const s = walls.s.node;

  box(s, C.trim, [1.02, 2.08, 0.03], [DOOR_X, 0, D - 0.015]);
  box(s, C.white, [0.86, 2.0, 0.05], [DOOR_X, 0, D - 0.04]);
  box(s, C.cream, [0.6, 0.7, 0.012], [DOOR_X, 1.1, D - 0.068]);
  box(s, C.cream, [0.6, 0.7, 0.012], [DOOR_X, 0.22, D - 0.068]);
  box(s, C.grey, [0.12, 0.03, 0.05], [DOOR_X + 0.32, 1.0, D - 0.09]);
  // The shelf over the door, and the name
  box(s, C.trim, [1.02, 0.04, 0.22], [DOOR_X, 2.12, D - 0.11]);
  box(s, C.trim, [0.86, 0.22, 0.03], [DOOR_X, 2.16, D - 0.13]);
  picture(
    s,
    screens.sign.tex,
    0.8,
    0.19,
    [DOOR_X, 2.27, D - 0.1465],
    Math.PI,
    false,
    0.03
  );

  box(s, C.black, [0.06, 0.06, 0.2], [TV_X, 1.4, D - 0.1]);
  const tv = group(
    turned(s, [TV_X, 1.12, D - 0.22], TURN - 0.12),
    [0, 0, 0],
    true
  );
  // The PRISM+ Q43-QE, the old 43 inch desk screen, now the TV: next to no
  // bezel, and the small logo dot under the screen
  box(tv, C.black, [0.032, 0.552, 0.967], [0, 0.02, 0], { corner: 0.012 });
  picture(
    tv,
    screens.tv.tex,
    0.955,
    0.537,
    [0.0175, 0.2905, 0],
    TURN,
    false,
    0.008
  );
  ball(tv, C.grey, 0.005, [0.017, 0.024, 0]);
  add("tv", tv, {
    hit: [0.2, 0.7, 1.14],
    hitAt: [0.03, 0.31, 0],
    top: 0.8,
    zoom: 2.6,
    az: -150,
    wall: "s",
    dur: 1.5,
    cue: "tv",
    react: (p) => {
      screens.tv.draw(easeOut(p));
      tv.scale.setScalar(1 + 0.05 * arc(part(p, 0, 0.3)));
    },
  });
}

/* The boss chair, at the main desk */
function buildBossChair(k: Kit) {
  const { root, add } = k;
  const spin = -2.0;

  const boss = chair(root, [1.5, 0, 1.52], spin, C.black, C.coal, {
    back: k.screens.secretlab.tex,
    pillow: k.screens.secretlab.tex,
  });
  const crown = group(boss.top, [0, 1.42, -0.39], true);
  cyl(crown, INK.amber, [0.11, 0.1, 0.06], [0, 0, 0]);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    cyl(
      crown,
      INK.amber,
      [0, 0.035, 0.085],
      [Math.cos(a) * 0.085, 0.055, Math.sin(a) * 0.085]
    );
  }
  crown.visible = false;
  add("chair", boss.g, {
    hit: [0.7, 1.3, 0.7],
    hitAt: [0, 0.65, 0],
    top: 1.42,
    zoom: 2.9,
    dur: 1.7,
    react: (p) => {
      boss.top.rotation.y = spin + easeInOut(part(p, 0, 0.8)) * Math.PI * 4;
      crown.visible = p > 0.25;
      const q = part(p, 0.25, 1);
      crown.position.y = 2.04 - 0.62 * easeOut(q) + 0.06 * arc(part(q, 0.6, 1));
      crown.rotation.y = q * Math.PI * 2;
    },
  });
}

/* The supply crate, the one thing on the floor */
function buildSupplyCrate(k: Kit) {
  const { root, logos, add, foil, idles } = k;

  const crate = group(root, [1.12, 0, 2.62], true);
  crate.rotation.y = -0.3;
  const band = { axis: "x" as const, r: 0.02, corner: 0.05 };
  box(crate, INK.amber, [0.74, 0.5, 0.74], [0, 0, 0], {
    r: 0.045,
    corner: 0.1,
  });
  for (const x of [-0.2, 0.2]) {
    box(crate, C.trim, [0.11, 0.51, 0.76], [x, 0, 0], band);
  }
  box(crate, C.black, [0.16, 0.14, 0.03], [0, 0.26, 0.38]);
  const lid = group(crate, [0, 0.5, -0.39], true);
  box(lid, INK.amber, [0.8, 0.12, 0.8], [0, 0, 0.39], {
    r: 0.05,
    corner: 0.12,
  });
  for (const x of [-0.2, 0.2]) {
    box(lid, C.trim, [0.11, 0.13, 0.82], [x, 0, 0.39], band);
  }
  const prize = group(crate, [0, 0.3, 0], true);
  prize.rotation.y = HOME_AZ + 0.3;
  foil(prize, new CircleGeometry(0.32, 28), [0, 0, -0.01], 0.05, 0.5);
  plain(
    prize,
    new CircleGeometry(0.27, 28),
    new MeshBasicMaterial({ color: INK.paper3 }),
    [0, 0, 0]
  );
  if (logos.ryu) {
    picture(prize, logos.ryu, 0.38, 0.38, [0, 0, 0.01], 0, true);
  }
  prize.visible = false;
  const cubes = INK_LIST.concat(INK.paper3, INK.pink).map((ink, i) => {
    const cube = group(crate, [0, 0.3, 0], true);
    box(cube, ink, [0.1, 0.1, 0.1], [0, -0.05, 0]);
    cube.visible = false;
    return { cube, a: (i / 9) * Math.PI * 2 };
  });
  let crateOpen = 0;
  idles.push((time) => {
    if (crateOpen <= 0) {
      return;
    }
    cubes.forEach(({ cube, a }, i) => {
      const turn = a + time * 0.35;
      cube.position.set(
        Math.cos(turn) * 0.62 * crateOpen,
        0.3 + (0.72 + Math.sin(time * 1.6 + i) * 0.07) * crateOpen,
        Math.sin(turn) * 0.62 * crateOpen
      );
      cube.rotation.set(time * 0.7 + i, time * 0.5 + i, 0);
    });
    prize.position.y = 0.3 + 0.95 * crateOpen + Math.sin(time * 1.3) * 0.03;
  });
  add("crate", crate, {
    hit: [0.9, 0.9, 0.9],
    hitAt: [0, 0.42, 0],
    top: 1.02,
    zoom: 3,
    dur: 1.5,
    react: (p) => {
      lid.rotation.x = -1.95 * easeBack(part(p, 0, 0.45));
      crateOpen = easeOut(part(p, 0.2, 1));
      prize.visible = p > 0.2;
      prize.scale.setScalar(Math.max(0.01, easeBack(part(p, 0.2, 0.75))));
      for (const { cube } of cubes) {
        cube.visible = p > 0.2;
        cube.scale.setScalar(Math.max(0.01, crateOpen));
      }
    },
  });
}

export function buildRoom(
  mats: Mats,
  screens: Screens,
  logos: Logos,
  /** Dresses the room up before it is welded: the December decorations */
  decorate?: (k: Kit) => void
) {
  const root = new Group();
  const actors: Actor[] = [];
  const idles: ((time: number, dt: number) => void)[] = [];
  const marked = new Set<string>();
  const rand = dice(2026);

  const wall = (id: WallId, nx: number, nz: number): Wall => ({
    id,
    node: group(root, [0, 0, 0], true),
    nx,
    nz,
    stand: true,
    up: 1,
  });
  const walls: Record<WallId, Wall> = {
    n: wall("n", 0, -1),
    e: wall("e", 1, 0),
    s: wall("s", 0, 1),
    w: wall("w", -1, 0),
  };

  /** Pieces of foil: each shows a slice of the gradient, and it all drifts */
  const foil = (
    parent: Object3D,
    geo: BufferGeometry,
    at: V3,
    from: number,
    to: number,
    rot?: V3
  ) => plain(parent, foilSlice(geo, from, to), mats.foil, at, rot);

  const add = (id: string, node: Object3D, o: Press) => {
    if (o.markAt) {
      marked.add(id);
    }
    const hit = new Mesh(new BoxGeometry(...o.hit));
    hit.position.set(...o.hitAt);
    hit.layers.set(1);
    hit.userData.actor = id;
    node.add(hit);
    const cue = o.cue;
    actors.push({
      id,
      collect: o.collect ?? true,
      root: node,
      baseY: node.position.y,
      hit,
      // Both are turned into room space once everything is in place
      anchor: o.markAt
        ? new Vector3(...o.markAt)
        : new Vector3(0, o.top - o.hitAt[1], 0),
      focus: new Vector3(...o.hitAt),
      zoom: o.zoom,
      az: o.az === undefined ? HOME_AZ : (o.az * Math.PI) / 180,
      wall: o.wall,
      dur: o.dur ?? 1.2,
      react: o.react,
      tap: o.tap,
      cue: typeof cue === "string" ? () => cue : cue,
      hover: 0,
      clickedAt: -1,
    });
  };

  const k: Kit = {
    root,
    festive: Boolean(decorate),
    refs: {},
    mats,
    screens,
    logos,
    walls,
    rand,
    idles,
    foil,
    add,
  };
  buildShell(k);
  const { glass, holdCurtains } = buildWindowWall(k);
  buildMainDesk(k);
  buildFloorLight(k);
  buildScreenGlow(k);
  buildPC(k);
  buildMic(k);
  buildHighShelfAndItsTrophies(k);
  buildDrawersAndTheFan(k);
  buildSecondDesk(k);
  const dream = buildWardrobe(k);
  buildDeskEnd(k);
  buildBed(k, dream);
  buildFootOfTheBed(k);
  buildOnTheMalm(k);
  buildDoorWall(k);
  buildBossChair(k);
  buildSupplyCrate(k);
  decorate?.(k);

  weld(root, mats);

  /* Work out where each name tag sits and where the camera should look */
  root.updateMatrixWorld(true);
  for (const actor of actors) {
    actor.root.localToWorld(actor.focus);
    if (marked.has(actor.id)) {
      actor.root.localToWorld(actor.anchor);
    } else {
      // Straight above, whichever way the thing itself is turned
      actor.anchor.set(
        actor.focus.x,
        actor.focus.y + actor.anchor.y,
        actor.focus.z
      );
    }
  }

  return {
    root,
    actors,
    walls: Object.values(walls),
    glass,
    holdCurtains,
    /** Things that move without being asked */
    idle: (time: number, dt: number) => {
      for (const fn of idles) {
        fn(time, dt);
      }
    },
  };
}

export interface Logos {
  ryu?: Texture;
  claude?: Texture;
}

export type Room = ReturnType<typeof buildRoom>;
