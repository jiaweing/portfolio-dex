import {
  CanvasTexture,
  DirectionalLight,
  DoubleSide,
  HemisphereLight,
  InstancedMesh,
  type Material,
  Matrix4,
  type Mesh,
  MeshBasicMaterial,
  Object3D,
  OctahedronGeometry,
  OrthographicCamera,
  PlaneGeometry,
  PointLight,
  Quaternion,
  Raycaster,
  Scene,
  SRGBColorSpace,
  type Texture,
  Vector2,
  Vector3,
  VSMShadowMap,
  WebGLRenderer,
} from "three";
import type { WrappedData } from "../../types";
import { FIGURE_COUNT } from "../figure-ids";
import type { LiveName, LiveStep } from "../live";
import { skyPhase } from "../season";
import {
  type Actor,
  buildRoom,
  HOME_AZ,
  type Logos,
  ROOM,
  WINDOW,
} from "./build";
import { buildFigures, type Figure } from "./figures";
import {
  createMats,
  easeBack,
  easeOut,
  FOIL_SPEED,
  foilAt,
  foilSlice,
  INK_LIST,
  oklch,
} from "./kit";
import type { Live } from "./live-event";
import { buildOutside } from "./outside";
import { createScreens, type Fonts } from "./screens";
import type { Cue } from "./sound";

/* Runs the room: the camera you can drag all the way round, pinch and
   scroll, the walls that drop out of its way, the pointer that finds things,
   the day and night lighting, and the loop that keeps it all moving. With
   `still` set (for people who turn motion off) nothing moves on its own: the
   camera cuts, reactions jump to their end, and a frame is only drawn when
   something changed. */

export interface RoomOptions {
  canvas: HTMLCanvasElement;
  /** A tag that follows the thing under the pointer */
  label?: HTMLElement;
  data: WrappedData;
  fonts: Fonts;
  dark: boolean;
  still: boolean;
  /** December: the room is dressed up and it snows outside */
  festive: boolean;
  found: string[];
  /** The miniature on the page: nothing to touch, and the camera
      is placed by `setPose` instead of by the visitor */
  mini?: boolean;
  onHover?: (id: string | null) => void;
  /** `cue` is the gadget's own sound, if it has one */
  onPick?: (id: string, collect: boolean, cue?: Cue) => void;
  /** The little figures already found on an earlier visit */
  figures?: string[];
  /** Show every figure's hiding place, for checking them */
  figuresReveal?: boolean;
  /** A hidden figure was picked up */
  onFigure?: (id: string) => void;
  /** The live events this visitor has seen: each leaves a souvenir */
  souvenirs?: LiveName[];
  /** A live event got going, began to wind up, or is over */
  onLive?: (step: LiveStep, name: LiveName) => void;
}

/** Where the miniature sits on the canvas, in CSS pixels */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Pose {
  /** 0 is the miniature, framed inside `box`; 1 is the room's own home view */
  t: number;
  /** How far the miniature is turned from home, in radians */
  spin: number;
  /** Where the miniature is drawn; the whole canvas when left out */
  box?: Box;
}

export interface RoomHandle {
  /** Step back to the home view, wherever the visitor had turned to */
  home: () => void;
  /** The miniature only: place the camera between the card and the room */
  setPose: (pose: Pose) => void;
  /** Measure the canvas again now and draw at once, after it has moved */
  refit: () => void;
  /** Stop drawing while nobody can see it */
  setAwake: (awake: boolean) => void;
  /** Which figures are found; with all of them, the gold one comes out */
  setFigures: (ids: string[], fresh?: boolean) => void;
  /** Starts a live event: a warning, then it takes the camera for a while */
  playLive: (name: LiveName) => void;
  /** Ends the live event early and hands the room back */
  stopLive: () => void;
  setSouvenirs: (names: LiveName[]) => void;
  /** Look at one thing and set it off, or pass null to step back */
  select: (id: string | null) => void;
  setDark: (dark: boolean) => void;
  setFound: (ids: string[]) => void;
  /** Room taken by the card, in pixels, so the camera can frame around it */
  setInsets: (left: number, bottom: number) => void;
  celebrate: () => void;
  dispose: () => void;
}

const DEG = Math.PI / 180;
const AZ = HOME_AZ;
const EL = 31 * DEG;
/** The same angle as the first, on the turn nearest to the second */
const nearest = (to: number, from: number) =>
  from + Math.atan2(Math.sin(to - from), Math.cos(to - from));
const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

function loadLogo(src: string) {
  return new Promise<Texture | undefined>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const el = document.createElement("canvas");
      el.width = 256;
      el.height = 256;
      const ctx = el.getContext("2d");
      if (!ctx) {
        resolve(undefined);
        return;
      }
      const scale = Math.min(256 / img.width, 256 / img.height) || 1;
      const w = (img.width || 256) * scale;
      const h = (img.height || 256) * scale;
      ctx.drawImage(img, (256 - w) / 2, (256 - h) / 2, w, h);
      const tex = new CanvasTexture(el);
      tex.colorSpace = SRGBColorSpace;
      resolve(tex);
    };
    img.onerror = () => resolve(undefined);
    img.src = src;
  });
}

