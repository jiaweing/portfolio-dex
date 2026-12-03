import {
  Color,
  type Material,
  type Mesh,
  MeshBasicMaterial,
  type Object3D,
  type Texture,
} from "three";
import { clamp, lerp } from "@/lib/math";
import { isWash } from "./builders/wash";
import { litOf, outsideSeen, type Power, unlit } from "./power";

/* Lights off, for everything in the room that shines by itself. Screens,
   neon, LED strips, light bars and the little lights on the gear are all
   drawn lit by nothing, so the real lights going out leaves them glowing.
   This finds every one of them once the room is built and turns each down,
   by the kind of thing it is and what it answers to. A part of one of the
   room's lights (its material marked `fixture`, as the ceiling strip and
   the neons are) goes with that light alone. Screens, the light bars and
   the LEDs on the gear go only with lights out, when every light is off.
   Prints go with how lit the room is.

   - a lamp (the strips, the neon, the light bars, every LED) goes out, to a
     dark bulb at night and to unlit glass and plastic by day, grey either
     way: an unlit lamp has no colour of its own. A lamp drawn with a
     rainbow picture (the foil of the ceiling strip) drops the picture too,
     halfway out, so what is left is a plain diffuser;
   - a screen goes to sleep, down to a faint glow;
   - a print (a photo, a sign, a logo) is only as bright as the light that
     comes in from outside;
   - a wash, the light a screen throws onto a surface, fades with the
     screens;
   - a spill, the light a lamp throws onto a surface, goes out with it.

   The things themselves keep moving their own colours as they always have;
   this lays the dimming over whatever they set each frame. Whatever has to
   stay as it is (the view through the window and the door, the wood in the
   wardrobe, the switch's own little light) is marked `outside` on its node
   or `ownLight` on its material, and left alone. */

type Kind = "lamp" | "screen" | "print" | "wash" | "spill";

/** How bright a screen stays with the lights off: asleep, a faint glow.
    Colours here are linear light, so this looks about a seventh as bright. */
const SCREEN_SOFT = 0.02;
/** A wash stays at this share of itself, like the screens that throw it */
const WASH_SOFT = 0.02;
/** A print in a dark room is never quite black */
const PRINT_FLOOR = 0.012;

interface Held {
  mat: MeshBasicMaterial;
  kind: Kind;
  /** What the thing itself last set, and what this last wrote over it */
  base: Color;
  wrote: Color;
  baseOpacity: number;
  wroteOpacity: number;
  /** A lamp's rainbow picture, put aside while it is out */
  picture: Texture | null;
  /** The room light it is part of, if any */
  fixture: string | null;
}

/** Marks a material as part of one of the room's lights (power.ts), so it
    goes on and off with that light alone */
export const partOf = (mat: Material, fixture: string) => {
  mat.userData.fixture = fixture;
};

/** Marks a node whose whole subtree is outside the room, so lights off
    leaves it alone */
export const outdoors = (node: Object3D) => {
  node.userData.outside = true;
};

/** Marks a material that does its own lights off */
export const ownLight = (mat: Material) => {
  mat.userData.ownLight = true;
};

function kindOf(
  mat: MeshBasicMaterial,
  screens: ReadonlySet<Texture>,
  lamps: ReadonlySet<Texture>
): Kind {
  const set = mat.userData.light as Kind | undefined;
  if (set) {
    return set;
  }
  if (isWash(mat)) {
    return "wash";
  }
  const map = mat.map;
  if (!map || lamps.has(map)) {
    return "lamp";
  }
  return screens.has(map) ? "screen" : "print";
}

