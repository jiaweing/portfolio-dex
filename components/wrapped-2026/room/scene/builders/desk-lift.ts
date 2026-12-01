import { Box3, type Group, type Object3D, Vector3 } from "three";
import { clamp, smoothstep } from "@/lib/math";
import type { V3 } from "../kit";
import { arc } from "../motion";
import type { Actor, Kit } from "./base";
import { onTop, type TopPress } from "./toys";
import { group, part } from "./util";

/* The two standing desks go up and down. A press sets the motor humming and
   the top rises to standing height, with everything on it riding along: the
   things you can press, and all that is fixed to the top, like the mats, the
   pools of light, the arms clamped to its edge and the inner columns of the
   legs. A press when it has stopped brings it back down. A press while the
   motor runs is a knock, as before, so three quick presses still knock and
   somebody still knocks back. The chair, and whatever stands on the floor
   under a desk, stay where they are. */

/** How far a desk goes up, in metres */
export const DESK_RISE = 0.34;
/** Seconds the motor runs, and the little settle at the top after it */
const RUN = 1.7;
const SETTLE = 0.4;

interface Desk {
  id: string;
  size: V3;
  at: V3;
  /** Everything fixed to the top that is not pressed on its own */
  ride: Group;
  /** Asked to ride by the builder that made them */
  carried: Object3D[];
  /** Pressable things among those, which ride by their own place */
  pressable: Set<Object3D>;
}

const desks = new WeakMap<Kit, Desk[]>();

/** Whether `node` is, or holds, a thing that can be pressed */
function holds(node: Object3D, roots: Set<Object3D>) {
  let found = false;
  node.traverse((child) => {
    found ||= roots.has(child);
  });
  return found;
}

const bounds = new Box3();
const mid = new Vector3();

/** Whether a piece of the room is on the top, or fixed under its edge */
function sitsOn(node: Object3D, d: Desk) {
  bounds.setFromObject(node);
  if (bounds.isEmpty()) {
    return false;
  }
  const [wide, thick, deep] = d.size;
  const [x, y, z] = d.at;
  const surface = y + thick;
  bounds.getCenter(mid);
  return (
    Math.abs(mid.x - x) < wide / 2 + 0.06 &&
    mid.z > z - deep / 2 - 0.06 &&
    mid.z < z + deep / 2 + 0.04 &&
    bounds.min.y > y - 0.16 &&
    bounds.min.y < surface + 0.6 &&
    bounds.max.y < surface + 1.1 &&
    bounds.max.x - bounds.min.x < wide + 0.2 &&
    bounds.max.z - bounds.min.z < deep + 0.3
  );
}

/** Makes `node` ride on the desk called `deskId` ("desk" or "desk2"), for
    something fixed to it that the room cannot tell is on it, like an arm
    clamped to its edge. Call it while the room is being built. */
export function carry(k: Kit, deskId: string, node: Object3D) {
  desks
    .get(k)
    ?.find((d) => d.id === deskId)
    ?.carried.push(node);
}

/** Before the room is welded: takes what is fixed to each desk's top out of
    the room's one big piece and into the piece that rides with the top */
export function liftDesks(k: Kit) {
  const list = desks.get(k);
  if (!list) {
    return;
  }
  k.root.updateMatrixWorld(true);
  const roots = new Set(k.actors.map((a) => a.root));
  for (const child of [...k.root.children]) {
    if (child.userData.deskRide || holds(child, roots)) {
      continue;
    }
    const desk = list.find(
      (d) => d.carried.includes(child) || sitsOn(child, d)
    );
    desk?.ride.attach(child);
  }
  for (const d of list) {
    for (const node of d.carried) {
      if (holds(node, roots)) {
        node.traverse((child) => {
          if (roots.has(child)) {
            d.pressable.add(child);
          }
        });
      } else if (node.parent !== d.ride) {
        d.ride.attach(node);
      }
    }
  }
}

/** A standing desk's motor: the piece that rides with its top, to build the
    moving parts of the frame into, and what a press on the top does */
