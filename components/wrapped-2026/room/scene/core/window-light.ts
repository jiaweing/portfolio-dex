import {
  AdditiveBlending,
  BufferGeometry,
  type Camera,
  type Color,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  Path,
  PointLight,
  type Scene,
  Shape,
  ShapeGeometry,
  SpotLight,
  Vector3,
} from "three";
import { clamp } from "@/lib/math";
import { WINDOW } from "../builders/base";
import { ownLight } from "../lights-out";
import { shadePaint } from "../shade";

/* The light that comes in through the window once the room's own lights are
   off: the sun by day, the moon at night. It is a spotlight standing well
   outside, aimed in through the glass, so it falls as a bright patch on the
   second desk and the floor in front of it, with the window bars across it.

   The window wall is one solid slab with the window drawn on it, so for
   this light alone the slab is left out of the shadows, and a mask in its
   place, a wall with the window cut out of it, decides where the light gets
   in. The curtains show one face, to the room, which casts nothing for a
   light behind it, so a shade behind each (shade.ts) casts in its place,
   for this light alone: shut, they keep it out but for the gap.
   A faint shaft through the air shows where it comes in, and a soft bounce
   off the sill lights the near side of the room more than the far corners.
   With the lights on all three are at nothing and the shadow is not
   redrawn, so the lit room costs what it did. */

/** Where the light comes from, seen from the window: high, from outside, a
    little from the right, so the patch lands on the desk and the floor */
const FROM = new Vector3(0.4, 0.62, -0.75).normalize();
/** How far out the light stands. Far, so the rays are nearly parallel. */
const AWAY = 7;
/** The glass, and the bars across it (window-wall.ts) */
const GLASS = {
  x0: WINDOW.x - WINDOW.w / 2,
  x1: WINDOW.x + WINDOW.w / 2,
  y0: WINDOW.y - WINDOW.h / 2,
  y1: WINDOW.y + WINDOW.h / 2,
  bar: 0.04,
  barY: 1.58,
};
/** The shaft's steps along its length and across each side */
const ALONG = 12;
const ACROSS = 8;

export interface WindowLight {
  /** Sets the light for this frame. `power` 0 is off. */
  set: (o: {
    color: Color;
    power: number;
    bounce: number;
    beam: Color;
    beamPower: number;
  }) => void;
  /** Scales what `set` gave, for a live event or a secret that dims the room */
  dim: (by: number) => void;
}

/** A wall's worth of mask with the four panes cut out of it */
function maskGeometry() {
  const { x0, x1, y0, y1, bar, barY } = GLASS;
  const cx = WINDOW.x;
  const wall = new Shape();
  wall.moveTo(cx - 2.4, -1);
  wall.lineTo(cx + 2.4, -1);
  wall.lineTo(cx + 2.4, 4.4);
  wall.lineTo(cx - 2.4, 4.4);
  wall.closePath();
  const pane = (a: number, b: number, c: number, d: number) => {
    const p = new Path();
    p.moveTo(a, c);
    p.lineTo(a, d);
    p.lineTo(b, d);
    p.lineTo(b, c);
    p.closePath();
    wall.holes.push(p);
  };
  const h = bar / 2;
  pane(x0, cx - h, y0, barY - h);
  pane(cx + h, x1, y0, barY - h);
  pane(x0, cx - h, barY + h, y1);
  pane(cx + h, x1, barY + h, y1);
  return new ShapeGeometry(wall);
}

/** The shaft: the window swept along the light down to the floor, each side
    brightest by the glass and fading out along its length and at its edges.
    Colours carry alpha, for the additive blend. */
