import {
  BoxGeometry,
  type BufferGeometry,
  Group,
  Mesh,
  type Object3D,
  Vector3,
} from "three";
import {
  type Actor,
  C as BASE_C,
  DOOR_X as BASE_DOOR_X,
  HOME_AZ as BASE_HOME_AZ,
  ROOM as BASE_ROOM,
  WINDOW as BASE_WINDOW,
  type Kit,
  type Logos,
  type Press,
  type V3,
  type Wall,
  type WallId,
} from "./builders/base";
import { buildBed } from "./builders/bed";
import {
  ALEX_TOP as CABINET_ALEX_TOP,
  MALM as CABINET_MALM,
  MALM_Z as CABINET_MALM_Z,
} from "./builders/cabinets";
import { buildBossChair, buildSupplyCrate } from "./builders/chair-and-crate";
import { buildDoorWall } from "./builders/door-wall";
import { buildDrawersAndTheFan } from "./builders/drawers";
import { buildDeskEnd, buildWardrobe } from "./builders/far-corner";
import { buildFootOfTheBed } from "./builders/foot-of-bed";
import { buildHighShelfAndItsTrophies } from "./builders/high-shelf";
import { buildFloorLight, buildScreenGlow } from "./builders/lights";
import { buildMainDesk } from "./builders/main-desk";
import { buildOnTheMalm } from "./builders/on-the-malm";
import { buildMic, buildPC } from "./builders/pc-and-mic";
import { buildSecondDesk } from "./builders/second-desk";
import { buildShell } from "./builders/shell";
import { dice, group as utilGroup, plain as utilPlain } from "./builders/util";
import { buildWindowWall } from "./builders/window-wall";
import { foilSlice, type Mats, weld } from "./kit";
import type { Screens } from "./screens";

export type { Actor, Kit, Logos, V3, Wall, WallId } from "./builders/base";
/* The names the rest of the room imports from here. Each is the same value
   as in its own module under builders/, passed straight through. */
export const ROOM = BASE_ROOM;
export const HOME_AZ = BASE_HOME_AZ;
export const WINDOW = BASE_WINDOW;
export const C = BASE_C;
export const MALM = CABINET_MALM;
export const MALM_Z = CABINET_MALM_Z;
export const ALEX_TOP = CABINET_ALEX_TOP;
export const DOOR_X = BASE_DOOR_X;
export const group = utilGroup;
export const plain = utilPlain;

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

export type Room = ReturnType<typeof buildRoom>;
