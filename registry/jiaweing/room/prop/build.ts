import type { Mesh, Object3D, Raycaster } from "three";
import type { Actor, Kit } from "../scene/builders/base";
import { createKit, dimKit, sealKit } from "../scene/builders/make-kit";
import { isOut, letGo, moveAlong, setOff } from "../scene/holding";
import { FOIL_SPEED, type Mats } from "../scene/kit";
import { fadeLights } from "../scene/power";
import { createScreens } from "../scene/screens";
import type { Fonts } from "../scene/screens/canvas";
import type { Model } from "../stage/model-stage";

/* One thing out of the room, built by the room's own builder and kept
   alive the way the room keeps it: it lifts under the pointer, answers a
   press the way it does in the room, its lights go off and on, and
   whatever moves on its own keeps moving. */

/** Builds a thing into a kit, as the room's builders do */
export type Make = (k: Kit) => void;

export interface PropOptions {
  /** The typefaces for whatever shows writing: screens, signs, frames */
  fonts: Fonts;
  still: boolean;
  /** Keeps what the builder hangs on the walls. Off, only what stands on
      the floor is left. */
  walls: boolean;
}

/** Takes away everything hung on a wall, and its presses with it */
function dropWalls(k: Kit) {
  const hung = (node: Object3D) => {
    for (let at: Object3D | null = node; at; at = at.parent) {
      if (Object.values(k.walls).some((wall) => wall.node === at)) {
        return true;
      }
    }
    return false;
  };
  const kept = k.actors.filter((actor) => !hung(actor.root));
  k.actors.splice(0, k.actors.length, ...kept);
  for (const wall of Object.values(k.walls)) {
    wall.node.removeFromParent();
  }
}

export function buildProp(mats: Mats, make: Make, o: PropOptions): Model {
  const screens = createScreens({}, o.fonts);
  const made = createKit(mats, screens, {}, false);
  const { k } = made;
  const { actors, power } = k;
  k.secrets.still = o.still;
  make(k);
  if (!o.walls) {
    dropWalls(k);
  }
  sealKit(made);
  dimKit(made);

  /** What takes the warm lift of each thing, when the pointer is on it */
  const paint = new Map<Actor, Mesh[]>();
  for (const actor of actors) {
    const list: Mesh[] = [];
    actor.root.traverse((node) => {
      const mesh = node as Mesh;
      if (mesh.isMesh && mesh.material === mats.solid) {
        list.push(mesh);
      }
    });
    paint.set(actor, list);
  }
  const hits = actors.map((actor) => actor.hit);
  let hovered: Actor | null = null;
  let awake = 1;

  /** The nearest thing the pointer is on */
  const under = (ray: Raycaster) => {
    // The parts that take a press are on a layer of their own, unseen
    ray.layers.set(1);
    const [first] = ray.intersectObjects(hits, false);
    ray.layers.set(0);
    return actors.find((actor) => actor.hit === first?.object) ?? null;
  };

  /** Each thing lifts under the pointer, and moves on along its reaction */
  const moveThings = (time: number, dt: number) => {
    const ease = dt === 0 ? 1 : 1 - Math.exp(-dt * 12);
    for (const actor of actors) {
      actor.hover += ((actor === hovered ? 1 : 0) - actor.hover) * ease;
      actor.root.position.y =
        actor.baseY + actor.hover * actor.lift + actor.bump;
      for (const mesh of paint.get(actor) ?? []) {
        mesh.material = mats.solid;
      }
      moveAlong(actor, time, o.still);
    }
    // Last, so a thing that stands on another keeps its own warm lift
    for (const mesh of (hovered && paint.get(hovered)) || []) {
      mesh.material = mats.hot;
    }
  };

  /** The lights fade off and on, and the foil slides along */
  const moveLights = (time: number, dt: number) => {
    const faded = fadeLights(power, awake, dt);
    awake = faded.awake;
    power.lit = faded.lit;
    power.awake = awake;
    if (mats.foil.map) {
      mats.foil.map.offset.x = time * FOIL_SPEED;
    }
  };

  return {
    object: k.root,
    idle(time, dt) {
      k.secrets.time = time;
      moveThings(time, dt);
      moveLights(time, dt);
      for (const fn of k.idles) {
        fn(time, dt);
      }
    },
    hover(ray) {
      hovered = ray ? under(ray) : null;
      return hovered !== null;
    },
    press(time, _still, ray) {
      const actor = under(ray);
      if (!actor) {
        return 0;
      }
      actor.tap?.();
      k.secrets.press(actor.id);
      if (isOut(actor)) {
        // Open: this press shuts it again
        letGo(actor, time);
      } else {
        setOff(actor, time);
      }
      // A light takes a moment more to fade than its switch does to move
      return actor.dur + 0.6;
    },
    dispose() {
      screens.dispose();
    },
  };
}