function shaftGeometry() {
  const d = FROM.clone().negate();
  const z = 0.07;
  const corners = [
    new Vector3(GLASS.x0, GLASS.y0, z),
    new Vector3(GLASS.x1, GLASS.y0, z),
    new Vector3(GLASS.x1, GLASS.y1, z),
    new Vector3(GLASS.x0, GLASS.y1, z),
  ];
  // Each corner runs on until it meets the floor
  const ends = corners.map((c) => c.clone().addScaledVector(d, c.y / -d.y));
  const pos: number[] = [];
  const col: number[] = [];
  const index: number[] = [];
  const a = new Vector3();
  const b = new Vector3();
  const p = new Vector3();
  for (let side = 0; side < 4; side++) {
    const next = (side + 1) % 4;
    const base = pos.length / 3;
    for (let i = 0; i <= ALONG; i++) {
      const v = i / ALONG;
      a.lerpVectors(corners[side], ends[side], v);
      b.lerpVectors(corners[next], ends[next], v);
      for (let j = 0; j <= ACROSS; j++) {
        const u = j / ACROSS;
        p.lerpVectors(a, b, u);
        pos.push(p.x, p.y, p.z);
        const fade = (1 - v) ** 1.6 * Math.sin(u * Math.PI) * clamp(v * 6);
        col.push(1, 1, 1, fade);
      }
    }
    const row = ACROSS + 1;
    for (let i = 0; i < ALONG; i++) {
      for (let j = 0; j < ACROSS; j++) {
        const q = base + i * row + j;
        index.push(q, q + row, q + 1, q + 1, q + row, q + row + 1);
      }
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new Float32BufferAttribute(col, 4));
  geo.setIndex(index);
  return geo;
}

/** Leaves a mesh out of the window light's shadow, and only that one */
function skipFor(mesh: Mesh, camera: Camera) {
  let count = 0;
  mesh.onBeforeShadow = (_r, _o, _c, shadowCamera, geometry) => {
    if (shadowCamera === camera) {
      count = geometry.drawRange.count;
      geometry.drawRange.count = 0;
    }
  };
  mesh.onAfterShadow = (_r, _o, _c, shadowCamera, geometry) => {
    if (shadowCamera === camera) {
      geometry.drawRange.count = count;
    }
  };
}

/** Casts for the window light only, and draws nothing */
function onlyFor(mesh: Mesh, camera: Camera) {
  let count = 0;
  mesh.onBeforeShadow = (_r, _o, _c, shadowCamera, geometry) => {
    if (shadowCamera !== camera) {
      count = geometry.drawRange.count;
      geometry.drawRange.count = 0;
    }
  };
  mesh.onAfterShadow = (_r, _o, _c, shadowCamera, geometry) => {
    if (shadowCamera !== camera) {
      geometry.drawRange.count = count;
    }
  };
}

export function createWindowLight(
  scene: Scene,
  /** The window wall: the mask and the shaft go up and down with it */
  wall: Object3D
): WindowLight {
  const glass = new Vector3(WINDOW.x, WINDOW.y, 0);
  const spot = new SpotLight(0xff_ff_ff, 0, 0, 0.19, 0.3, 0);
  spot.position.copy(glass).addScaledVector(FROM, AWAY);
  spot.target.position.copy(glass).addScaledVector(FROM, -2);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.camera.near = AWAY - 1.5;
  spot.shadow.camera.far = AWAY + 6;
  spot.shadow.bias = -0.0004;
  spot.shadow.normalBias = 0.02;
  spot.shadow.radius = 4;
  spot.shadow.blurSamples = 10;
  // Drawn once now, so the room never samples an empty map, then only while
  // it is lit
  spot.shadow.autoUpdate = false;
  spot.shadow.needsUpdate = true;
  const camera = spot.shadow.camera;

  // The light off the sill, warming the near side of the room
  const bounce = new PointLight(0xff_ff_ff, 0, 5, 1.2);
  bounce.position.set(WINDOW.x - 0.2, 1.1, 1.0);
  scene.add(spot, spot.target, bounce);

  // The wall itself is left out, everything else on it still casts
  for (const child of wall.children) {
    if ((child as Mesh).isMesh) {
      skipFor(child as Mesh, camera);
    }
  }
  const mask = new Mesh(maskGeometry(), shadePaint());
  mask.position.z = -0.03;
  mask.castShadow = true;
  mask.renderOrder = -1;
  onlyFor(mask, camera);
  wall.add(mask);
  // And the shades behind the curtains (builders/window-wall.ts)
  wall.traverse((node) => {
    if (node.userData.shade) {
      onlyFor(node as Mesh, camera);
    }
  });

  const beamMat = new MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
    opacity: 0,
  });
  ownLight(beamMat);
  const beam = new Mesh(shaftGeometry(), beamMat);
  beam.visible = false;
  // Drawn after the room, so it lies over what is behind it
  beam.renderOrder = 2;
  wall.add(beam);

  let power = 0;
  let bounced = 0;
  let beamPower = 0;
  return {
    set: (o) => {
      power = o.power;
      bounced = o.bounce;
      beamPower = o.beamPower;
      spot.color.copy(o.color);
      bounce.color.copy(o.color);
      beamMat.color.copy(o.beam);
      const on = power > 0.001;
      spot.intensity = power;
      bounce.intensity = bounced;
      // Redrawn only while it shows: the lit room pays nothing for it
      spot.shadow.autoUpdate = on;
      beamMat.opacity = beamPower;
      beam.visible = beamPower > 0.002;
    },
    dim: (by) => {
      spot.intensity = power * by;
      bounce.intensity = bounced * by;
      beamMat.opacity = beamPower * by;
    },
  };
}
