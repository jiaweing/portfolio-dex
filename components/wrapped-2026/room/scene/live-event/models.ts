import {
  Group,
  IcosahedronGeometry,
  Mesh,
  RingGeometry,
  SphereGeometry,
  Vector3,
} from "three";
import { clamp } from "@/lib/math";
import { INK, oklch } from "../kit";
import { folded, type Paper, sheet } from "./paper";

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

  for (const side of [1, -1]) {
    const eye = new Mesh(new SphereGeometry(0.15, 12, 8), paper.ink);
    eye.position.set(WHALE_EYE.x, WHALE_EYE.y, 0.86 * side);
    eye.scale.z = 0.5;
    const glint = new Mesh(new SphereGeometry(0.05, 8, 6), paper.white);
    glint.position.set(WHALE_EYE.x + 0.06, WHALE_EYE.y + 0.06, 0.94 * side);
    whale.add(eye, glint);
  }
  return { whale, tail, fins };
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
