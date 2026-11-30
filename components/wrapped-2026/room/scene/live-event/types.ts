import type { Object3D, Scene, Vector3 } from "three";
import type { LiveName, LiveStep } from "../../live";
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
