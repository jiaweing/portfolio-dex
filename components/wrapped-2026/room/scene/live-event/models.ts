import {
  BackSide,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  RingGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { clamp, hash, TAU } from "@/lib/math";
import { FIRE } from "../effects/embers";
import { INK, type Mats, oklch } from "../kit";
import { folded, type Paper, sheet } from "./paper";

/* ---------- What the events are made of ---------- */

export const ROCK = {
  dark: oklch(0.3, 0.03, 40),
  mid: oklch(0.4, 0.045, 48),
  light: oklch(0.52, 0.05, 58),
  hot: oklch(0.74, 0.19, 48),
};
/** Rock out in the open, lit by nothing much: paler, so it shows */
export const STONE = {
  dark: oklch(0.5, 0.03, 60),
  mid: oklch(0.64, 0.035, 70),
  light: oklch(0.78, 0.035, 80),
  hot: oklch(0.86, 0.06, 85),
};
export const SHIELD = oklch(0.86, 0.13, 205);
/** The dark of the rift and of deep space: ink with a little violet in it */
export const VOID = new Color(0.012, 0.006, 0.03);

/** A lump of folded paper rock. A hot one has faces that glow. */
export function buildRock(
  paper: Paper,
  seed: number,
  hot = false,
  inks: typeof ROCK = ROCK
) {
  const geo = new IcosahedronGeometry(1, 1);
  const pos = geo.attributes.position;
  const v = new Vector3();
  // The same corner is listed once for every face that meets there, so the
  // push is worked out from where the corner is, and they all agree
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const key =
      Math.round(v.x * 50) * 7.1 +
      Math.round(v.y * 50) * 13.3 +
      Math.round(v.z * 50) * 3.7;
    v.multiplyScalar(0.74 + 0.4 * hash(key + seed));
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  return folded(geo, paper, (_c, i) => {
    const pick = hash(i * 3.3 + seed);
    if (hot && pick > 0.78) {
      return inks.hot;
    }
    if (pick > 0.5) {
      return inks.mid;
    }
    return pick > 0.2 ? inks.dark : inks.light;
  });
}

/** A flame: three paper cones one inside the next, base at the middle and
    the point one unit down. Stretch it to make it long. */
export function buildFlame() {
  const flame = new Group();
  const layers = [
    { ink: FIRE.outer, wide: 1, long: 1 },
    { ink: FIRE.mid, wide: 0.66, long: 0.74 },
    { ink: FIRE.core, wide: 0.36, long: 0.46 },
  ].map(({ ink, wide, long }, i) => {
    const geo = new ConeGeometry(wide, long, 7, 1, true);
    geo.rotateX(Math.PI);
    geo.translate(0, -long / 2, 0);
    // Only the far wall of the outer cones is drawn, so the ones inside
    // show through from whichever side it is seen
    const cone = new Mesh(
      geo,
      new MeshBasicMaterial({ color: ink, side: i < 2 ? BackSide : DoubleSide })
    );
    cone.rotation.y = i * 0.5;
    cone.renderOrder = 2 + i;
    flame.add(cone);
    return cone;
  });
  flame.visible = false;
  return { flame, layers };
}

export type Flame = ReturnType<typeof buildFlame>;

const DOWN = new Vector3(0, -1, 0);

/** Sets a flame trailing behind something, pointing back the way it came.
    `i` is any number of its own, so no two flicker together. */
export function trail(
  tail: Flame,
  at: Vector3,
  behind: Vector3,
  wide: number,
  long: number,
  T: number,
  i: number
) {
  tail.flame.visible = true;
  tail.flame.position.copy(at);
  tail.flame.quaternion.setFromUnitVectors(DOWN, behind);
  const flick = 0.86 + 0.14 * Math.sin(T * 53 + i * 2.1);
  tail.flame.scale.set(wide, long * flick, wide);
}

/** The shield: a bubble of glass panes with their edges drawn in */
export function buildBubble() {
  const geo = new IcosahedronGeometry(1, 2);
  const fill = new MeshBasicMaterial({
    color: SHIELD,
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
    side: DoubleSide,
  });
  const edge = new LineBasicMaterial({
    color: SHIELD,
    transparent: true,
    opacity: 0.4,
  });
  const bubble = new Mesh(geo, fill);
  bubble.add(new LineSegments(new EdgesGeometry(geo, 1), edge));
  bubble.renderOrder = 4;
  bubble.visible = false;
  return { bubble, fill, edge };
}

/** A beam: a white core in a coloured sleeve, one unit long from its foot */
export function buildBeam() {
  const beam = new Group();
  const make = (wide: number, ink: Color, opacity: number, order: number) => {
    const geo = new CylinderGeometry(wide, wide, 1, 10, 1, true);
    geo.translate(0, 0.5, 0);
    const mesh = new Mesh(
      geo,
      new MeshBasicMaterial({
        color: ink,
        transparent: opacity < 1,
        opacity,
        // The solid core hides the sky behind it; the sleeves only tint it
        depthWrite: opacity >= 1,
        side: DoubleSide,
      })
    );
    mesh.renderOrder = order;
    beam.add(mesh);
  };
  make(1, INK.cyan, 0.5, 7);
  make(0.6, INK.paper3, 0.9, 8);
  make(0.3, new Color(1, 1, 1), 1, 9);
  beam.visible = false;
  return beam;
}

/** A flare: a white star cut from paper, for where a beam leaves and lands.
    It is turned to face whoever is looking. */
export function buildFlare() {
  const flare = new Group();
  const mat = new MeshBasicMaterial({ color: FIRE.core, side: DoubleSide });
  flare.add(new Mesh(teeth(0.4, 1.25, 14, 31), mat));
  flare.add(new Mesh(new CircleGeometry(0.42, 20), mat));
  flare.visible = false;
  return flare;
}

/** A ring of torn points round a hole, from `inner` out to about `outer` */
function teeth(inner: number, outer: number, n: number, seed: number) {
  const flat: number[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU;
    const a1 = ((i + 1) / n) * TAU;
    const mid = (a0 + a1) / 2 + (hash(i + seed) - 0.5) * 0.12;
    const far = inner + (outer - inner) * (0.3 + 0.7 * hash(i * 2.3 + seed));
    // Wound so the face looks out along +z, toward whoever it is turned to
    flat.push(
      Math.cos(a1) * inner,
      Math.sin(a1) * inner,
      0,
      Math.cos(a0) * inner,
      Math.sin(a0) * inner,
      0,
      Math.cos(mid) * far,
      Math.sin(mid) * far,
      0
    );
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(flat, 3));
  const uv: number[] = [];
  for (let i = 0; i < flat.length; i += 3) {
    uv.push(flat[i] / (outer * 2) + 0.5, flat[i + 1] / (outer * 2) + 0.5);
  }
  geo.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  return geo;
}

/** The rift: a hole torn in the air, facing whoever is looking */
export function buildRift(mats: Mats) {
  const rift = new Group();
  const flatInk = (ink: Color) =>
    new MeshBasicMaterial({ color: ink, side: DoubleSide });
  const add = (geo: BufferGeometry, mat: MeshBasicMaterial, order: number) => {
    const mesh = new Mesh(geo, mat);
    mesh.renderOrder = order;
    // Each layer a hair in front of the last, so none of them fight
    mesh.position.z = order * 0.012;
    rift.add(mesh);
    return mesh;
  };
  // The cracks that come first: long thin splinters from one point
  const cracks = add(teeth(0.02, 2.3, 9, 4), flatInk(VOID), 3);
  const outer = add(teeth(0.98, 1.75, 26, 11), mats.foil, 3);
  const paperEdge = add(teeth(0.98, 1.42, 34, 23), flatInk(INK.paper3), 4);
  const rim = add(new RingGeometry(0.96, 1.12, 56), mats.foil, 5);
  const hole = add(new CircleGeometry(1, 56), flatInk(VOID), 6);
  rift.visible = false;
  return { rift, cracks, outer, paperEdge, rim, hole };
}

/** The spark the room comes back out of, drawn over the dark */
export function buildSeed() {
  const seed = new Group();
  const mat = (ink: Color) =>
    new MeshBasicMaterial({
      color: ink,
      depthTest: false,
      depthWrite: false,
      transparent: true,
    });
  const dot = new Mesh(new CircleGeometry(1, 32), mat(INK.paper3));
  const halo = new Mesh(new RingGeometry(0.9, 1, 48), mat(INK.magenta));
  dot.renderOrder = 1001;
  halo.renderOrder = 1001;
  seed.add(dot, halo);
  seed.visible = false;
  return { seed, dot, halo };
}

/** A little paper rocket: the keepsake of the launch */
export function buildRocket(paper: Paper) {
  const rocket = new Group();
  const body = new CylinderGeometry(0.5, 0.56, 1.5, 8, 1);
  body.translate(0, 0.95, 0);
  rocket.add(
    folded(body, paper, (_c, i) => (i % 4 < 2 ? INK.paper3 : INK.paper2))
  );
  const nose = new ConeGeometry(0.5, 0.8, 8, 1);
  nose.translate(0, 2.1, 0);
  rocket.add(folded(nose, paper, () => INK.pink));
  const bell = new ConeGeometry(0.42, 0.4, 8, 1, true);
  bell.translate(0, 0.14, 0);
  rocket.add(folded(bell, paper, () => INK.ink2));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU;
    const fin = new BufferGeometry();
    const out = (r: number, y: number) => [Math.cos(a) * r, y, Math.sin(a) * r];
    fin.setAttribute(
      "position",
      new Float32BufferAttribute(
        [...out(0.5, 0.95), ...out(0.52, 0.22), ...out(1.05, 0)],
        3
      )
    );
    rocket.add(folded(fin, paper, () => INK.cyan));
  }
  return rocket;
}

