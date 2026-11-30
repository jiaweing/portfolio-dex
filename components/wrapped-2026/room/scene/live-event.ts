import {
  Box3,
  BufferGeometry,
  type Color,
  DoubleSide,
  EdgesGeometry,
  Euler,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  type Object3D,
  OctahedronGeometry,
  Quaternion,
  RingGeometry,
  type Scene,
  SphereGeometry,
  Vector3,
} from "three";
import type { LiveName, LiveStep } from "../live";
import type { SkyPhase } from "../season";
import { type Actor, HOME_AZ, WINDOW } from "./build";
import { easeInOut, INK, type Mats, oklch } from "./kit";
import type { Screens, SkyGuest } from "./screens";
import { SKY_H, SKY_W } from "./sky";

/* The live events: now and then, for someone who has left the room open a
   good while, something happens once and is gone.

   - whale: a giant folded-paper whale swims past behind the room, slows to
     look in through the window, and blows confetti on its way out.
   - float: gravity lets go. Everything that is not fixed to a wall lifts
     off, turns over slowly, and settles back where it was.
   - drift: the monitors lose their picture and the whole room slips out
     among the stars, past a paper planet, and finds its way back.

   Each starts with a few seconds of warning (the lights dip, the monitors
   tear), takes the camera for about half a minute, and then hands it back
   with everything exactly where it was. Nothing here is made until the first
   event plays or a souvenir has to be shown. */

/** What an event asks of the room's light and camera this frame */
export interface LiveFx {
  /** Multiplies the daylight: under 1 while something blocks it */
  light: number;
  /** 0 to 1 to force day or night, or null to leave the visitor's own */
  night: number | null;
  /** Extra from the coloured strip lights */
  glow: number;
  /** How quickly the camera follows: slow, so it glides */
  pace: number;
}

export interface LiveStage {
  scene: Scene;
  /** The whole room, which the drift tips about its middle */
  root: Object3D;
  /** The window wall, for the souvenirs on the air conditioner */
  north: Object3D;
  mats: Mats;
  actors: Actor[];
  /** Loose little things that are not actors but lift off with the rest:
      the hidden figures still standing about, and the gold one */
  loose: () => Object3D[];
  screens: Screens;
  holdCurtains: (value: boolean | null) => void;
  /** Where the camera is heading; the events write this while they run */
  goal: { az: number; el: number; size: number; target: Vector3 };
  centre: Vector3;
  /** The view height that holds the whole room */
  fit: () => number;
  aspect: () => number;
  sky: () => SkyPhase;
  confetti: () => void;
  onStep?: (step: LiveStep, name: LiveName) => void;
}

const WARN = 3.2;
const OUTRO = 1.5;
const DUR: Record<LiveName, number> = { whale: 26, float: 23, drift: 25 };
const DEG = Math.PI / 180;
/** The lights dip a few times, well apart, never a flicker */
const DIPS = [0.5, 1.3, 2.2, 2.75];

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const smooth = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43_758.5453;
  return v - Math.floor(v);
};
const nearest = (to: number, from: number) =>
  from + Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** A smooth path through timed points, with no overshoot to speak of */
function track(keys: [number, number][], t: number) {
  const n = keys.length - 1;
  if (t <= keys[0][0]) {
    return keys[0][1];
  }
  if (t >= keys[n][0]) {
    return keys[n][1];
  }
  let i = 0;
  while (t > keys[i + 1][0]) {
    i++;
  }
  const slope = (j: number) => {
    const a = keys[Math.max(0, j - 1)];
    const b = keys[Math.min(n, j + 1)];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  const [t0, p0] = keys[i];
  const [t1, p1] = keys[i + 1];
  const h = t1 - t0;
  const u = (t - t0) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    (2 * u3 - 3 * u2 + 1) * p0 +
    (u3 - 2 * u2 + u) * slope(i) * h +
    (-2 * u3 + 3 * u2) * p1 +
    (u3 - u2) * slope(i + 1) * h
  );
}

