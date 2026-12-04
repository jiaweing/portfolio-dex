import type {
  BufferGeometry,
  Group,
  Mesh,
  Object3D,
  Texture,
  Vector3,
} from "three";
import { DEG } from "@/lib/math";
import type { Mats, V3 } from "../kit";
import type { Power } from "../power";
import type { Screens } from "../screens";
import type { Hub } from "../secrets/hub";
import type { Cue } from "../sound/types";
import { C as COLORS } from "./colors";
import type { BookRig } from "./guest-book";

/* The room's shared shapes: its size, its walls, its colours, the kit every
   builder is handed, and where the big pieces stand. */

export const ROOM = { w: 4.4, d: 3.5, h: 2.7 };
/** Where the camera rests: on the window wall, a little from the left */
export const HOME_AZ = (-26 * Math.PI) / 180;
/** How far the camera looks down from there */
export const HOME_EL = 31 * DEG;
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
  /** Its reaction ends somewhere other than where it began (a lid up, a
      drawer out), so it runs backwards when the thing is let go: see
      holding.ts */
  holds: boolean;
  /** What going back sounds like */
  shut?: Cue;
  /** 1 while the reaction runs forward, -1 while it runs back */
  way: 1 | -1;
  /** How far along its reaction a thing that holds is, 0 to 1 */
  at: number;
  /** How far it lifts under the pointer: nothing, if it carries other
      things */
  lift: number;
  /** How far the top it stands on has thrown it up */
  bump: number;
  hover: number;
  clickedAt: number;
}

/** The room's colours. They live in colors.ts, so a figure or a prop on
    its own can use them without the rest of the room. */
export const C = COLORS;

export interface Kit {
  root: Group;
  /** True in December, when the room is dressed up */
  festive: boolean;
  /** Things a later builder may want to dress up */
  refs: {
    bigPlush?: Group;
    monitor?: Group;
    plant?: Group;
    book?: BookRig;
  };
  /** Where the room's secrets listen, and say they are out */
  secrets: Hub;
  /** The room's lights, each on or off, and how far the curtains let
      light in */
  power: Power;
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
  /** Everything that can be pressed, as far as the room is built */
  actors: Actor[];
  /** Makes a thing in the room something you can press */
  add: (id: string, node: Object3D, o: Press) => void;
}

export interface Press {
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
  /** Furniture with things on it: it does not lift under the pointer */
  fixed?: boolean;
  dur?: number;
  react?: Actor["react"];
  tap?: Actor["tap"];
  /** It stays where its reaction ends, and goes back when let go: with
      this sound, or `true` for none */
  holds?: Cue | true;
  /** A sound that never changes, or one that depends on the state */
  cue?: Cue | Actor["cue"];
}

export const { w: W, d: D, h: H } = ROOM;
export const TURN = Math.PI / 2;
/** Thickness of a wall */
export const T = 0.16;
/** How far the top of a wall is rolled over, and how round the outside
    corners of the room are */
export const EDGE = 0.04;
export const CORNER = T - EDGE;

/** How round a chest of drawers or a cupboard is */
export const CHEST = { r: 0.04, corner: 0.07 };

/** The front edge of the main desk, where the cabinets on the left wall start */
export const DESK_FRONT = 0.47 + 0.4;
/** The left end of the main desk, clear of the floor light in the corner */
export const DESK_LEFT = 0.22;

/** The middle of the doorway, on the door wall, clear of the ALEX units */
export const DOOR_X = 1.17;
/** The doorway: an open hole through the door wall, this wide and tall */
export const DOORWAY = { w: 0.86, h: 2.0 };
/** The TV on its arm, past the door frame */
export const TV_X = 2.2;

export interface Logos {
  ryu?: Texture;
  claude?: Texture;
  apple?: Texture;
}
