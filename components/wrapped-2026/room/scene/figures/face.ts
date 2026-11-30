import {
  CatmullRomCurve3,
  ExtrudeGeometry,
  type Object3D,
  Path,
  Quaternion,
  Shape,
  ShapeGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { clamp, smoothstep } from "@/lib/math";
import { shape } from "../kit";
import { roundRect } from "../soft";
import {
  DZ,
  decal,
  disc,
  faceNormal,
  headNormal,
  onFace,
  onHead,
} from "./head-shape";
import { GOLD_LOOK, type Look } from "./look";
import { orb } from "./parts";

const EYE_Y = -0.0015;
const EYE_X = 0.0138;

/** Big eyes: a dark rim, the white, a brown iris, the pupil and a shine */
export function eyes(head: Object3D, look: Look) {
  for (const side of [-1, 1]) {
    const x = side * EYE_X;
    decal(head, disc(0.0086), look.lid, [x, EYE_Y], 0.0003, {
      squash: [0.95, 1.08],
    });
    decal(head, disc(0.0077), look.white, [x, EYE_Y - 0.0002], 0.0006, {
      squash: [0.95, 1.08],
    });
    // Looking a touch toward +x, the way the reference glances
    const ix = x + 0.0009;
    decal(head, disc(0.0062), look.iris, [ix, EYE_Y - 0.0006], 0.0009, {
      squash: [0.96, 1.08],
    });
    decal(head, disc(0.0034), look.pupil, [ix, EYE_Y - 0.0006], 0.0012);
    if (look !== GOLD_LOOK) {
      decal(
        head,
        disc(0.0017),
        look.white,
        [ix + 0.0021, EYE_Y + 0.0024],
        0.0015,
        {
          glow: true,
        }
      );
      decal(
        head,
        disc(0.0008),
        look.white,
        [ix - 0.0022, EYE_Y - 0.0028],
        0.0015,
        {
          glow: true,
        }
      );
    }
    // A slight brow, half under the fringe
    decal(
      head,
      new ShapeGeometry(roundRect(0.0095, 0.0024, 0.0012, new Shape()), 6),
      look.hair,
      [x + side * 0.0004, 0.0142],
      0.0005,
      { turn: side * -0.12 }
    );
  }
}

/** The wide open smile, a little off to one side and lifted at that end:
    dark inside, a line of top teeth and the tongue */
export function mouth(head: Object3D, look: Look) {
  const hw = 0.0088;
  const top = (s: number) => {
    // The upper lip: corners up, a gentle dip in the middle
    const x = -hw + 2 * hw * s;
    const y = 0.0012 + 0.0012 * (2 * s - 1) ** 2 + 0.0008 * s;
    return new Vector2(x, y);
  };
  const lip = new Shape();
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const p = top(i / n);
    if (i === 0) {
      lip.moveTo(p.x, p.y);
    } else {
      lip.lineTo(p.x, p.y);
    }
  }
  lip.bezierCurveTo(hw * 0.75, -0.0088, -hw * 0.75, -0.0088, -hw, top(0).y);
  const at: [number, number] = [0.0028, -0.0158];
  const turn = 0.1;
  decal(head, new ShapeGeometry(lip, 12), look.mouth, at, 0.0005, { turn });

  const teeth = new Shape();
  const from = 0.12;
  const to = 0.9;
  for (let i = 0; i <= n; i++) {
    const p = top(from + ((to - from) * i) / n);
    if (i === 0) {
      teeth.moveTo(p.x, p.y - 0.0003);
    } else {
      teeth.lineTo(p.x, p.y - 0.0003);
    }
  }
  for (let i = n; i >= 0; i--) {
    const s = from + ((to - from) * i) / n;
    const p = top(s);
    const drop = 0.0024 * Math.sin(Math.PI * ((s - from) / (to - from))) ** 0.4;
    teeth.lineTo(p.x, p.y - 0.0003 - drop);
  }
  decal(head, new ShapeGeometry(teeth, 6), look.teeth, at, 0.0008, { turn });

  const tongue = new Shape();
  tongue.absellipse(0.0006, -0.0047, 0.0046, 0.0018, 0, Math.PI * 2, false, 0);
  decal(head, new ShapeGeometry(tongue, 16), look.tongue, at, 0.0008, {
    turn,
  });
}

/** Thick charcoal glasses: rounded square rims, a bridge on the nose and
    arms back to the ears */
export function glasses(head: Object3D, look: Look) {
  const w = 0.0218;
  const h = 0.0178;
  const t = 0.0027;
  const rim = roundRect(w, h, 0.0062, new Shape());
  rim.holes.push(roundRect(w - 2 * t, h - 2 * t, 0.0062 - t * 0.6, new Path()));
  const geo = new ExtrudeGeometry(rim, {
    depth: 0.0016,
    bevelEnabled: true,
    bevelThickness: 0.0006,
    bevelSize: 0.0006,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geo.translate(0, 0, -0.0008);
  const lift = 0.0042;
  const n = new Vector3();
  const z = new Vector3(0, 0, 1);
  for (const side of [-1, 1]) {
    const x = side * EYE_X;
    const at = onFace(x, EYE_Y);
    faceNormal(x, EYE_Y, n);
    at.addScaledVector(n, lift);
    const lens = shape(head, side === 1 ? geo : geo.clone(), look.frames, [
      at.x,
      at.y,
      at.z,
    ]);
    lens.quaternion.copy(new Quaternion().setFromUnitVectors(z, n));

    // The arm: from the outer edge of the rim it bends straight back onto
    // the skin, wraps round the side of the head hugging it, rises over the
    // root of the ear and tucks in under the hair behind it. From three
    // quarters the far one goes behind the head instead of across the cheek.
    const ey = EYE_Y + 0.003;
    const edgeX = EYE_X + w / 2 - 0.0008;
    const from = Math.atan2(edgeX, onFace(edgeX, ey).z / DZ);
    const to = 1.86;
    const pts: Vector3[] = [];
    const steps = 24;
    const nrm = new Vector3();
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const theta = from + (to - from) * t;
      // Up over the ear in the last stretch, on a smoothstep written out so
      // every point lands exactly where it always has
      const rise = clamp((t - 0.3) / 0.45);
      const y = ey + (0.0046 - ey) * rise * rise * (3 - 2 * rise);
      // Off the face at the rim, onto the skin within the first third
      const off = 0.0008 + (lift - 0.0014) * (1 - smoothstep(t / 0.32));
      const p = onHead(side * theta, y);
      p.addScaledVector(headNormal(side * theta, y, nrm), off);
      pts.push(p);
    }
    shape(
      head,
      new TubeGeometry(new CatmullRomCurve3(pts), 48, 0.001, 10, false),
      look.frames,
      [0, 0, 0]
    );
    // A rounded hinge where the arm meets the rim
    orb(head, look.frames, 0.0014, [pts[0].x, pts[0].y, pts[0].z]);
  }
  // The bridge, arched over the nose
  const bridge = shape(
    head,
    new TorusGeometry(0.0034, 0.0012, 8, 16, Math.PI),
    look.frames,
    [0, 0, 0]
  );
  const b = onFace(0, EYE_Y + 0.0012);
  b.addScaledVector(faceNormal(0, EYE_Y + 0.0012), lift + 0.0004);
  bridge.position.copy(b);
}
