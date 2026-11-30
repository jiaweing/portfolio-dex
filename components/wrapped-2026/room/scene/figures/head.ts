import type { Object3D } from "three";
import { group } from "../builders/util";
import type { V3 } from "../kit";
import { eyes, glasses, mouth } from "./face";
import { hairCap, LOCKS, lock } from "./hair";
import { DZ, H, onFace, rAt } from "./head-shape";
import type { Look } from "./look";
import { lathe, orb } from "./parts";

/* ---------- The head, put together ---------- */

export function head(parent: Object3D, look: Look, at: V3) {
  const g = group(parent, at);
  const prof: [number, number][] = [];
  const n = 36;
  for (let i = 0; i <= n; i++) {
    const phi = Math.PI - (i / n) * Math.PI;
    const y = H * Math.cos(phi);
    prof.push([Math.max(0.000_01, rAt(y)), y]);
  }
  prof[0][0] = 0;
  prof[n][0] = 0;
  lathe(g, look.skin, prof, [0, 0, 0], DZ);

  // Small ears, with a hint of shade inside
  for (const side of [-1, 1]) {
    const y = -0.0035;
    const x = side * (rAt(y) - 0.0006);
    orb(g, look.skin, 0.0074, [x, y, -0.003], [0.55, 1, 0.78]);
    orb(
      g,
      look.skinShade,
      0.0042,
      [x + side * 0.0028, y, -0.0022],
      [0.3, 0.9, 0.7]
    );
  }
  // A small round nose
  const nose = onFace(0.0006, -0.0086);
  orb(
    g,
    look.skin,
    0.0043,
    [nose.x, nose.y, nose.z - 0.0018],
    [1.15, 0.88, 0.8]
  );

  eyes(g, look);
  mouth(g, look);
  glasses(g, look);
  // The hair is welded apart, for its own softer gloss
  const hair = group(g, [0, 0, 0], true);
  hair.userData.hair = true;
  hairCap(hair, look);
  for (const l of LOCKS) {
    lock(hair, look, l);
  }
  return g;
}
