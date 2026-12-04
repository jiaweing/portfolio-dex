import { BoxGeometry, Group, Mesh, Vector3 } from "three";
import { foilSlice, type Mats, weld } from "../kit";
import { lightsOut } from "../lights-out";
import { createPower } from "../power";
import type { Screens } from "../screens";
import { createHub } from "../secrets/hub";
import {
  type Actor,
  HOME_AZ,
  type Kit,
  type Logos,
  type Wall,
  type WallId,
} from "./base";
import { liftDesks } from "./desk-lift";
import { dice, group, plain } from "./util";

/* The kit every builder is handed, made and finished off the same way for
   the whole room (build.ts) and for one of its things out on its own (the
   room prop component). */

export interface MadeKit {
  k: Kit;
  /** The kit's own glow and foil, which lights off turns down */
  lit: Mats;
  /** The things whose name tag has a place of its own */
  marked: Set<string>;
}

export function createKit(
  mats: Mats,
  screens: Screens,
  logos: Logos,
  festive: boolean,
  /** The secrets found on earlier visits: what they left is still here */
  had?: readonly string[]
): MadeKit {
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

  // The room's own glow and foil, so lights off can turn them down without
  // touching the figures, the sparks or a live event, which share the rest
  const lit: Mats = {
    ...mats,
    glow: mats.glow.clone(),
    foil: mats.foil.clone(),
  };

  const foil: Kit["foil"] = (parent, geo, at, from, to, rot) =>
    plain(parent, foilSlice(geo, from, to), lit.foil, at, rot);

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
    festive,
    refs: {},
    mats: lit,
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
  return { k, lit, marked };
}

/** Everything is built: what is fixed to the standing desks rides with
    their tops, and the rest is welded into one piece */
export function sealKit({ k, lit }: MadeKit) {
  liftDesks(k);
  weld(k.root, lit);
}

/** Lights off reaches everything that shines by itself, after each thing
    has set its own colour for the frame. Call it once all that shines is
    in place. */
export function dimKit({ k, lit }: MadeKit) {
  const { screens, secrets } = k;
  k.idles.push(
    lightsOut(k.root, k.power, {
      screens: new Set([
        screens.left,
        screens.right,
        ...[
          screens.tv,
          screens.posts,
          screens.code,
          screens.hills,
          screens.phone,
          screens.galaxy,
          screens.guestStats,
        ].map((s) => s.tex),
      ]),
      lamps: new Set(
        [lit.foil.map, screens.hello.tex, screens.dream.tex].filter(
          (t) => t !== null
        )
      ),
      colourOnly: new Set([lit.foil.map].filter((t) => t !== null)),
      lift: () => secrets.mood.glow,
    })
  );
}

/** Works out where each name tag sits and where the camera should look */
export function placeTags({ k, marked }: MadeKit) {
  k.root.updateMatrixWorld(true);
  for (const actor of k.actors) {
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
}
