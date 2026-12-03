import { type Object3D, PlaneGeometry } from "three";
import { lerp } from "@/lib/math";
import { loadItem, saveItem } from "@/lib/storage";
import { ball, box, cyl, INK, oklch, shape } from "../kit";
import { approach } from "../motion";
import { shade } from "../shade";
import { C, type Kit, TURN, WINDOW } from "./base";
import { group, picture } from "./util";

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
  // Behind the fabric, toward the glass, a shade the size of it: the fabric
  // shows one face, to the room, so by itself it would let all the light
  // through the window (core/window-light.ts) past it when shut
  shade(g, w, h, [(side * w) / 2, 0.18 + h / 2, -0.05]);
  // The heading tape along the top
  box(g, oklch(0.4, 0.03, 165), [w, 0.06, 0.03], [(side * w) / 2, 2.38, 0]);
  return g;
}

const STORE_CURTAINS = "u26-room-curtains";

/** The visitor's own choice, open or shut, from an earlier visit */
function savedCurtains() {
  const saved = loadItem(STORE_CURTAINS);
  return saved === "open" || saved === "shut" ? saved === "open" : undefined;
}

/* The window wall: the curtained window behind the second desk, the air
   conditioner, and the high shelf over the main desk */
export function buildWindowWall(k: Kit) {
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
  /** Tells the room's light where they are heading: shut, they keep the
      outside out but for a sliver through the gap (core/light.ts) */
  const tell = () => {
    k.power.open = held ?? open;
  };
  tell();
  const hang = () => {
    left.scale.x = lerp(1, tightL, drawn);
    right.scale.x = lerp(1, tightR, drawn);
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
    drawn = approach(drawn, want, dt, 3.4);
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
      tell();
      saveItem(STORE_CURTAINS, open ? "open" : "shut");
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
    swung = approach(swung, want, dt, 2.6);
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
      tell();
    },
  };
}
