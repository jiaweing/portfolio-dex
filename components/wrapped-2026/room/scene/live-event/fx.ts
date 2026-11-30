import {
  type BufferGeometry,
  type Camera,
  Color,
  DoubleSide,
  Euler,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  RingGeometry,
  type Scene,
  Vector3,
} from "three";
import { hash, TAU } from "@/lib/math";

/* ---------- The loud parts ---------- */

/* Everything that flies, bursts or rings out in an event is drawn from here.
   Nothing remembers anything between frames: each scrap is worked out from
   the time alone, so an event can be skipped, wound back or stopped on any
   frame and look right. */

const WHITE = new Color(1, 1, 1);
const STILL = new Quaternion();

/** A crowd of one shape, placed afresh every frame */
export function createCloud(geo: BufferGeometry, mat: Material, max: number) {
  const mesh = new InstancedMesh(geo, mat, max);
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.visible = false;
  // Every scrap has a colour from the first frame, so none is ever black
  for (let i = 0; i < max; i++) {
    mesh.setColorAt(i, WHITE);
  }
  const m4 = new Matrix4();
  const scl = new Vector3();
  let n = 0;
  return {
    mesh,
    begin() {
      n = 0;
    },
    put(
      at: Vector3,
      size: number | Vector3,
      color: Color = WHITE,
      quat: Quaternion = STILL
    ) {
      if (n >= max) {
        return;
      }
      if (typeof size === "number") {
        scl.setScalar(Math.max(0.0001, size));
      } else {
        scl.copy(size);
      }
      mesh.setMatrixAt(n, m4.compose(at, quat, scl));
      mesh.setColorAt(n, color);
      n++;
    },
    end() {
      mesh.count = n;
      mesh.visible = n > 0;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }
    },
  };
}

export type Cloud = ReturnType<typeof createCloud>;

/** Something going off: scraps thrown every way from one spot */
export interface Burst {
  at: number;
  life: number;
  from: Vector3;
  n: number;
  /** How far the furthest scrap gets */
  reach: number;
  size: number;
  /** How far they have dropped by the end */
  drop?: number;
  inks: Color[];
  seed: number;
  /** Long thin shards, not little gems */
  shard?: boolean;
}

const spot = new Vector3();
const way = new Vector3();
const stretch = new Vector3();
const spin = new Euler();
const spun = new Quaternion();

/** Any way at all, the same one every time for the same number */
export function anyWay(out: Vector3, seed: number) {
  const y = hash(seed) * 2 - 1;
  const a = hash(seed + 0.37) * TAU;
  const r = Math.sqrt(1 - y * y);
  return out.set(Math.cos(a) * r, y, Math.sin(a) * r);
}

export function drawBurst(cloud: Cloud, T: number, b: Burst, fade = 1) {
  const p = (T - b.at) / b.life;
  if (p <= 0 || p >= 1) {
    return;
  }
  // Out fast, then hanging in the air
  const out = 1 - (1 - p) ** 3;
  for (let i = 0; i < b.n; i++) {
    const k = b.seed + i * 1.618;
    anyWay(way, k);
    const far = b.reach * (0.3 + 0.7 * hash(k + 5)) * out;
    spot.copy(b.from).addScaledVector(way, far);
    spot.y -= (b.drop ?? 0) * p * p;
    const size = b.size * (0.45 + hash(k + 9)) * (1 - p) ** 0.8 * fade;
    spin.set(T * (3 + hash(k) * 6) + k, T * (2 + hash(k + 2) * 5), k);
    spun.setFromEuler(spin);
    if (b.shard) {
      stretch.set(size, size * 0.34, size * 0.12);
      cloud.put(spot, stretch, b.inks[i % b.inks.length], spun);
    } else {
      cloud.put(spot, size, b.inks[i % b.inks.length], spun);
    }
  }
}

/** A jet: scraps streaming from one spot along one way, over and over */
export interface Jet {
  from: Vector3;
  /** Which way, and how far a scrap gets before it is gone */
  along: Vector3;
  n: number;
  /** How far they wander off the line by the end */
  spread: number;
  size: number;
  /** Trips a second */
  rate: number;
  inks: Color[];
  seed: number;
  /** Swell as they go, like smoke, not shrink like sparks */
  swell?: boolean;
}

export function drawJet(cloud: Cloud, T: number, j: Jet, amount = 1) {
  if (amount <= 0.001) {
    return;
  }
  for (let i = 0; i < j.n; i++) {
    const k = j.seed + i * 2.37;
    const p = (hash(k) + T * j.rate * (0.7 + 0.6 * hash(k + 1))) % 1;
    anyWay(way, k + 3);
    spot
      .copy(j.from)
      .addScaledVector(j.along, p)
      .addScaledVector(way, j.spread * p * (0.4 + 0.6 * hash(k + 4)));
    const size = j.swell
      ? j.size * (0.35 + 1.1 * p) * Math.min(1, (1 - p) * 4)
      : j.size * (1 - p) * (0.5 + hash(k + 6));
    spin.set(T * 2 + k, T * 3 + k, k);
    spun.setFromEuler(spin);
    cloud.put(spot, size * amount, j.inks[i % j.inks.length], spun);
  }
}

/** A shock ring: it starts small and bright and thins out as it grows */
export interface Shock {
  at: number;
  life: number;
  from: Vector3;
  r0: number;
  r1: number;
  ink: Color;
  /** Lying flat, like dust on the ground. Left out, it faces the camera. */
  flat?: boolean;
  /** Facing along this instead: a ripple on a shield */
  face?: Vector3;
}

const FLAT = new Quaternion().setFromAxisAngle(
  new Vector3(1, 0, 0),
  -Math.PI / 2
);
const AHEAD = new Vector3(0, 0, 1);

export function createRings(scene: Scene, max: number) {
  const geo = new RingGeometry(0.8, 1, 56);
  const list = Array.from({ length: max }, () => {
    const ring = new Mesh(
      geo,
      new MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
      })
    );
    ring.frustumCulled = false;
    ring.visible = false;
    ring.renderOrder = 6;
    scene.add(ring);
    return ring;
  });
  let n = 0;
  return {
    begin() {
      n = 0;
    },
    draw(T: number, s: Shock, camera: Camera, fade = 1) {
      const p = (T - s.at) / s.life;
      if (p <= 0 || p >= 1 || n >= max) {
        return;
      }
      const ring = list[n++];
      const out = 1 - (1 - p) ** 2.4;
      ring.position.copy(s.from);
      ring.scale.setScalar(s.r0 + (s.r1 - s.r0) * out);
      if (s.flat) {
        ring.quaternion.copy(FLAT);
      } else if (s.face) {
        ring.quaternion.setFromUnitVectors(AHEAD, s.face);
      } else {
        ring.quaternion.copy(camera.quaternion);
      }
      const mat = ring.material;
      mat.color.copy(s.ink);
      mat.opacity = (1 - p) ** 1.5 * fade;
      ring.visible = true;
    },
    end() {
      for (let i = n; i < max; i++) {
        list[i].visible = false;
      }
    },
  };
}

export type Rings = ReturnType<typeof createRings>;
