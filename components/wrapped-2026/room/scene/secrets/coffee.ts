import {
  CatmullRomCurve3,
  type Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { easeOutCubic, hash } from "@/lib/math";
import { C, type Kit } from "../builders/base";
import { STEM } from "../builders/flowers";
import { group, part, plain } from "../builders/util";
import { ball, INK, oklch, shape, type V3 } from "../kit";
import { ownLight } from "../lights-out";
import { arc, easeBack } from "../motion";
import { pair } from "./hub";

/* Two things to do with the cup on the desk, each a press on the cup and
   then a press on something else while it is still in your hand.
   On the plant: it has never had coffee before. Three new vines run down
   the wall and it comes into flower, and it stays that way.
   On the keyboard: sparks, the two monitors tear, and the code screen
   gives up for a few seconds. */

/** Seconds the cup stays in hand */
const HELD = 10;
const SHELF = 2.24;

export function buildCoffee(k: Kit) {
  grown(k);
  spilled(k);
}

function grown(k: Kit) {
  const hub = k.secrets;
  const plant = k.refs.plant;
  if (!plant) {
    return;
  }
  // Hung from the top of the shelf, so it grows downward from there
  const more = group(plant, [0, SHELF, 0], true);
  const greens = [C.leaf, oklch(0.6, 0.14, 152), oklch(0.78, 0.15, 132)];
  const vines: V3[][] = [
    [
      [0.2, 0.1, 1.15],
      [0.285, 0.07, 1.13],
      [0.31, -0.1, 1.11],
      [0.303, -0.36, 1.09],
      [0.31, -0.62, 1.11],
      [0.3, -0.88, 1.08],
      [0.306, -1.08, 1.1],
    ],
    [
      [0.2, 0.1, 1.2],
      [0.29, 0.06, 1.25],
      [0.312, -0.16, 1.27],
      [0.304, -0.46, 1.29],
      [0.31, -0.72, 1.26],
      [0.302, -0.95, 1.285],
    ],
    [
      [0.15, 0.1, 1.23],
      [0.16, 0.06, 1.3],
      [0.172, -0.12, 1.345],
      [0.16, -0.42, 1.36],
      [0.17, -0.66, 1.335],
    ],
  ];
  const blooms: { node: ReturnType<typeof group>; wait: number }[] = [];
  const petals = [INK.pink, INK.amber, C.red, INK.magenta];
  vines.forEach((points, v) => {
    const path = new CatmullRomCurve3(points.map((q) => new Vector3(...q)));
    shape(more, new TubeGeometry(path, 40, 0.0045, 6, false), STEM, [0, 0, 0]);
    const n = points.length * 3;
    for (let i = 2; i < n; i++) {
      const at = path.getPoint(i / n);
      const side = i % 2 ? 1 : -1;
      if (i % 5 === 3) {
        // A flower: five petals round a yellow middle, facing the room
        const bloom = group(more, [at.x + 0.014, at.y, at.z], true);
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          ball(
            bloom,
            petals[(v + i) % petals.length],
            0.017,
            [0, Math.sin(a) * 0.02, Math.cos(a) * 0.02],
            { squash: [0.5, 1, 1] }
          );
        }
        ball(bloom, C.yellow, 0.012, [0.006, 0, 0]);
        blooms.push({ node: bloom, wait: (i / n) * 0.8 + v * 0.1 });
      } else {
        ball(
          more,
          greens[(i + v) % 3],
          0.025,
          [at.x + 0.008, at.y - 0.012, at.z + side * 0.022],
          { squash: [0.3, 1, 0.8] }
        ).rotation.x = side * 0.5;
      }
    }
  });

  /** `q` of the way grown, 0 to 1 */
  const grow = (q: number) => {
    more.visible = q > 0;
    more.scale.y = Math.max(0.001, easeOutCubic(part(q, 0, 0.7)));
    for (const { node, wait } of blooms) {
      const open = part(q, 0.45 + wait * 0.35, 0.65 + wait * 0.35);
      node.scale.setScalar(Math.max(0.001, easeBack(open)));
    }
  };
  let placed = false;
  let at = -1;
  pair(hub, "mug", "plant", HELD, () => {
    if (at >= 0) {
      // Growing as it is
      return;
    }
    if (hub.had.has("grow")) {
      // Already grown: it only gets told again
      hub.found("grow");
      return;
    }
    if (hub.still) {
      grow(1);
      hub.found("grow");
      return;
    }
    at = hub.time;
    hub.tell.cue("grow");
  });
  k.idles.push((time) => {
    if (!placed) {
      placed = true;
      grow(hub.had.has("grow") ? 1 : 0);
    }
    if (at < 0) {
      return;
    }
    const q = part(time - at, 0.2, 3.2);
    grow(q);
    if (q >= 1) {
      at = -1;
      hub.found("grow");
    }
  });
}

function spilled(k: Kit) {
  const hub = k.secrets;
  const { root, screens } = k;
  const LENGTH = 3.6;
  // Sparks: as bright with the lights off as on
  const mats = [INK.amber, INK.cyan, INK.paper3].map((color) => {
    const mat = new MeshBasicMaterial({ color });
    ownLight(mat);
    return mat;
  });
  const geo = new SphereGeometry(0.016, 8, 6);
  const sparks: { mesh: Mesh; a: number; far: number; high: number }[] =
    Array.from({ length: 14 }, (_, i) => {
      const mesh = plain(root, geo, mats[i % mats.length], [0, 0, 0]);
      mesh.visible = false;
      return {
        mesh,
        a: hash(i * 2.3) * Math.PI * 2,
        far: 0.12 + 0.2 * hash(i * 5.1),
        high: 0.18 + 0.26 * hash(i * 9.7),
      };
    });
  const from = new Vector3();
  let at = -1;
  let torn = -1;
  let crashed = false;

  pair(hub, "mug", "keyboard", HELD, () => {
    if (at >= 0) {
      return;
    }
    if (hub.still) {
      hub.found("spill");
      return;
    }
    const keys = k.actors.find((a) => a.id === "keyboard");
    if (!keys) {
      return;
    }
    from.copy(keys.focus);
    at = hub.time;
    hub.tell.cue("zap");
  });

  /** Three bursts of sparks, each smaller than the last */
  const spark = (t: number) => {
    sparks.forEach((s, i) => {
      const burst = (i % 3) * 0.5;
      const q = part(t, burst, burst + 0.7);
      s.mesh.visible = q > 0 && q < 1;
      s.mesh.position.set(
        from.x + Math.cos(s.a) * s.far * q,
        from.y + arc(q) * s.high,
        from.z + Math.sin(s.a) * s.far * q
      );
      s.mesh.scale.setScalar(1.3 - q);
    });
  };
  /** The screens: torn while it lasts, in a new way a few times a second,
      and the code screen down until just before the end */
  const tear = (t: number) => {
    const seed = Math.floor(t * 9);
    if (seed !== torn) {
      torn = seed;
      screens.glitch(1 - part(t, 2.2, LENGTH), seed);
    }
    const down = t < LENGTH - 0.5;
    if (down !== crashed) {
      crashed = down;
      screens.code.draw(down ? -1 : 1);
    }
  };
  const mend = () => {
    hub.found("spill");
    for (const s of sparks) {
      s.mesh.visible = false;
    }
    screens.glitch(0, 0);
    screens.code.draw(1);
    crashed = false;
    torn = -1;
    at = -1;
  };

  k.idles.push((time) => {
    if (at < 0) {
      return;
    }
    const t = time - at;
    if (t >= LENGTH) {
      mend();
      return;
    }
    spark(t);
    tear(t);
  });
}