/* ---------- Folded paper ---------- */

interface Paper {
  sheet: MeshToonMaterial;
  crease: LineBasicMaterial;
  ink: MeshBasicMaterial;
  white: MeshBasicMaterial;
}

function createPaper(mats: Mats): Paper {
  return {
    // Lit in the room's own four tones. The faces come out flat because
    // no two of them share a corner.
    sheet: new MeshToonMaterial({
      vertexColors: true,
      gradientMap: mats.steps,
      side: DoubleSide,
    }),
    crease: new LineBasicMaterial({
      color: INK.ink,
      transparent: true,
      opacity: 0.3,
    }),
    ink: new MeshBasicMaterial({ color: INK.ink }),
    white: new MeshBasicMaterial({ color: INK.paper3 }),
  };
}

/** A shape as folded paper: each face its own flat colour, creases inked in */
function folded(
  geo: BufferGeometry,
  paper: Paper,
  tint: (centre: Vector3, face: number) => Color
) {
  const flat = geo.index ? geo.toNonIndexed() : geo;
  if (flat !== geo) {
    geo.dispose();
  }
  const pos = flat.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const c = new Vector3();
  const v = new Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    c.set(0, 0, 0);
    for (let k = 0; k < 3; k++) {
      c.add(v.fromBufferAttribute(pos, i + k));
    }
    const colour = tint(c.multiplyScalar(1 / 3), i / 3);
    for (let k = 0; k < 3; k++) {
      col[(i + k) * 3] = colour.r;
      col[(i + k) * 3 + 1] = colour.g;
      col[(i + k) * 3 + 2] = colour.b;
    }
  }
  flat.setAttribute("color", new Float32BufferAttribute(col, 3));
  flat.computeVertexNormals();
  const mesh = new Mesh(flat, paper.sheet);
  mesh.add(new LineSegments(new EdgesGeometry(flat, 14), paper.crease));
  return mesh;
}