export function liftingDesk(
  k: Kit,
  id: string,
  size: V3,
  at: V3
): { ride: Group; press: TopPress } {
  const ride = group(k.root, [0, 0, 0], true);
  ride.userData.deskRide = true;
  const desk: Desk = {
    id,
    size,
    at,
    ride,
    carried: [],
    pressable: new Set(),
  };
  desks.set(k, [...(desks.get(k) ?? []), desk]);

  let up = false;
  let pending = false;
  let knocking = false;
  /** When the motor started, or -1 while it is still */
  let start = -1;
  let landed = false;
  let height = 0;
  let riders: { actor: Actor; y: number; fy: number; ay: number }[] = [];
  let loose: { node: Object3D; y: number }[] = [];
  let gathered = false;

  /** Who rides, found on the first press, once the room is built: what
      stands on the top, what was asked to, and anything put on it after the
      room was welded, like a hidden figure */
  const gather = () => {
    gathered = true;
    const roots = new Set(k.actors.map((a) => a.root));
    const standing = new Set(onTop(k, id, size, at));
    const mine = k.actors.filter(
      (a) =>
        a.id === id ||
        desk.pressable.has(a.root) ||
        (!a.wall && standing.has(a))
    );
    const picked = new Set(mine.map((a) => a.root));
    /** Inside another rider already: it rides with that one */
    const within = (node: Object3D) => {
      for (let p = node.parent; p; p = p.parent) {
        if (picked.has(p)) {
          return true;
        }
      }
      return false;
    };
    riders = mine
      .filter((a) => !within(a.root))
      .map((actor) => ({
        actor,
        y: actor.baseY,
        fy: actor.focus.y,
        ay: actor.anchor.y,
      }));
    const [wide, thick, deep] = size;
    loose = k.root.children
      .filter(
        (node) =>
          !(node.userData.deskRide || holds(node, roots)) &&
          Math.abs(node.position.y - (at[1] + thick)) < 0.03 &&
          Math.abs(node.position.x - at[0]) < wide / 2 &&
          Math.abs(node.position.z - at[2]) < deep / 2
      )
      .map((node) => ({ node, y: node.position.y }));
  };

  const put = (h: number) => {
    if (h === height) {
      return;
    }
    height = h;
    ride.position.y = h;
    for (const r of riders) {
      r.actor.baseY = r.y + h;
      r.actor.focus.y = r.fy + h;
      r.actor.anchor.y = r.ay + h;
    }
    for (const l of loose) {
      l.node.position.y = l.y + h;
    }
  };

  /** The motor starts on the frame after the press */
  const begin = (time: number) => {
    pending = false;
    if (!gathered) {
      gather();
    }
    start = time;
    landed = false;
  };

  /** How high the top is `t` seconds after the motor started. At the top it
      sinks a hair under the load and comes back up. */
  const heightAt = (t: number) => {
    const q = smoothstep(clamp(t / RUN));
    if (!up) {
      return DESK_RISE * (1 - q);
    }
    return DESK_RISE * q - 0.007 * arc(part(t, RUN, RUN + SETTLE));
  };

  k.idles.push((time) => {
    if (pending) {
      begin(time);
    }
    if (start < 0) {
      return;
    }
    // With motion turned off the room passes no time: it is just there
    const still = k.secrets.still;
    const t = still ? RUN + SETTLE : time - start;
    if (t >= RUN && !landed) {
      // The motor stops with a soft bump
      landed = true;
      if (!still) {
        k.secrets.tell.cue("deskStop");
      }
    }
    if (t >= RUN + SETTLE) {
      start = -1;
    }
    put(heightAt(t));
  });

  return {
    ride,
    press: {
      tap: () => {
        // While the motor runs a press is only a knock
        knocking = pending || start >= 0;
        if (!knocking) {
          up = !up;
          pending = true;
        }
      },
      knocks: () => knocking,
      cue: () => {
        if (knocking) {
          return "deskKnock";
        }
        return up ? "deskUp" : "deskDown";
      },
    },
  };
}
