import {
  type Euler,
  InstancedMesh,
  type Matrix4,
  OctahedronGeometry,
  type Quaternion,
  type Vector3,
} from "three";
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

/** What createLiveEvents makes once and every event uses */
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
  /** Sends the camera round to `az` (by the shorter way), `elDeg` up, at
      `size`, looking at (x, y, z) */
  aim: (
    az: number,
    elDeg: number,
    size: number,
    x: number,
    y: number,
    z: number
  ) => void;
}

/** Many small foil diamonds in one draw call, placed each frame by the
    event that owns them, so never culled */
export function foilSwarm(s: LiveStage, count: number) {
  const swarm = new InstancedMesh(
    new OctahedronGeometry(1, 0),
    s.mats.foil,
    count
  );
  swarm.frustumCulled = false;
  s.scene.add(swarm);
  return swarm;
}