/** A few flat triangles, given as corners and which three make each one */
function sheet(points: number[][], faces: number[][]) {
  const flat: number[] = [];
  for (const face of faces) {
    for (const i of face) {
      flat.push(...points[i]);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(flat, 3));
  return geo;
}

const WHALE = {
  back: oklch(0.6, 0.12, 245),
  back2: oklch(0.66, 0.11, 238),
  belly: oklch(0.955, 0.032, 88),
  belly2: oklch(0.87, 0.05, 222),
  fin: oklch(0.5, 0.12, 255),
};
/** Half its length: it is seven metres of paper from nose to tail */
const WHALE_HALF = 3.5;
/** Where its eye is, from its middle, along and up */
const WHALE_EYE = { x: 2.3, y: -0.1 };

/** The whale, nose toward +x, with a tail and fins that can flap */
function buildWhale(paper: Paper) {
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
function buildPlanet(paper: Paper) {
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

/* ---------- The whale as the window sees it ---------- */

const css = (c: Color) => `#${c.clone().convertLinearToSRGB().getHexString()}`;
const SHADE: Record<SkyPhase, number> = {
  day: 0,
  dawn: 0.14,
  dusk: 0.3,
  night: 0.52,
};

/** Its side going past the glass: skin, pleats, a fin, and an eye that
    looks in. Drawn in metres, then set over the window's own picture. */
function whaleAtWindow(at: {
  x: number;
  y: number;
  tilt: number;
  blink: number;
}) {
  const back = css(WHALE.back);
  const back2 = css(WHALE.back2);
  const belly = css(WHALE.belly);
  const belly2 = css(WHALE.belly2);
  const fin = css(WHALE.fin);
  const ink = css(INK.ink);
  const body = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath();
    ctx.moveTo(3.5, 0.05);
    ctx.bezierCurveTo(3.5, 1.2, 1.6, 1.38, 0, 1.22);
    ctx.bezierCurveTo(-1.6, 1.06, -2.7, 0.78, -3.4, 0.62);
    ctx.lineTo(-3.4, 0.36);
    ctx.bezierCurveTo(-2.4, -0.1, -1.4, -0.86, 0.2, -1.02);
    ctx.bezierCurveTo(2, -1.16, 3.5, -0.9, 3.5, 0.05);
    ctx.closePath();
  };
  const guest: SkyGuest = (ctx, phase) => {
    const unit = SKY_W / WINDOW.w;
    ctx.save();
    ctx.translate(
      (at.x - (WINDOW.x - WINDOW.w / 2)) * unit,
      (WINDOW.y + WINDOW.h / 2 - at.y) * (SKY_H / WINDOW.h)
    );
    ctx.scale(unit, -unit);
    ctx.rotate(at.tilt);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    body(ctx);
    ctx.fillStyle = back;
    ctx.fill();
    ctx.save();
    body(ctx);
    ctx.clip();
    // Folds of lighter paper along its back
    ctx.fillStyle = back2;
    for (let i = 0; i < 9; i++) {
      const x = -3 + i * 0.78;
      ctx.beginPath();
      ctx.moveTo(x, 1.5);
      ctx.lineTo(x + 0.5, 0.28 + (i % 2) * 0.2);
      ctx.lineTo(x + 0.95, 1.5);
      ctx.fill();
    }
    // The belly, pleated from the chin back
    ctx.beginPath();
    ctx.moveTo(3.6, -0.3);
    ctx.bezierCurveTo(2.2, -0.42, 0.4, -0.36, -1.9, -0.02);
    ctx.lineTo(-1.9, -1.4);
    ctx.lineTo(3.6, -1.4);
    ctx.closePath();
    ctx.fillStyle = belly;
    ctx.fill();
    ctx.strokeStyle = belly2;
    ctx.lineWidth = 0.05;
    for (let i = 0; i < 5; i++) {
      const y = -0.5 - i * 0.14;
      ctx.beginPath();
      ctx.moveTo(3.5, y - 0.02);
      ctx.bezierCurveTo(2.2, y - 0.12, 0.4, y - 0.06, -1.5 + i * 0.3, y + 0.3);
      ctx.stroke();
    }
    ctx.restore();

    // The fin, folded down and back
    ctx.beginPath();
    ctx.moveTo(1.7, -0.6);
    ctx.lineTo(0.3, -1.25);
    ctx.lineTo(0.9, -0.62);
    ctx.closePath();
    ctx.fillStyle = fin;
    ctx.fill();

    body(ctx);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.022;
    ctx.stroke();

    // The eye: it turns to the glass as it comes level
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.arc(WHALE_EYE.x, WHALE_EYE.y, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(WHALE_EYE.x, WHALE_EYE.y, 0.125, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.arc(WHALE_EYE.x + 0.045, WHALE_EYE.y + 0.05, 0.04, 0, Math.PI * 2);
    ctx.fill();
    if (at.blink > 0) {
      ctx.fillStyle = back;
      ctx.beginPath();
      ctx.arc(WHALE_EYE.x, WHALE_EYE.y, 0.21, 0, Math.PI, false);
      ctx.arc(
        WHALE_EYE.x,
        WHALE_EYE.y + 0.2 - at.blink * 0.4,
        0.21,
        Math.PI,
        0,
        true
      );
      ctx.fill();
    }

    // Out of the sun by evening, so it is shaded like the blocks behind it
    if (SHADE[phase] > 0) {
      body(ctx);
      ctx.fillStyle = `rgba(22, 18, 48, ${SHADE[phase]})`;
      ctx.fill();
    }
    ctx.restore();
  };
  return guest;
}

/* ---------- Running them ---------- */

export function createLive(s: LiveStage) {
  const paper = createPaper(s.mats);
  const fx: LiveFx = { light: 1, night: null, glow: 0, pace: 1.4 };
  const saved = { az: 0, el: 0, size: 0, target: new Vector3() };
  const m4 = new Matrix4();
  const quat = new Quaternion();
  const turn = new Euler();
  const pos = new Vector3();
  const scl = new Vector3();
  const along = new Vector3();
  const FORWARD = new Vector3(0, 0, 1);

  let run: {
    name: LiveName;
    at: number;
    stopAt: number;
    body: boolean;
    spout: boolean;
  } | null = null;
  let glitchAt = 0;
  let clean = true;

  const aim = (
    az: number,
    elDeg: number,
    size: number,
    x: number,
    y: number,
    z: number
  ) => {
    s.goal.az = nearest(az, s.goal.az);
    s.goal.el = elDeg * DEG;
    s.goal.size = size;
    s.goal.target.set(x, y, z);
  };

  /* ----- The whale ----- */

  const swim = { x: -12, y: 2.25, tilt: 0, blink: 0 };
  let whale: ReturnType<typeof buildWhale> | undefined;
  let school: InstancedMesh | undefined;
  const SCHOOL = 16;
  const WHALE_Z = -2.4;
  const whaleGuest = whaleAtWindow(swim);

  const whaleStart = (time: number) => {
    if (!whale) {
      whale = buildWhale(paper);
      s.scene.add(whale.whale);
      school = new InstancedMesh(
        new OctahedronGeometry(1, 0),
        s.mats.foil,
        SCHOOL
      );
      school.frustumCulled = false;
      s.scene.add(school);
    }
    s.holdCurtains(true);
    s.screens.setPassing(whaleGuest, time, s.sky());
  };

  const whaleStep = (T: number, time: number, out: number) => {
    if (!(whale && school)) {
      return;
    }
    const leave = smooth((T - 17) / 6);
    swim.x = track(
      [
        [0, -12],
        [9, -1.2],
        [17.5, 4.1],
        [26, 17],
      ],
      T
    );
    swim.y = 2.25 + Math.sin(T * 0.7) * 0.16 + leave * 2.3;
    swim.tilt = Math.sin(T * 0.7 + 1) * 0.035 + smooth((T - 17) / 4) * 0.2;
    swim.blink = clamp(1 - Math.abs(T - 12.3) / 0.16);
    const show = T >= 0;
    whale.whale.visible = show;
    school.visible = show;
    // Skipped: it folds itself away
    const size = Math.max(0.001, 1 - easeInOut(out));
    whale.whale.position.set(swim.x, swim.y, WHALE_Z);
    whale.whale.rotation.z = swim.tilt;
    whale.whale.scale.setScalar(size);
    whale.tail.rotation.z = Math.sin(T * 2.2) * 0.3;
    whale.fins.forEach((fin, i) => {
      fin.rotation.x = Math.sin(T * 1.1 + i) * 0.16 * (i === 0 ? 1 : -1);
    });
    for (let i = 0; i < SCHOOL; i++) {
      pos.set(
        swim.x - 4.4 - (i % 8) * 0.5 + Math.sin(T * 1.3 + i) * 0.14,
        swim.y - 0.7 + hash(i) * 1.7 + Math.sin(T * 2 + i * 2) * 0.07,
        WHALE_Z + (hash(i + 20) - 0.5) * 1.3
      );
      turn.set(0, Math.sin(T * 5 + i) * 0.4, 0);
      quat.setFromEuler(turn);
      scl.set(0.13, 0.06, 0.02).multiplyScalar(size * (0.7 + hash(i + 40)));
      school.setMatrixAt(i, m4.compose(pos, quat, scl));
    }
    school.instanceMatrix.needsUpdate = true;
    s.screens.snow(time, s.sky());

    // Its shadow crosses the room as it goes over
    const over = clamp(1 - ((swim.x - 1.6) / 6.5) ** 2);
    fx.light = 1 - 0.34 * over * (1 - out);
    fx.pace = 1.5;
    if (out > 0 || T < 0) {
      return;
    }
    if (T >= 19.2 && run && !run.spout) {
      run.spout = true;
      s.confetti();
    }
    whaleCamera(T);
  };

  /** Wide to watch it come, up to the glass as it looks in, wide to see it go */
  const whaleCamera = (T: number) => {
    const fit = s.fit();
    if (T < 8.3) {
      aim(
        HOME_AZ + 0.1,
        23,
        fit * 1.32,
        s.centre.x,
        s.centre.y + 0.8,
        s.centre.z
      );
    } else if (T < 16.3) {
      // Up to the glass, to be looked at
      const size = Math.max(2.9, 1.5 / s.aspect());
      aim(-0.16, 15, size, WINDOW.x - 0.05, 1.52, 0.3);
    } else {
      aim(
        HOME_AZ + 0.3,
        21,
        fit * 1.42,
        s.centre.x + 0.6,
        s.centre.y + 1.15,
        s.centre.z
      );
    }
  };

  const whaleEnd = (time: number) => {
    if (whale && school) {
      whale.whale.visible = false;
      school.visible = false;
    }
    s.holdCurtains(null);
    s.screens.setPassing(null, time, s.sky());
  };

  /* ----- Gravity lets go ----- */

  interface Floater {
    node: Object3D;
    p0: Vector3;
    q0: Quaternion;
    /** Its middle: what it turns about */
    hub: Vector3;
    /** Can turn as well as rise: it stands in the room, not on a wall */
    free: boolean;
    rise: number;
    wait: number;
  }
  let floaters: Floater[] = [];
  let motes: InstancedMesh | undefined;
  const MOTES = 42;
  let floatT = 0;
  let floatOut = 0;

  const floatStart = () => {
    floaters = s.actors
      .filter((a) => !a.wall && a.id !== "curtains")
      .map((a, i) => ({
        node: a.root,
        p0: a.root.position.clone().setY(a.baseY),
        q0: a.root.quaternion.clone(),
        hub: a.focus.clone(),
        free: a.root.parent === s.root,
        rise: 0.32 + hash(i + 3) * 0.7,
        wait: hash(i + 11) * 2.2,
      }));
    // The little figures go up too, each turning about its own tummy
    s.loose().forEach((node, i) => {
      floaters.push({
        node,
        p0: node.position.clone(),
        q0: node.quaternion.clone(),
        hub: node.position.clone().setY(node.position.y + 0.07),
        free: node.parent === s.root,
        rise: 0.45 + hash(i + 71) * 0.6,
        wait: 0.4 + hash(i + 83) * 2,
      });
    });
    if (!motes) {
      motes = new InstancedMesh(
        new OctahedronGeometry(1, 0),
        s.mats.foil,
        MOTES
      );
      motes.frustumCulled = false;
      s.scene.add(motes);
    }
    floatT = 0;
    floatOut = 0;
  };

  const floatStep = (T: number, out: number) => {
    floatT = T;
    floatOut = out;
    const on = smooth(T / 2.5) * (1 - smooth((T - (DUR.float - 3.4)) / 3));
    const amount = on * (1 - easeInOut(out));
    fx.light = 1 - 0.16 * amount;
    fx.glow = 1.5 * amount;
    fx.pace = 1.2;
    if (motes) {
      motes.visible = T >= 0 && amount > 0.01;
      const { x, y, z } = s.centre;
      for (let i = 0; i < MOTES; i++) {
        const up = (hash(i) * 3 + T * (0.12 + hash(i + 7) * 0.2)) % 3;
        pos.set(
          x + (hash(i + 30) - 0.5) * 4,
          y - 1.1 + up,
          z + (hash(i + 60) - 0.5) * 3.1
        );
        turn.set(T + i, T * 0.7 + i, 0);
        quat.setFromEuler(turn);
        scl.setScalar(0.022 * amount * (0.5 + hash(i + 90)));
        motes.setMatrixAt(i, m4.compose(pos, quat, scl));
      }
      motes.instanceMatrix.needsUpdate = true;
    }
    if (out > 0 || T < 0) {
      return;
    }
    const sweep = easeInOut(clamp(T / DUR.float));
    s.goal.az = saved.az + 0.85 * sweep;
    s.goal.el = 25 * DEG;
    s.goal.size = s.fit() * 1.1;
    s.goal.target.copy(s.centre).setY(s.centre.y + 0.42);
  };

  /** Runs after the room has placed its things, so this has the last word */
  const floatLate = () => {
    const T = floatT;
    const skip = 1 - easeInOut(floatOut);
    floaters.forEach((f, i) => {
      const up = smooth((T - f.wait) / 3);
      const down =
        1 - easeInOut(clamp((T - (DUR.float - 4.4) - f.wait * 0.35) / 2.6));
      const e = up * down * skip;
      const lift = f.rise * e + Math.sin(T * 0.9 + i) * 0.05 * e;
      if (!f.free) {
        f.node.position.copy(f.p0).setY(f.p0.y + lift);
        return;
      }
      turn.set(
        Math.sin(T * 0.5 + i) * 0.15 * e,
        Math.sin(T * 0.23 + i * 2) * 0.5 * e,
        Math.cos(T * 0.4 + i) * 0.12 * e
      );
      quat.setFromEuler(turn);
      f.node.position.copy(f.p0).sub(f.hub).applyQuaternion(quat).add(f.hub);
      f.node.position.y += lift;
      f.node.quaternion.copy(quat).multiply(f.q0);
    });
  };

  const floatEnd = () => {
    for (const f of floaters) {
      f.node.position.copy(f.p0);
      f.node.quaternion.copy(f.q0);
    }
    floaters = [];
    if (motes) {
      motes.visible = false;
    }
  };

  /* ----- Adrift ----- */

  let planet: ReturnType<typeof buildPlanet> | undefined;
  let stars: InstancedMesh | undefined;
  let comets: InstancedMesh | undefined;
  const STARS = 80;
  const COMETS = 6;
  const side = new Vector3();
  const away = new Vector3();

  const driftStart = () => {
    if (!planet) {
      planet = buildPlanet(paper);
      s.scene.add(planet.planet);
      stars = new InstancedMesh(
        new OctahedronGeometry(1, 0),
        s.mats.foil,
        STARS
      );
      comets = new InstancedMesh(
        new OctahedronGeometry(1, 0),
        s.mats.foil,
        COMETS
      );
      stars.frustumCulled = false;
      comets.frustumCulled = false;
      s.scene.add(stars, comets);
    }
    // Everything out there is placed by where the camera will be looking from
    const az = saved.az + 0.5;
    side.set(Math.cos(az), 0, -Math.sin(az));
    away.set(-Math.sin(az), 0, -Math.cos(az));
  };

  const driftStep = (T: number, time: number, out: number) => {
    const on = smooth(T / 3) * (1 - smooth((T - (DUR.drift - 3)) / 2.8));
    const amount = on * (1 - easeInOut(out));
    fx.night = amount > 0.02 ? 1 : null;
    fx.glow = 0.7 * amount;
    fx.pace = 1.3;

    // The picture tears on the way out, then comes back
    if (T < 2.4 && time - glitchAt > 0.09) {
      glitchAt = time;
      s.screens.glitch(0.9 * (1 - T / 2.4), Math.floor(time * 11));
    } else if (T >= 2.4 && !clean) {
      clean = true;
      s.screens.glitch(0, 0);
    }

    // The room tips and bobs about its own middle
    turn.set(
      Math.sin(T * 0.45) * 0.05 * amount,
      0,
      Math.sin(T * 0.33 + 1) * 0.07 * amount
    );
    s.root.rotation.copy(turn);
    s.root.position
      .copy(s.centre)
      .sub(pos.copy(s.centre).applyEuler(turn))
      .setY(s.root.position.y + Math.sin(T * 0.6) * 0.14 * amount);

    driftSky(T, amount);
    if (out > 0) {
      return;
    }
    s.goal.az = saved.az + 0.25 * on + T * 0.02;
    s.goal.el = 24 * DEG;
    s.goal.size = s.fit() * (1 + 0.62 * on);
    s.goal.target.copy(s.centre);
  };

  /** What is out there: the planet, the stars, and now and then a comet */
  const driftSky = (T: number, amount: number) => {
    if (planet && stars && comets) {
      const show = amount > 0.01;
      planet.planet.visible = show;
      stars.visible = show;
      comets.visible = show;
      const go = clamp(T / DUR.drift);
      planet.planet.position
        .copy(s.centre)
        .addScaledVector(away, 7.5)
        .addScaledVector(side, -10 + go * 19)
        .setY(5.4 - go * 2.2);
      planet.planet.scale.setScalar(Math.max(0.001, 1.5 * amount));
      planet.spin.rotation.y = T * 0.25;
      for (let i = 0; i < STARS; i++) {
        pos
          .copy(s.centre)
          .addScaledVector(away, 1.5 + hash(i) * 9)
          .addScaledVector(side, (hash(i + 100) - 0.5) * 26 - go * 2)
          .setY(-5 + hash(i + 200) * 14);
        const twinkle = 0.6 + 0.4 * Math.sin(T * (1 + hash(i + 300) * 2) + i);
        turn.set(0, T * 0.5 + i, 0);
        quat.setFromEuler(turn);
        scl.setScalar((0.03 + hash(i + 400) * 0.05) * twinkle * amount);
        stars.setMatrixAt(i, m4.compose(pos, quat, scl));
      }
      stars.instanceMatrix.needsUpdate = true;
      // Now and then something small and bright goes by
      along.copy(side).setY(-0.42).normalize();
      quat.setFromUnitVectors(FORWARD, along);
      for (let i = 0; i < COMETS; i++) {
        const p = (T - (2.5 + i * 3.4)) / 1.7;
        const live = p > 0 && p < 1 ? Math.sin(p * Math.PI) : 0;
        pos
          .copy(s.centre)
          .addScaledVector(away, 4 + hash(i + 500) * 3)
          .addScaledVector(side, -9 + hash(i + 600) * 8)
          .setY(6.5 - hash(i + 700) * 2)
          .addScaledVector(along, p * 11);
        scl.set(0.05, 0.05, 1.5).multiplyScalar(live * amount + 0.0001);
        comets.setMatrixAt(i, m4.compose(pos, quat, scl));
      }
      comets.instanceMatrix.needsUpdate = true;
    }
  };

  const driftEnd = () => {
    s.root.rotation.set(0, 0, 0);
    s.root.position.set(0, 0, 0);
    if (planet && stars && comets) {
      planet.planet.visible = false;
      stars.visible = false;
      comets.visible = false;
    }
  };

  /* ----- Souvenirs: one for each event seen, on the air conditioner ----- */

  let shelf:
    | { whale: Object3D; float: Object3D; drift: Object3D; spin: Object3D }
    | undefined;
  const setSouvenirs = (names: LiveName[]) => {
    if (!shelf) {
      if (names.length === 0) {
        return;
      }
      const top = 2.42;
      const mini = buildWhale(paper).whale;
      mini.scale.setScalar(0.048);
      mini.position.set(1.66, top + 0.052, 0.1);
      mini.rotation.y = -0.55;
      // Lying on one face on top of the air conditioner, quite still: it is
      // there to be spotted, not pointed out
      const gem = new Mesh(new OctahedronGeometry(0.034, 0), s.mats.foil);
      gem.quaternion.setFromUnitVectors(
        new Vector3(-1, -1, -1).normalize(),
        new Vector3(0, -1, 0)
      );
      gem.rotateOnWorldAxis(new Vector3(0, 1, 0), 0.4);
      gem.position.set(1.95, top + 0.034 / Math.sqrt(3), 0.1);
      const world = buildPlanet(paper);
      world.planet.scale.setScalar(0.05);
      world.planet.position.set(2.21, top + 0.07, 0.1);
      // Each one rests on the top of the air conditioner, none in the air
      for (const keep of [mini, gem, world.planet]) {
        keep.updateMatrixWorld(true);
        keep.position.y += top - new Box3().setFromObject(keep, true).min.y;
      }
      s.north.add(mini, gem, world.planet);
      shelf = { whale: mini, float: gem, drift: world.planet, spin: gem };
    }
    shelf.whale.visible = names.includes("whale");
    shelf.float.visible = names.includes("float");
    shelf.drift.visible = names.includes("drift");
  };

  /* ----- The clock ----- */

  const starts: Record<LiveName, (time: number) => void> = {
    whale: whaleStart,
    float: floatStart,
    drift: driftStart,
  };

  const finish = (time: number) => {
    if (!run) {
      return;
    }
    const { name } = run;
    run = null;
    whaleEnd(time);
    floatEnd();
    driftEnd();
    s.screens.glitch(0, 0);
    clean = true;
    fx.light = 1;
    fx.night = null;
    fx.glow = 0;
    s.onStep?.("end", name);
  };

  const stop = (time: number) => {
    if (!run || run.stopAt >= 0) {
      return;
    }
    run.stopAt = time;
    // The camera goes back to where the visitor left it
    s.goal.az = saved.az;
    s.goal.el = saved.el;
    s.goal.size = saved.size;
    s.goal.target.copy(saved.target);
    s.holdCurtains(null);
    s.screens.glitch(0, 0);
    clean = true;
    s.onStep?.("outro", run.name);
  };

  /** The warning: the lights dip and the monitors tear */
  const warn = (t: number, time: number) => {
    fx.light = DIPS.some((d) => t > d && t < d + 0.12) ? 0.62 : 1;
    if (time - glitchAt > 0.09) {
      glitchAt = time;
      clean = false;
      s.screens.glitch(0.25 + (0.75 * t) / WARN, Math.floor(time * 11));
    }
  };

  const play = (name: LiveName, T: number, time: number, out: number) => {
    if (name === "whale") {
      whaleStep(T, time, out);
    } else if (name === "float") {
      floatStep(T, out);
    } else {
      driftStep(T, time, out);
    }
  };

  /** How far through winding up, 0 to 1; at 1 it is over */
  const winding = (time: number) => {
    if (!run) {
      return 1;
    }
    if (run.stopAt < 0 && time - run.at - WARN >= DUR[run.name]) {
      stop(time);
    }
    return run.stopAt < 0 ? 0 : clamp((time - run.stopAt) / OUTRO);
  };

  return {
    active: () => run !== null,
    start(name: LiveName, time: number) {
      if (run) {
        return;
      }
      saved.az = s.goal.az;
      saved.el = s.goal.el;
      saved.size = s.goal.size;
      saved.target.copy(s.goal.target);
      run = { name, at: time, stopAt: -1, body: false, spout: false };
    },
    stop,
    /** Jumps to a moment of the event, for checking it and taking stills */
    seek(seconds: number, time: number) {
      if (run) {
        run.at = time - WARN - seconds;
      }
    },
    setSouvenirs,
    /** Called every frame, event or not */
    idle(_time: number) {
      // The keepsakes sit still, so nothing to do between events
    },
    /** Moves the event on. Null when nothing is happening. */
    update(time: number): LiveFx | null {
      if (!run) {
        return null;
      }
      const t = time - run.at;
      const T = t - WARN;
      fx.light = 1;
      fx.night = null;
      fx.glow = 0;
      fx.pace = 1.4;
      const out = winding(time);
      if (out >= 1) {
        finish(time);
        return null;
      }
      if (T < 0) {
        if (out === 0) {
          warn(t, time);
        }
        return fx;
      }
      if (!run.body) {
        run.body = true;
        if (run.name !== "drift") {
          s.screens.glitch(0, 0);
          clean = true;
        }
        starts[run.name](time);
        s.onStep?.("body", run.name);
      }
      play(run.name, T, time, out);
      return fx;
    },
    late() {
      if (run?.name === "float" && run.body) {
        floatLate();
      }
    },
  };
}

export type Live = ReturnType<typeof createLive>;
