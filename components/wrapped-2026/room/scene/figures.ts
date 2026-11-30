import {
  BoxGeometry,
  EqualStencilFunc,
  type Material,
  Mesh,
  type Object3D,
  Vector3,
} from "three";
import { mulberry32 } from "@/lib/random";
import { MALM, MALM_Z } from "./builders/cabinets";
import { turned } from "./builders/util";
import { figure } from "./figures/body";
import { type Figure, HIDES } from "./figures/hides";
import { GOLD, GOLD_DEEP, GOLD_LOOK, LOOK } from "./figures/look";
import { beacon, repaint, vinyl } from "./figures/paint";
import { lathe } from "./figures/parts";
import { slouch, visitSeed } from "./figures/pose";
import { type Mats, weld } from "./kit";

/* Ten little vinyl figures of Jia Wei, hidden all round the room, and a gold
   one for whoever finds them all. They are his own character, the one on
   his stream background, made as a soft chibi collectible: a big smooth
   head about as tall as the body, glossy black hair swept from a side
   parting into big locks over the forehead, thick charcoal glasses with
   rounded square lenses, big brown eyes, a wide open smile, a black tee,
   roomy khaki cargo trousers and chunky white trainers.

   Everything is round: spheres, capsules, lathed shells and a few soft
   boxes, cut finely enough to read smooth up close. The figures get their
   own glossy vinyl paint instead of the room's stepped print shading, so
   they read as a toy sat in the room. Each is welded on its own, so it can
   pop and vanish when found. */

export function buildFigures(
  root: Object3D,
  /** The walls by letter, for the figures that hang on one */
  walls: Partial<Record<string, Object3D>>,
  mats: Mats,
  reveal: boolean
) {
  const paint = vinyl(false);
  // The one outdoors is drawn the way the estate is: after the glass, and
  // only on the pixels the glass covers (outside.ts)
  const through = new Map<Material, Material>();
  const outdoors = (holder: Object3D) => {
    holder.traverse((child) => {
      const mesh = child as Mesh;
      if (!(mesh.isMesh && mesh.userData.fig)) {
        return;
      }
      const inside = mesh.material as Material;
      let mat = through.get(inside);
      if (!mat) {
        mat = inside.clone();
        mat.stencilWrite = true;
        mat.stencilRef = 1;
        mat.stencilFunc = EqualStencilFunc;
        through.set(inside, mat);
      }
      mesh.material = mat;
      mesh.renderOrder = 44;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
    });
  };
  // Each visit they are found in new, relaxed poses
  const rand = mulberry32(visitSeed());
  const figures: Figure[] = HIDES.map((h) => {
    const way = h.ways[Math.floor(rand() * h.ways.length)];
    const lax = slouch(way, rand, h.swing);
    const sit = way.pose !== "stand";
    const holder = turned(walls[h.on] ?? root, h.at, h.turn + lax.yaw);
    const body = figure(holder, LOOK, way.pose, h.prop, lax);
    body.rotation.set(lax.pitch, 0, lax.roll);
    body.position.y = lax.lift;
    weld(holder, mats);
    repaint(holder, mats, paint);
    if (h.outside) {
      outdoors(holder);
    }
    body.updateMatrix();
    // A press only needs to land near it: a box a good deal bigger than it,
    // leaning or lying with it
    const hit = new Mesh(new BoxGeometry(0.11, 0.17, 0.11));
    hit.position.set(0, 0.07, 0);
    hit.layers.set(2);
    hit.userData.figure = h.id;
    body.add(hit);
    if (reveal) {
      beacon(holder);
    }
    return {
      id: h.id,
      spot: h.spot,
      node: holder,
      hit,
      // The face and the tummy, carried through its lean into the holder
      sights: [
        new Vector3(0, sit ? 0.076 : 0.105, 0.03),
        new Vector3(0, sit ? 0.03 : 0.05, 0.018),
      ].map((v) => v.applyMatrix4(body.matrix)),
      outside: h.outside ? new Vector3(...h.at) : undefined,
    };
  });

  // The prize: a gold one on a little plinth, on the front corner of the
  // MALM, looking into the room. Hidden until every figure is found.
  const gold = turned(
    root,
    [0.37, MALM.h, MALM_Z - 0.28],
    0.9 + (rand() * 2 - 1) * 0.45
  );
  lathe(
    gold,
    GOLD_DEEP,
    [
      [0, 0],
      [0.054, 0],
      [0.056, 0.003],
      [0.052, 0.02],
      [0.049, 0.022],
      [0, 0.022],
    ],
    [0, 0, 0]
  );
  lathe(
    gold,
    GOLD,
    [
      [0, 0.021],
      [0.049, 0.021],
      [0.05, 0.025],
      [0.047, 0.028],
      [0, 0.028],
    ],
    [0, 0, 0]
  );
  // The prize keeps standing and waving on its plinth, but in its own slouch
  const statue = figure(
    gold,
    GOLD_LOOK,
    "stand",
    "wave",
    slouch({ pose: "stand" }, rand, 0)
  );
  statue.position.y = 0.028;
  statue.scale.setScalar(1.35);
  weld(gold, mats);
  repaint(gold, mats, vinyl(true));
  gold.visible = false;

  return { figures, gold };
}