/** A paper party hat with a bobble on top: what New Year leaves behind */
export function buildPartyHat(paper: Paper, mats: Mats) {
  const hat = new Group();
  const cone = new ConeGeometry(0.62, 1.7, 10, 1, true);
  cone.translate(0, 0.85, 0);
  // Stripes of the year's inks round it, a face at a time
  const inks = [INK.pink, INK.amber, INK.cyan, INK.lime, INK.magenta];
  hat.add(
    folded(cone, paper, (_c, i) => inks[Math.floor(i / 2) % inks.length])
  );
  const bobble = new Mesh(new IcosahedronGeometry(0.2, 0), mats.foil);
  bobble.position.y = 1.78;
  hat.add(bobble);
  return hat;
}

/** A hoop of foil with the dark still in it: what the rift leaves behind */
export function buildHoop(mats: Mats) {
  const hoop = new Group();
  hoop.add(new Mesh(new TorusGeometry(1, 0.2, 6, 20), mats.foil));
  hoop.add(
    new Mesh(
      new CircleGeometry(0.84, 20),
      new MeshBasicMaterial({ color: VOID, side: DoubleSide })
    )
  );
  return hoop;
}

/* ---------- The whale and the planet ---------- */

export const WHALE = {
  back: oklch(0.6, 0.12, 245),
  back2: oklch(0.66, 0.11, 238),
  belly: oklch(0.955, 0.032, 88),
  belly2: oklch(0.87, 0.05, 222),
  fin: oklch(0.5, 0.12, 255),
};
/** Half its length: it is seven metres of paper from nose to tail */
const WHALE_HALF = 3.5;
/** Where its eye is, from its middle, along and up */
export const WHALE_EYE = { x: 2.3, y: -0.1 };