export function lightsOut(
  root: Object3D,
  power: Power,
  o: {
    /** The pictures that are screens, lit from inside */
    screens: ReadonlySet<Texture>;
    /** The pictures that are lights themselves: the foil, the neon */
    lamps: ReadonlySet<Texture>;
    /** Of those, the ones that are only colour, with no shape to keep: an
        unlit lamp drops them */
    colourOnly: ReadonlySet<Texture>;
    /** A secret may bring the lamps up for a while, 0 to 1, lights off or
        not: the dance does */
    lift: () => number;
  }
) {
  const held: Held[] = [];
  const seen = new Set<Material>();
  const walk = (node: Object3D) => {
    if (node.userData.outside) {
      return;
    }
    const mesh = node as Mesh;
    const mat = mesh.material;
    if (
      mesh.isMesh &&
      // Only what is drawn: the boxes that take presses are on their own
      // layer and never seen
      mesh.layers.isEnabled(0) &&
      mat instanceof MeshBasicMaterial &&
      !seen.has(mat) &&
      !mat.userData.ownLight
    ) {
      seen.add(mat);
      held.push({
        mat,
        kind: kindOf(mat, o.screens, o.lamps),
        base: mat.color.clone(),
        wrote: mat.color.clone(),
        baseOpacity: mat.opacity,
        wroteOpacity: mat.opacity,
        picture: null,
        fixture: (mat.userData.fixture as string | undefined) ?? null,
      });
    }
    for (const child of node.children) {
      walk(child);
    }
  };
  walk(root);

  const off: Record<Kind, number> = {
    lamp: 0,
    screen: SCREEN_SOFT,
    print: 0,
    wash: WASH_SOFT,
    spill: 0,
  };
  /** All the way on last frame, with nothing left to put back */
  let settled = true;
  const grey = new Color();

  /** A lamp's colour-only picture goes while it is mostly out, and comes
      back as it comes on */
  const picture = (h: Held, out: boolean) => {
    const map = h.mat.map;
    if (out && map && o.colourOnly.has(map)) {
      h.picture = map;
      h.mat.map = null;
      h.mat.needsUpdate = true;
    } else if (!out && h.picture) {
      h.mat.map = h.picture;
      h.picture = null;
      h.mat.needsUpdate = true;
    }
  };

  /** How far on a thing is: its own light's, the room's, or out of lights
      out, with a secret's lift over all of them */
  const levelOf = (h: Held, lift: number, room: number, awake: number) => {
    if (h.fixture) {
      return Math.max(litOf(power, h.fixture), lift);
    }
    return h.kind === "print" ? room : awake;
  };

  /** Out, a lamp is grey glass or plastic, as bright as the room lets it
      be; on, its own colour */
  const dimLamp = (h: Held, on: number) => {
    picture(h, on < 0.5);
    if (!h.mat.color.equals(h.wrote)) {
      h.base.copy(h.mat.color);
    }
    grey.setScalar(off.lamp);
    h.wrote.copy(settled ? h.base : grey.lerp(h.base, on));
    h.mat.color.copy(h.wrote);
  };

  /** A wash is a see-through layer: it fades, it does not go grey */
  const fade = (h: Held, f: number) => {
    if (h.mat.opacity !== h.wroteOpacity) {
      h.baseOpacity = h.mat.opacity;
    }
    h.wroteOpacity = h.baseOpacity * f;
    h.mat.opacity = h.wroteOpacity;
  };

  /** A screen or a print: darker, in its own colours */
  const darken = (h: Held, f: number) => {
    if (!h.mat.color.equals(h.wrote)) {
      h.base.copy(h.mat.color);
    }
    h.wrote.copy(h.base).multiplyScalar(f);
    h.mat.color.copy(h.wrote);
  };

  /** Each thing turned down its own way, `on` of the way on */
  const turnDown = (h: Held, on: number) => {
    if (h.kind === "lamp") {
      dimLamp(h, on);
      return;
    }
    const f = settled ? 1 : lerp(off[h.kind], 1, on);
    if (h.kind === "wash" || h.kind === "spill") {
      fade(h, f);
    } else {
      darken(h, f);
    }
  };

  /** The least on anything is: all the way, and there is nothing to do */
  const leastOn = (lift: number, room: number, awake: number) => {
    let least = Math.min(room, awake);
    for (const f of power.fixtures.values()) {
      least = Math.min(least, Math.max(f.lit, lift));
    }
    return least;
  };

  return () => {
    const lift = clamp(o.lift());
    const room = Math.max(power.lit, lift);
    const awake = Math.max(power.awake, lift);
    const full = leastOn(lift, room, awake) > 0.999;
    if (full && settled) {
      return;
    }
    settled = full;
    off.lamp = unlit(power);
    off.print = lerp(PRINT_FLOOR, 1, outsideSeen(power));
    for (const h of held) {
      turnDown(h, levelOf(h, lift, room, awake));
    }
  };
}