export async function createRoom(o: RoomOptions): Promise<RoomHandle> {
  const { canvas, label, still } = o;
  const mini = Boolean(o.mini);

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    // The window marks its own pixels, so the estate outside shows only
    // through the glass (outside.ts)
    stencil: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x00_00_00, 0);
  renderer.shadowMap.enabled = true;
  // Blurred shadows: every one lands with a soft rim
  renderer.shadowMap.type = VSMShadowMap;

  const [ryu, claude] = await Promise.all([
    loadLogo("/logos/ryu-ghost.png"),
    loadLogo("/logos/claude.svg"),
  ]);
  const logos: Logos = { ryu, claude };

  const mats = createMats();
  const screens = createScreens(o.data, o.fonts);
  // The decorations are only fetched when they are wanted
  const decorate = o.festive ? (await import("./festive")).decorate : undefined;
  const room = buildRoom(mats, screens, logos, decorate);
  const scene = new Scene();
  scene.add(room.root);

  /* ---------- Figures: small Jia Weis hidden round the room ---------- */

  const figs = buildFigures(
    room.root,
    Object.fromEntries(room.walls.map((w) => [w.id, w.node])),
    mats,
    Boolean(o.figuresReveal) && !o.mini
  );
  let figFound = new Set(o.figures ?? []);
  /** The gold one is out: every figure was found before, or just now */
  let goldOut = figFound.size >= FIGURE_COUNT;
  /** Figures caught mid pop, and when they were picked up */
  const popping = new Map<string, number>();
  let goldAt = -1;
  const showFigures = () => {
    for (const f of figs.figures) {
      f.node.visible = !o.mini && (!figFound.has(f.id) || popping.has(f.id));
    }
    figs.gold.visible = !o.mini && goldOut;
  };
  showFigures();
  /** Everything solid, for telling whether a figure can be seen */
  const solids: Mesh[] = [];
  room.root.traverse((node) => {
    const mesh = node as Mesh;
    if (
      mesh.isMesh &&
      (mesh.material === mats.solid ||
        mesh.material === mats.glow ||
        mesh.userData.fig)
    ) {
      solids.push(mesh);
    }
  });

  // A burst of foil sparks where a figure was picked up
  const SPARKS = 16;
  const sparks = new InstancedMesh(
    foilSlice(new OctahedronGeometry(1, 0), 0.1, 0.9),
    mats.foil,
    SPARKS
  );
  sparks.visible = false;
  sparks.frustumCulled = false;
  scene.add(sparks);
  const sparkFrom = new Vector3();
  const sparkWays = Array.from({ length: SPARKS }, (_, i) => {
    const a = (i / SPARKS) * Math.PI * 2;
    return new Vector3(
      Math.cos(a),
      0.5 + (i % 3) * 0.35,
      Math.sin(a)
    ).normalize();
  });
  let sparkAt = -1;

  const byId = new Map<string, Actor>(room.actors.map((a) => [a.id, a]));
  const paint = new Map<string, Mesh[]>();
  for (const actor of room.actors) {
    const list: Mesh[] = [];
    actor.root.traverse((node) => {
      if ((node as Mesh).isMesh && (node as Mesh).material === mats.solid) {
        list.push(node as Mesh);
      }
    });
    paint.set(actor.id, list);
  }

  /* Nothing floats over the things that can be found: spotting them is the
     game, and the only cue is the glow when the pointer is already on one */

  let found = new Set(o.found);

  /* ---------- Light ---------- */

  const hemi = new HemisphereLight(0xff_ff_ff, 0xff_ff_ff, 1);
  const sun = new DirectionalLight(0xff_ff_ff, 1);
  sun.target.position.set(ROOM.w / 2, 0, ROOM.d / 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -6;
  sun.shadow.camera.right = 6;
  sun.shadow.camera.top = 6;
  sun.shadow.camera.bottom = -6;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 30;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 5;
  sun.shadow.blurSamples = 12;
  const strip = new PointLight(0xff_ff_ff, 0, 11, 1.4);
  strip.position.set(ROOM.w * 0.5, 2.45, ROOM.d * 0.45);
  const desk = new PointLight(0xff_ff_ff, 0, 5, 1.5);
  desk.position.set(1.4, 1.05, 0.62);
  scene.add(hemi, sun, sun.target, strip, desk);

  const DAY = {
    sky: oklch(1, 0.01, 90),
    ground: oklch(0.9, 0.05, 80),
    hemi: 1.75,
    sun: oklch(0.98, 0.03, 85),
    sunPower: 2.05,
    strip: 0,
    desk: 0,
  };
  const NIGHT = {
    sky: oklch(0.6, 0.1, 268),
    ground: oklch(0.42, 0.07, 300),
    hemi: 1.1,
    sun: oklch(0.8, 0.05, 262),
    sunPower: 0.85,
    strip: 2.4,
    desk: 2.2,
  };
  let dark = o.dark;
  let night = dark ? 1 : 0;
  // Decided here, on the client, so the server never has to guess the hour
  let sky = skyPhase();
  let skyAt = 0;
  const applyLight = (time: number) => {
    hemi.color.copy(DAY.sky).lerp(NIGHT.sky, night);
    hemi.groundColor.copy(DAY.ground).lerp(NIGHT.ground, night);
    hemi.intensity = DAY.hemi + (NIGHT.hemi - DAY.hemi) * night;
    sun.color.copy(DAY.sun).lerp(NIGHT.sun, night);
    sun.intensity = DAY.sunPower + (NIGHT.sunPower - DAY.sunPower) * night;
    strip.intensity = NIGHT.strip * night;
    desk.intensity = NIGHT.desk * night;
    strip.color.copy(foilAt(time * FOIL_SPEED * 0.5 + 0.55));
    desk.color.copy(foilAt(time * FOIL_SPEED * 0.5 + 0.1));
    // The window follows the visitor's own clock, not the site's theme
    if (time - skyAt > 60) {
      skyAt = time;
      sky = skyPhase();
    }
    const glass = room.glass.material as MeshBasicMaterial;
    const want = screens.skies[sky].tex;
    if (glass.map !== want) {
      glass.map = want;
      glass.needsUpdate = true;
    }
  };

  /* ---------- Confetti for the last find ---------- */

  const CONFETTI = 110;
  const confetti = new InstancedMesh(
    new PlaneGeometry(0.07, 0.12),
    new MeshBasicMaterial({ side: DoubleSide }),
    CONFETTI
  );
  const bits = Array.from({ length: CONFETTI }, (_, i) => {
    confetti.setColorAt(i, INK_LIST[i % INK_LIST.length]);
    return {
      x: 0.3 + Math.random() * (ROOM.w - 0.6),
      z: 0.3 + Math.random() * (ROOM.d - 0.6),
      y: 3 + Math.random() * 2.4,
      fall: 0.9 + Math.random() * 0.9,
      spin: 2 + Math.random() * 5,
      sway: Math.random() * 6,
    };
  });
  confetti.visible = false;
  confetti.frustumCulled = false;
  scene.add(confetti);
  let partyAt = -1;

  /* ---------- Camera ---------- */

  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const centre = new Vector3(ROOM.w / 2, (ROOM.h - 0.44) / 2, ROOM.d / 2);
  const view = { az: AZ, el: EL, size: 8, target: centre.clone() };
  const goal = { az: AZ, el: EL, size: 8, target: centre.clone() };
  let fit = 8;
  /** Half the room's widest reach across and up the screen, any way round */
  const ext = { w: 4, h: 4 };
  let pose: Pose = { t: 0, spin: 0 };
  let width = 1;
  let height = 1;
  let selected: string | null = null;
  /** The angle to go back to when the card closes */
  let backAz = AZ;
  const insets = { left: 0, bottom: 0 };
  const right = new Vector3();
  const up = new Vector3();
  const dir = new Vector3();

  const axes = (az: number, el: number) => {
    dir.set(
      Math.cos(el) * Math.sin(az),
      Math.sin(el),
      Math.cos(el) * Math.cos(az)
    );
    right.set(Math.cos(az), 0, -Math.sin(az));
    up.crossVectors(dir, right).normalize();
  };

  /** How tall the view must be to hold the room, whichever way it is turned */
  const measure = () => {
    let w = 0;
    let h = 0;
    const p = new Vector3();
    for (let turn = 0; turn < 12; turn++) {
      axes(AZ + (turn * Math.PI) / 12, EL);
      for (const x of [-0.16, ROOM.w + 0.16]) {
        for (const y of [-0.44, ROOM.h]) {
          for (const z of [-0.16, ROOM.d + 0.16]) {
            p.set(x, y, z).sub(centre);
            w = Math.max(w, Math.abs(p.dot(right)));
            h = Math.max(h, Math.abs(p.dot(up)));
          }
        }
      }
    }
    ext.w = w;
    ext.h = h;
    const aspect = width / height;
    // Leave room for the bar at the top and the tray at the bottom
    const clear = Math.max(0.3, 1 - 150 / height);
    fit = Math.max((h * 2) / clear, (w * 2 * 1.06) / aspect);
  };

  /* The miniature: the whole room fitted inside a box on the canvas, with a
     little air round it, and turned `spin` away from home. Part way through
     the flight it is a blend of that and the room's own home view. */
  const posed = (p: Pose) => {
    const box = p.box ?? { x: 0, y: 0, w: width, h: height };
    const e = clamp(p.t, 0, 1);
    goal.az = AZ + p.spin * (1 - e);
    goal.el = EL;
    axes(goal.az, goal.el);
    const perPx =
      Math.max((ext.h * 2) / box.h, (ext.w * 2 * 1.06) / box.w) * 0.94;
    const dx = box.x + box.w / 2 - width / 2;
    const dy = box.y + box.h / 2 - height / 2;
    const small = perPx * height;
    const lift = (width < 900 ? 150 : 96) / 2 - 34;
    goal.size = small + (fit - small) * e;
    goal.target
      .copy(centre)
      .addScaledVector(right, -dx * perPx * (1 - e))
      .addScaledVector(up, dy * perPx * (1 - e) + ((-lift * fit) / height) * e);
  };

  const frame = () => {
    if (mini) {
      posed(pose);
      return;
    }
    const actor = selected ? byId.get(selected) : undefined;
    if (!actor) {
      // Sit the room between the bar at the top and the tray at the bottom
      goal.size = fit;
      axes(goal.az, goal.el);
      const lift = (width < 900 ? 150 : 96) / 2 - 34;
      goal.target.copy(centre).addScaledVector(up, (-lift * fit) / height);
      return;
    }
    const freeW = Math.max(200, width - insets.left);
    const freeH = Math.max(200, height - insets.bottom);
    // A little air round the thing, so its reaction stays in the picture
    const want = actor.zoom * 1.3;
    const size = Math.min(
      fit,
      Math.max(want * (height / freeH), (want * 0.85 * height) / freeW)
    );
    goal.size = size;
    axes(goal.az, goal.el);
    const perPx = size / height;
    goal.target
      .copy(actor.focus)
      .addScaledVector(right, (-insets.left / 2) * perPx)
      .addScaledVector(up, (-insets.bottom / 2) * perPx);
  };

  const placeCamera = () => {
    axes(view.az, view.el);
    const aspect = width / height;
    camera.left = (-view.size * aspect) / 2;
    camera.right = (view.size * aspect) / 2;
    camera.top = view.size / 2;
    camera.bottom = -view.size / 2;
    camera.position.copy(view.target).addScaledVector(dir, 40);
    camera.up.set(0, 1, 0);
    camera.lookAt(view.target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };

  const snap = () => {
    view.az = goal.az;
    view.el = goal.el;
    view.size = goal.size;
    view.target.copy(goal.target);
  };

  /* ---------- The loop ---------- */

  type Ease = (rate: number) => number;

  let raf = 0;
  let last = 0;
  let time = 0;

  /* ---------- Outside the window ---------- */

  buildOutside(room.glass, {
    window: WINDOW,
    skies: Object.values(screens.skies).map((made) => made.tex),
    festive: o.festive,
    lite: mini || window.matchMedia("(max-width: 760px)").matches,
    phase: () => sky,
    time: () => time,
  });
  let dirty = true;
  let dead = false;
  let asleep = false;
  let hovered: string | null = null;
  let snowAt = 0;
  /** The live events, fetched only when one plays or left a souvenir */
  let live: Live | null = null;
  let liveOn = false;
  const projected = new Vector3();
  const matrix = new Matrix4();
  const quat = new Quaternion();
  const scl = new Vector3(1, 1, 1);
  const pos = new Vector3();
  const tilt = new Object3D();

  const moveActor = (actor: Actor, ease: Ease) => {
    const want = actor.id === hovered || actor.id === selected ? 1 : 0;
    actor.hover += (want - actor.hover) * ease(12);
    actor.root.position.y = actor.baseY + actor.hover * 0.05;
    const hot = actor.id === hovered ? mats.hot : mats.solid;
    for (const mesh of paint.get(actor.id) ?? []) {
      mesh.material = hot;
    }
    if (actor.clickedAt < 0 || !actor.react) {
      return;
    }
    const t = still ? actor.dur : time - actor.clickedAt;
    const p = clamp(t / actor.dur, 0, 1);
    actor.react(p, t);
    if (p >= 1) {
      actor.clickedAt = -1;
    }
  };

  const moveConfetti = () => {
    if (partyAt < 0) {
      return;
    }
    const t = time - partyAt;
    confetti.visible = t < 7;
    if (t >= 7) {
      partyAt = -1;
    }
    bits.forEach((b, i) => {
      const y = b.y - t * b.fall;
      tilt.rotation.set(t * b.spin, t * b.spin * 0.7 + i, b.sway);
      quat.copy(tilt.quaternion);
      pos.set(b.x + Math.sin(t * 1.3 + b.sway) * 0.18, y, b.z);
      scl.setScalar(y < 0.02 ? 0.001 : 1);
      confetti.setMatrixAt(i, matrix.compose(pos, quat, scl));
    });
    confetti.instanceMatrix.needsUpdate = true;
  };

  /** A found figure swells a little, then is gone */
  const movePops = () => {
    for (const [id, at] of popping) {
      const f = figs.figures.find((x) => x.id === id);
      const p = clamp((time - at) / 0.42, 0, 1);
      if (f && p < 1) {
        const s = p < 0.3 ? 1 + 0.45 * (p / 0.3) : 1.45 * (1 - (p - 0.3) / 0.7);
        f.node.scale.setScalar(Math.max(0.001, s));
        continue;
      }
      popping.delete(id);
      if (f) {
        f.node.visible = false;
        f.node.scale.setScalar(1);
      }
    }
  };

  const moveSparks = () => {
    if (sparkAt < 0) {
      return;
    }
    const p = clamp((time - sparkAt) / 0.75, 0, 1);
    sparks.visible = p < 1;
    if (p >= 1) {
      sparkAt = -1;
    }
    const reach = 0.2 * easeOut(p);
    sparkWays.forEach((way, i) => {
      pos.copy(sparkFrom).addScaledVector(way, reach);
      pos.y -= 0.12 * p * p;
      tilt.rotation.set(time * 6 + i, time * 4, 0);
      quat.copy(tilt.quaternion);
      scl.setScalar(Math.max(0.0005, 0.014 * (1 - p)));
      sparks.setMatrixAt(i, matrix.compose(pos, quat, scl));
    });
    sparks.instanceMatrix.needsUpdate = true;
    scl.setScalar(1);
  };

  const moveFigures = () => {
    movePops();
    moveSparks();
    if (goldAt >= 0) {
      const p = clamp((time - goldAt) / 0.7, 0, 1);
      figs.gold.scale.setScalar(Math.max(0.001, easeBack(p)));
      if (p >= 1) {
        goldAt = -1;
      }
    }
  };

  /** A wall drops once the camera comes round behind it, and the sun follows
      the camera, so the room is always lit from the open side */
  const moveWalls = (ease: Ease) => {
    const sx = Math.sin(view.az);
    const cz = Math.cos(view.az);
    for (const wall of room.walls) {
      const behind = wall.nx * sx + wall.nz * cz;
      wall.stand = behind < (wall.stand ? 0.22 : 0.08);
      wall.up += ((wall.stand ? 1 : 0) - wall.up) * ease(9);
      wall.node.visible = wall.up > 0.015;
      wall.node.scale.y = Math.max(0.001, wall.up);
    }
    const lit = view.az - 0.12;
    sun.position.set(
      ROOM.w / 2 + Math.sin(lit) * 6.5,
      9,
      ROOM.d / 2 + Math.cos(lit) * 6.5
    );
  };
  const wallOf = new Map(room.walls.map((wall) => [wall.id, wall]));
  /** False while the wall a thing hangs on is out of the way */
  const shown = (actor: Actor) =>
    !actor.wall || (wallOf.get(actor.wall)?.up ?? 1) > 0.6;

  const moveLabel = () => {
    const actor = hovered ? byId.get(hovered) : undefined;
    if (!(actor && label)) {
      return;
    }
    projected.copy(actor.anchor).project(camera);
    const x = (projected.x * 0.5 + 0.5) * width;
    const y = (-projected.y * 0.5 + 0.5) * height;
    label.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  };

  const step = (dt: number) => {
    time += dt;
    const ease: Ease = (rate) => (still ? 1 : 1 - Math.exp(-dt * rate));

    // A live event may take the light and the camera for a while
    const fx = live?.update(time) ?? null;
    liveOn = fx !== null;
    night += ((fx?.night ?? (dark ? 1 : 0)) - night) * ease(3);
    applyLight(time);
    hemi.intensity *= fx?.light ?? 1;
    sun.intensity *= fx?.light ?? 1;
    strip.intensity += fx?.glow ?? 0;
    desk.intensity += (fx?.glow ?? 0) * 0.7;

    // The miniature goes exactly where it is put
    const k = mini ? 1 : ease(fx ? fx.pace : 5.5);
    view.az += (goal.az - view.az) * k;
    view.el += (goal.el - view.el) * k;
    view.size += (goal.size - view.size) * k;
    view.target.lerp(goal.target, k);
    placeCamera();
    moveWalls(ease);

    const map = mats.foil.map;
    if (map && !still) {
      map.offset.x = time * FOIL_SPEED;
    }

    for (const actor of room.actors) {
      moveActor(actor, ease);
    }
    live?.late();
    live?.idle(time);
    room.idle(time, still ? 0 : dt);
    if (time - snowAt > 0.045) {
      snowAt = time;
      screens.snow(time, sky);
    }
    moveFigures();
    moveConfetti();
    claimHandles();
    moveLabel();

    renderer.render(scene, camera);
  };

  const loop = (now: number) => {
    raf = 0;
    if (dead || asleep) {
      return;
    }
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (still) {
      if (dirty) {
        dirty = false;
        snap();
        step(0);
      }
      return;
    }
    step(dt);
    if (!document.hidden) {
      raf = requestAnimationFrame(loop);
    }
  };
  const wake = () => {
    dirty = true;
    if (!(raf || dead)) {
      last = 0;
      raf = requestAnimationFrame(loop);
    }
  };

  /* ---------- Size ---------- */

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    renderer.setSize(width, height, false);
    measure();
    frame();
    wake();
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  resize();
  snap();
  // Start with the near walls already out of the way
  moveWalls(() => 1);

  /* ---------- Checking ---------- */

  // With ?room-debug in the address, a handle for pointing the camera at any
  // spot from the console, for checking the model and taking stills. The
  // room that is drawing claims it each frame, so a room React threw away in
  // development cannot keep it.
  const debug = new URLSearchParams(window.location.search).has("room-debug")
    ? {
        look(
          x: number,
          y: number,
          z: number,
          azDeg: number,
          elDeg = 31,
          size = 1.5
        ) {
          selected = null;
          goal.az = azDeg * DEG;
          goal.el = elDeg * DEG;
          goal.size = size;
          goal.target.set(x, y, z);
          wake();
        },
        /** Jump to a moment of the live event that is playing, in seconds */
        liveSeek(seconds: number) {
          live?.seek(seconds, time);
        },
      }
    : undefined;

  /* ---------- Finding figures ---------- */

  const look = new Raycaster();
  const figRay = new Raycaster();
  figRay.layers.set(2);
  const at2 = new Vector2();
  const spot = new Vector3();
  const aim = new Vector3();

  /** True when one of a figure's points is in plain sight from the camera */
  const inSight = (f: Figure) => {
    for (const sight of f.sights) {
      aim.copy(sight);
      f.node.localToWorld(aim);
      spot.copy(aim).project(camera);
      at2.set(spot.x, spot.y);
      look.setFromCamera(at2, camera);
      const hit = look.intersectObjects(solids, false)[0];
      if (!hit) {
        continue;
      }
      let node: Object3D | null = hit.object;
      while (node) {
        if (node === f.node) {
          return true;
        }
        node = node.parent;
      }
      if (hit.distance >= look.ray.origin.distanceTo(aim) - 0.02) {
        return true;
      }
    }
    return false;
  };

  /** A wall a figure is on must be standing for it to count */
  const standing = (f: Figure) => {
    const wall = room.walls.find((w) => w.node === f.node.parent);
    return !wall || wall.up > 0.6;
  };

  const openFigures = () =>
    figs.figures.filter(
      (f) => !figFound.has(f.id) && f.node.visible && standing(f)
    );

  /** The hidden figure at a point on screen, if it can be seen. `reach` is
      how near, in pixels, a press has to land: more for a finger. */
  const figureAt = (x: number, y: number, reach: number) => {
    const box = canvas.getBoundingClientRect();
    const tall = (0.13 * box.height) / view.size;
    const open = openFigures();
    let best: Figure | undefined;
    let bestD = Math.max(reach, tall * 0.55);
    for (const f of open) {
      spot.copy(f.sights[0]);
      f.node.localToWorld(spot).project(camera);
      const sx = box.left + (spot.x * 0.5 + 0.5) * box.width;
      const sy = box.top + (-spot.y * 0.5 + 0.5) * box.height;
      const d = Math.hypot(sx - x, sy - y);
      if (d < bestD) {
        best = f;
        bestD = d;
      }
    }
    if (!best) {
      at2.set(
        ((x - box.left) / box.width) * 2 - 1,
        -((y - box.top) / box.height) * 2 + 1
      );
      figRay.setFromCamera(at2, camera);
      const hit = figRay.intersectObjects(
        open.map((f) => f.hit),
        false
      )[0];
      best = open.find((f) => f.hit === hit?.object);
    }
    return best && inSight(best) ? best : undefined;
  };

  // With ?figures=all, a handle for checking the spots from the console. The
  // room that is drawing claims it each frame, so a room React threw away in
  // development cannot keep it.
  let checker: object | undefined;
  if (
    (o.figuresReveal ||
      new URLSearchParams(window.location.search).has("room-debug")) &&
    !o.mini
  ) {
    const where = (f: Figure) => {
      const box = canvas.getBoundingClientRect();
      spot.copy(f.sights[0]);
      f.node.localToWorld(spot).project(camera);
      return {
        id: f.id,
        x: box.left + (spot.x * 0.5 + 0.5) * box.width,
        y: box.top + (-spot.y * 0.5 + 0.5) * box.height,
        seen: inSight(f),
      };
    };
    checker = {
      spots: () => figs.figures.map(where),
      look(id: string, azDeg: number, elDeg = 31, size = 1) {
        const f = figs.figures.find((x) => x.id === id);
        const node = id === "gold" ? figs.gold : f?.node;
        if (!node) {
          return;
        }
        node.getWorldPosition(aim);
        selected = null;
        goal.az = azDeg * DEG;
        goal.el = elDeg * DEG;
        goal.size = size;
        goal.target.copy(aim).setY(aim.y + 0.06);
        wake();
      },
      /** Points the camera at any spot in the room */
      point(
        x: number,
        y: number,
        z: number,
        azDeg: number,
        elDeg = 31,
        size = 1
      ) {
        selected = null;
        goal.az = azDeg * DEG;
        goal.el = elDeg * DEG;
        goal.size = size;
        goal.target.set(x, y, z);
        wake();
      },
      /** Stands a figure somewhere else, to photograph the model in the open */
      move(id: string, x: number, y: number, z: number, turn = 0) {
        const node = figs.figures.find((f) => f.id === id)?.node;
        if (node) {
          node.position.set(x, y, z);
          node.rotation.y = turn;
          node.updateMatrix();
          node.updateMatrixWorld(true);
          wake();
        }
      },
    };
  }

  const pickFigure = (f: Figure) => {
    figFound.add(f.id);
    if (!still) {
      popping.set(f.id, time);
      f.node.localToWorld(sparkFrom.copy(f.sights[0]));
      sparkAt = time;
    }
    showFigures();
    o.onFigure?.(f.id);
    wake();
  };

  /** The room that is drawing owns the checking handles */
  const claimHandles = () => {
    if (checker || debug) {
      Object.assign(window, {
        ...(checker ? { u26Figures: checker } : {}),
        ...(debug ? { u26Room: debug } : {}),
      });
    }
  };

  /* ---------- Live events ---------- */

  const loadLive = async () => {
    if (!live) {
      const made = (await import("./live-event")).createLive({
        scene,
        root: room.root,
        north: room.walls.find((w) => w.id === "n")?.node ?? room.root,
        mats,
        actors: room.actors,
        loose: () =>
          [...figs.figures.map((f) => f.node), figs.gold].filter(
            (node) => node.visible
          ),
        screens,
        holdCurtains: room.holdCurtains,
        goal,
        centre,
        fit: () => fit,
        aspect: () => width / height,
        sky: () => sky,
        confetti: () => {
          partyAt = time;
        },
        onStep: (step, name) => o.onLive?.(step, name),
      });
      live ??= made;
    }
    return live;
  };
  const showSouvenirs = (names: LiveName[]) => {
    if (mini || names.length === 0) {
      return;
    }
    loadLive()
      .then((l) => {
        if (!dead) {
          l.setSouvenirs(names);
          wake();
        }
      })
      .catch(() => undefined);
  };
  showSouvenirs(o.souvenirs ?? []);

  /* ---------- Pointer ---------- */

  const ray = new Raycaster();
  ray.layers.set(1);
  const ndc = new Vector2();
  const under = (clientX: number, clientY: number) => {
    const box = canvas.getBoundingClientRect();
    ndc.set(
      ((clientX - box.left) / box.width) * 2 - 1,
      -((clientY - box.top) / box.height) * 2 + 1
    );
    ray.setFromCamera(ndc, camera);
    const hits = room.actors.filter(shown).map((a) => a.hit);
    const hit = ray.intersectObjects(hits, false)[0];
    return (hit?.object.userData.actor as string | undefined) ?? null;
  };

  let overFigure = false;
  const setHover = (id: string | null) => {
    if (id === hovered) {
      return;
    }
    hovered = id;
    canvas.style.cursor = id || overFigure ? "pointer" : "grab";
    o.onHover?.(id);
    wake();
  };

  const select = (id: string | null) => {
    const was = selected;
    selected = id && byId.has(id) ? id : null;
    const actor = selected ? byId.get(selected) : undefined;
    if (actor) {
      // Swing round to the side the thing shows its face from
      if (!was) {
        backAz = goal.az;
      }
      actor.clickedAt = time;
      goal.az = nearest(actor.az, goal.az);
    } else {
      goal.az = backAz;
    }
    goal.el = EL;
    frame();
    wake();
  };

  const pointers = new Map<number, { x: number; y: number }>();
  let moved = 0;
  let pinch = 0;
  let downAt = 0;

  const limit = () => {
    // All the way round: the walls get out of the way
    goal.el = clamp(goal.el, 17 * DEG, 50 * DEG);
    goal.size = clamp(goal.size, 1.5, fit * 1.15);
    goal.target.x = clamp(goal.target.x, -0.5, ROOM.w + 0.5);
    goal.target.y = clamp(goal.target.y, -1.5, ROOM.h + 0.5);
    goal.target.z = clamp(goal.target.z, -0.5, ROOM.d + 0.5);
  };

  const pan = (dx: number, dy: number) => {
    axes(view.az, view.el);
    const perPx = view.size / height;
    goal.target
      .addScaledVector(right, -dx * perPx)
      .addScaledVector(up, dy * perPx);
  };

  /** The mouse resting over something: a find, a toy, or a figure */
  const hoverAt = (x: number, y: number) => {
    if (liveOn) {
      return;
    }
    const over = Boolean(figureAt(x, y, 10));
    if (over !== overFigure) {
      overFigure = over;
      canvas.style.cursor = over || hovered ? "pointer" : "grab";
    }
    // A figure comes first, as it does for a press: the thing it hides
    // behind stays as it is, and does not light up once the figure is gone
    setHover(over ? null : under(x, y));
  };

  let finger = false;
  const onDown = (e: PointerEvent) => {
    // The room is not the visitor's to turn while an event has the camera
    if (liveOn) {
      return;
    }
    finger = e.pointerType !== "mouse";
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      moved = 0;
      downAt = performance.now();
    } else {
      moved = 99;
      const [a, b] = [...pointers.values()];
      pinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
    canvas.style.cursor = "grabbing";
  };

  const twoFingers = (dx: number, dy: number) => {
    const [a, b] = [...pointers.values()];
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinch > 0 && dist > 0) {
      goal.size *= pinch / dist;
    }
    pinch = dist;
    pan(dx / 2, dy / 2);
  };

  const onMove = (e: PointerEvent) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) {
      if (e.pointerType === "mouse") {
        hoverAt(e.clientX, e.clientY);
      }
      return;
    }
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    prev.x = e.clientX;
    prev.y = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    if (pointers.size >= 2) {
      twoFingers(dx, dy);
    } else if (e.shiftKey || e.buttons === 2) {
      pan(dx, dy);
    } else if (moved > 6) {
      goal.az -= dx * 0.006;
      goal.el += dy * 0.004;
    }
    limit();
    wake();
  };

  /** A press that did not turn into a drag */
  const tap = (x: number, y: number) => {
    if (liveOn) {
      return;
    }
    // The figures first: they are small, and often stand in front of things
    const fig = figureAt(x, y, finger ? 34 : 16);
    if (fig) {
      pickFigure(fig);
      return;
    }
    const id = under(x, y);
    const actor = id ? byId.get(id) : undefined;
    if (!actor) {
      return;
    }
    actor.tap?.();
    if (actor.collect) {
      select(actor.id);
    } else {
      actor.clickedAt = time;
      wake();
    }
    o.onPick?.(actor.id, actor.collect, actor.cue?.());
  };

  const onUp = (e: PointerEvent) => {
    const had = pointers.delete(e.pointerId);
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    canvas.style.cursor = hovered || overFigure ? "pointer" : "grab";
    if (!had || pointers.size > 0) {
      return;
    }
    if (moved < 8 && performance.now() - downAt < 600) {
      tap(e.clientX, e.clientY);
    }
  };

  const onLeave = () => setHover(null);

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    goal.size *= Math.exp(clamp(e.deltaY, -120, 120) * 0.0016);
    limit();
    wake();
  };

  const onMenu = (e: Event) => e.preventDefault();
  const onShow = () => wake();

  // The miniature is one big button on the page: the page handles the press
  if (!mini) {
    canvas.style.cursor = "grab";
    canvas.style.touchAction = "none";
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("contextmenu", onMenu);
  }
  document.addEventListener("visibilitychange", onShow);

  // Let the first frame settle before the room is shown
  if (still) {
    step(0);
  }
  wake();

  return {
    select,
    home() {
      selected = null;
      backAz = AZ;
      goal.az = nearest(AZ, view.az);
      goal.el = EL;
      frame();
      wake();
    },
    setPose(next) {
      pose = next;
      frame();
      wake();
    },
    refit() {
      resize();
      step(0);
    },
    setAwake(awake) {
      asleep = !awake;
      if (awake) {
        wake();
      }
    },
    setDark(value) {
      dark = value;
      if (still) {
        night = value ? 1 : 0;
      }
      wake();
    },
    setFound(ids) {
      found = new Set(ids);
      wake();
    },
    setFigures(ids, fresh = false) {
      const had = goldOut;
      figFound = new Set(ids);
      const all = figFound.size >= FIGURE_COUNT;
      goldOut = all;
      showFigures();
      if (all && !had && fresh) {
        // Out comes the gold one, and the camera goes to have a look
        goldAt = still ? -1 : time;
        if (!still) {
          figs.gold.scale.setScalar(0.001);
        }
        figs.gold.getWorldPosition(aim);
        selected = null;
        goal.az = nearest(AZ + 0.5, view.az);
        goal.el = EL;
        goal.size = Math.min(fit, 1.6);
        goal.target.copy(aim).setY(aim.y + 0.12);
      }
      wake();
    },
    playLive(name) {
      if (mini || still) {
        return;
      }
      loadLive()
        .then((l) => {
          if (dead || l.active()) {
            return;
          }
          selected = null;
          setHover(null);
          pointers.clear();
          l.start(name, time);
          wake();
        })
        .catch(() => o.onLive?.("end", name));
    },
    stopLive() {
      live?.stop(time);
      wake();
    },
    setSouvenirs: showSouvenirs,
    setInsets(left, bottom) {
      if (insets.left === left && insets.bottom === bottom) {
        return;
      }
      insets.left = left;
      insets.bottom = bottom;
      frame();
      wake();
    },
    celebrate() {
      if (still) {
        return;
      }
      partyAt = time;
      wake();
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      sizes.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("contextmenu", onMenu);
      document.removeEventListener("visibilitychange", onShow);
      const seen = new Set<Material>();
      scene.traverse((node) => {
        const mesh = node as Mesh;
        mesh.geometry?.dispose();
        const list = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        for (const mat of list) {
          if (mat && !seen.has(mat)) {
            seen.add(mat);
            mat.dispose();
          }
        }
      });
      mats.hot.dispose();
      mats.steps.dispose();
      mats.foil.map?.dispose();
      screens.dispose();
      ryu?.dispose();
      claude?.dispose();
      renderer.dispose();
    },
  };
}
