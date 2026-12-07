import type { Camera, Object3D, Scene, Vector3 } from "three";
import type { LiveBeat, LiveName, LiveStep } from "../../live";
import type { SkyPhase } from "../../season";
import type { Actor } from "../builders/base";
import type { Mats } from "../kit";
import type { Screens } from "../screens";

/** What an event asks of the room's light and camera this frame */
export interface LiveFx {
  /** Multiplies the daylight: under 1 while something blocks it */
  light: number;
  /** 0 to 1 to force day or night, or null to leave the visitor's own */
  night: number | null;
  /** Extra from the coloured strip lights */
  glow: number;
  /** How quickly the camera follows: slow glides, quick whips */
  pace: number;
  /** The camera jumps straight to where it is heading: a cut to a new shot */
  cut: boolean;
  /** How hard the picture shakes, as a share of its height */
  shake: number;
}

/** Where the camera is, or is heading */
export interface LiveView {
  az: number;
  el: number;
  size: number;
  target: Vector3;
}

export interface LiveStage {
  scene: Scene;
  /** The whole room, which the events lift, tip and squash */
  root: Object3D;
  /** The window wall, for the souvenirs on the air conditioner */
  north: Object3D;
  mats: Mats;
  actors: Actor[];
  /** Loose little things that are not actors but go flying with the rest:
      the hidden figures still standing about, and the gold one */
  loose: () => Object3D[];
  screens: Screens;
  /** Holds the curtains open or shut while an event needs the window, and
      hands them back to the visitor with null */
  holdCurtains: (value: boolean | null) => void;
  /** Where the camera is heading; the events write this while they run */
  goal: LiveView;
  /** Where the camera is this frame */
  view: LiveView;
  /** The camera itself, for things that must face it */
  camera: Camera;
  centre: Vector3;
  /** The view height that holds the whole room */
  fit: () => number;
  aspect: () => number;
  /** How many pixels tall the picture is drawn */
  pixels: () => number;
  sky: () => SkyPhase;
  confetti: () => void;
  onStep?: (step: LiveStep, name: LiveName) => void;
  /** A word to stamp across the room, a sound to play, or both */
  onBeat?: (beat: LiveBeat, name: LiveName) => void;
}