/** The whale, nose toward +x, with a tail and fins that can flap */
export function buildWhale(paper: Paper) {
  const whale = new Group();
  const geo = new SphereGeometry(1, 14, 9);
  geo.rotateZ(-Math.PI / 2);
  const pos = geo.attributes.position;
  const v = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const back = Math.max(0, -v.x);
    const taper = 1 - 0.8 * back ** 1.3;
    const head = v.x > 0 ? 1 + 0.14 * v.x : 1;
    const x = v.x > 0 ? WHALE_HALF * v.x ** 0.72 : WHALE_HALF * v.x;
    const y = v.y * 1.2 * taper * head * (v.y < 0 ? 0.86 : 1);
    pos.setXYZ(i, x, y + 0.5 * back * back, v.z * 1.05 * taper * head);
  }
  whale.add(
    folded(geo, paper, (c, i) => {
      const low = c.y / (Math.hypot(c.y, c.z) || 1);
      if (low < -0.35 && c.x > -1.7) {
        // The pleats under its chin, in two papers
        return Math.round(Math.abs(c.z) * 5) % 2 === 0
          ? WHALE.belly
          : WHALE.belly2;
      }
      return i % 3 === 0 ? WHALE.back2 : WHALE.back;
    })
  );
  const fin = () => WHALE.fin;

  const tail = new Group();
  tail.position.set(-3.38, 0.5, 0);
  tail.add(
    folded(
      sheet(
        [
          [0.4, 0, 0],
          [-1.3, 0.14, 1.5],
          [-0.55, 0, 0],
          [-1.3, 0.14, -1.5],
          [-0.2, 0.09, 0.8],
          [-0.2, 0.09, -0.8],
        ],
        [
          [0, 4, 2],
          [4, 1, 2],
          [0, 2, 5],
          [5, 2, 3],
        ]
      ),
      paper,
      fin
    )
  );
  whale.add(tail);

  const fins = [1, -1].map((side) => {
    const g = new Group();
    g.position.set(1.3, -0.6, 0.78 * side);
    g.add(
      folded(
        sheet(
          [
            [0.4, 0, 0],
            [-0.4, 0, 0],
            [-1, -0.6, 1.3 * side],
            [0, -0.14, 0.7 * side],
          ],
          [
            [0, 3, 1],
            [1, 3, 2],
            [0, 2, 3],
          ]
        ),
        paper,
        fin
      )
    );
    whale.add(g);
    return g;
  });

  whale.add(
    folded(
      sheet(
        [
          [-0.85, 0.93, 0],
          [-1.55, 0.86, 0],
          [-1.6, 1.32, 0],
        ],
        [[0, 1, 2]]
      ),
      paper,
      fin
    )
  );

  const eyes: Mesh[] = [];
  for (const side of [1, -1]) {
    const eye = new Mesh(new SphereGeometry(0.15, 12, 8), paper.ink);
    eye.position.set(WHALE_EYE.x, WHALE_EYE.y, 0.86 * side);
    eye.scale.z = 0.5;
    const glint = new Mesh(new SphereGeometry(0.05, 8, 6), paper.white);
    glint.position.set(WHALE_EYE.x + 0.06, WHALE_EYE.y + 0.06, 0.94 * side);
    whale.add(eye, glint);
    eyes.push(eye, glint);
  }
  return { whale, tail, fins, eyes };
}

/** A paper planet with a ring and one small moon */
export function buildPlanet(paper: Paper) {
  const planet = new Group();
  const spin = new Group();
  const bands = [INK.amber, INK.paper2, INK.amber, INK.pink, INK.paper2];
  spin.add(
    folded(new IcosahedronGeometry(1, 2), paper, (c) => {
      const band = Math.floor(((c.y + 1) / 2) * bands.length * 0.999);
      return bands[clamp(band, 0, bands.length - 1)];
    })
  );
  const ring = new RingGeometry(1.45, 2.15, 30, 1);
  ring.rotateX(-Math.PI / 2);
  spin.add(
    folded(ring, paper, (_c, i) =>
      Math.floor(i / 2) % 3 === 0 ? INK.cyan : INK.paper3
    )
  );
  const moon = folded(new IcosahedronGeometry(0.28, 1), paper, () => INK.cyan);
  moon.position.set(2.9, 0.35, 0);
  spin.add(moon);
  planet.add(spin);
  planet.rotation.set(0.34, 0, 0.4);
  return { planet, spin };
}
