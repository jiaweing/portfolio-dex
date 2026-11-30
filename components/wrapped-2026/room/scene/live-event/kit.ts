import type { Euler, Matrix4, Quaternion, Vector3 } from "three";
import type { LiveName } from "../../live";
import type { Paper } from "./paper";
import type { LiveFx, LiveStage } from "./types";

/** The event that is playing */
export interface Run {
  name: LiveName;
  at: number;
  stopAt: number;
  body: boolean;
  spout: boolean;
}

/** What changes while an event plays, shared by the clock and the events */
export interface LiveState {
  run: Run | null;
  glitchAt: number;
  clean: boolean;
}

/** What createLive makes once and every event uses */
export interface LiveKit {
  s: LiveStage;
  paper: Paper;
  fx: LiveFx;
  saved: { az: number; el: number; size: number; target: Vector3 };
  m4: Matrix4;
  quat: Quaternion;
  turn: Euler;
  pos: Vector3;
  scl: Vector3;
  along: Vector3;
  FORWARD: Vector3;
  st: LiveState;
  aim: (
    az: number,
    elDeg: number,
    size: number,
    x: number,
    y: number,
    z: number
  ) => void;
}
