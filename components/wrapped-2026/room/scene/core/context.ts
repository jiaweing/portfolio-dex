import type {
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  OrthographicCamera,
  PointLight,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import type { LiveName } from "../../live";
import type { Actor, Room } from "../build";
import type { buildFigures, Figure } from "../figures";
import type { Mats } from "../kit";
import type { Live } from "../live-event";
import type { Screens } from "../screens";
import type { RoomState } from "./state";
import type { Pose, RoomOptions } from "./types";
import type { Ease } from "./util";

/** Where the camera is, or is heading */
export interface View {
  az: number;
  el: number;
  size: number;
  target: Vector3;
}

/** One scrap of confetti */
export interface Bit {
  x: number;
  z: number;
  y: number;
  fall: number;
  spin: number;
  sway: number;
}

/** Everything createRoom made, shared by the parts in core/. Each part is
    made in the same order as the sections of the one long createRoom were,
    and reads what it needs from here, the way those closures did. */
export interface Core {
  o: RoomOptions;
  canvas: HTMLCanvasElement;
  label?: HTMLElement;
  still: boolean;
  mini: boolean;
  renderer: WebGLRenderer;
  mats: Mats;
  screens: Screens;
  room: Room;
  scene: Scene;
  st: RoomState;

  // Figures (figures.ts)
  figs: ReturnType<typeof buildFigures>;
  /** Figures caught mid pop, and when they were picked up */
  popping: Map<string, number>;
  showFigures: () => void;
  /** Everything solid, for telling whether a figure can be seen */
  solids: Mesh[];
  sparks: InstancedMesh;
  sparkFrom: Vector3;
  sparkWays: Vector3[];

  // The things that can be found (index.ts)
  byId: Map<string, Actor>;
  paint: Map<string, Mesh[]>;

  // Light (light.ts)
  hemi: HemisphereLight;
  sun: DirectionalLight;
  strip: PointLight;
  desk: PointLight;
  applyLight: (time: number) => void;

  // Confetti (confetti.ts)
  confetti: InstancedMesh;
  bits: Bit[];

  // Camera (camera.ts)
  camera: OrthographicCamera;
  centre: Vector3;
  view: View;
  goal: View;
  /** Half the room's widest reach across and up the screen, any way round */
  ext: { w: number; h: number };
  insets: { left: number; bottom: number };
  right: Vector3;
  up: Vector3;
  dir: Vector3;
  axes: (az: number, el: number) => void;
  measure: () => void;
  posed: (p: Pose) => void;
  frame: () => void;
  placeCamera: () => void;
  snap: () => void;

  // The loop (loop.ts)
  moveWalls: (ease: Ease) => void;
  /** False while the wall a thing hangs on is out of the way */
  shown: (actor: Actor) => boolean;
  step: (dt: number) => void;
  wake: () => void;
  resize: () => void;

  // Finding figures (finding.ts)
  spot: Vector3;
  aim: Vector3;
  inSight: (f: Figure) => boolean;
  figureAt: (x: number, y: number, reach: number) => Figure | undefined;
  pickFigure: (f: Figure) => void;

  // Checking handles (checking.ts)
  claimHandles: () => void;

  // Live events (live.ts)
  loadLive: () => Promise<Live>;
  showSouvenirs: (names: LiveName[]) => void;

  // Pointer (pointer.ts)
  setHover: (id: string | null) => void;
  select: (id: string | null) => void;
  pointers: Map<number, { x: number; y: number }>;
  onDown: (e: PointerEvent) => void;
  onMove: (e: PointerEvent) => void;
  onUp: (e: PointerEvent) => void;
  onLeave: () => void;
  onWheel: (e: WheelEvent) => void;
  onMenu: (e: Event) => void;
  onShow: () => void;
}
