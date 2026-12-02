import { BoxGeometry, Group, Mesh, Vector3 } from "three";
import {
  type Actor,
  HOME_AZ,
  type Kit,
  type Logos,
  type Wall,
  type WallId,
} from "./builders/base";
import { buildBed } from "./builders/bed";
import { buildBossChair, buildSupplyCrate } from "./builders/chair-and-crate";
import { liftDesks } from "./builders/desk-lift";
import { buildDoorWall } from "./builders/door-wall";
import { buildDrawersAndTheFan } from "./builders/drawers";
import { buildDeskEnd, buildWardrobe } from "./builders/far-corner";
import { buildFootOfTheBed } from "./builders/foot-of-bed";
import { buildGuestCorner } from "./builders/guest-corner";
import { buildHighShelfAndItsTrophies } from "./builders/high-shelf";
import { buildLightSwitch } from "./builders/light-switch";
import { buildFloorLight, buildScreenGlow } from "./builders/lights";
import { buildMainDesk } from "./builders/main-desk";
import { buildOnTheMalm } from "./builders/on-the-malm";
import { buildMic, buildPC } from "./builders/pc-and-mic";
import { buildSecondDesk } from "./builders/second-desk";
import { buildShell } from "./builders/shell";
import { dice, group, plain } from "./builders/util";
import { buildWindowWall } from "./builders/window-wall";
import { foilSlice, type Mats, weld } from "./kit";
import { createPower } from "./power";
import type { Screens } from "./screens";
import { buildSecrets } from "./secrets";
import { createHub } from "./secrets/hub";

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
  decorate?: (k: Kit) => void,
  /** The secrets found on earlier visits: what they left is still here */
  had?: readonly string[]
) {
  const root = new Group();
  const actors: Actor[] = [];
  const idles: ((time: number, dt: number) => void)[] = [];
  const marked = new Set<string>();
  const rand = dice(2026);
  const secrets = createHub(had);
  const power = createPower();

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

  const foil: Kit["foil"] = (parent, geo, at, from, to, rot) =>
    plain(parent, foilSlice(geo, from, to), mats.foil, at, rot);

  const add: Kit["add"] = (id, node, o) => {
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
      lift: o.fixed ? 0 : 0.05,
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
      holds: Boolean(o.holds),
      shut: o.holds === true ? undefined : o.holds,
      way: 1,
      at: 0,
      bump: 0,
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
    actors,
    secrets,
    power,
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
  buildWardrobe(k);
  buildDeskEnd(k);
  buildBed(k);
  buildFootOfTheBed(k);
  buildOnTheMalm(k);
  buildDoorWall(k);
  buildLightSwitch(k);
  buildBossChair(k);
  buildSupplyCrate(k);
  buildGuestCorner(k);
  buildSecrets(k);
  decorate?.(k);
  // What is fixed to the standing desks rides with their tops
  liftDesks(k);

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
    secrets,
    power,
    /** The guestbook on its lectern */
    book: k.refs.book,
    /** Things that move without being asked */
    idle: (time: number, dt: number) => {
      for (const fn of idles) {
        fn(time, dt);
      }
    },
  };
}

export type Room = ReturnType<typeof buildRoom>;
