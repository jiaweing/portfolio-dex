import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import type { LiveName } from "../live";
import { createDrift } from "./live-event/drift";
import { createFloat } from "./live-event/float";
import type { LiveKit, LiveState } from "./live-event/kit";
import { createPaper } from "./live-event/paper";
import { createSouvenirs } from "./live-event/souvenirs";
import type { LiveFx, LiveStage } from "./live-event/types";
import { clamp, DEG, DIPS, DUR, nearest, OUTRO, WARN } from "./live-event/util";
import { createWhale } from "./live-event/whale";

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

export type { LiveFx, LiveStage } from "./live-event/types";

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

  const st: LiveState = { run: null, glitchAt: 0, clean: true };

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

  const k: LiveKit = {
    s,
    paper,
    fx,
    saved,
    m4,
    quat,
    turn,
    pos,
    scl,
    along,
    FORWARD,
    st,
    aim,
  };
  const { whaleStart, whaleStep, whaleEnd } = createWhale(k);
  const { floatStart, floatStep, floatLate, floatEnd } = createFloat(k);
  const { driftStart, driftStep, driftEnd } = createDrift(k);
  const setSouvenirs = createSouvenirs(k);

  /* ----- The clock ----- */

  const starts: Record<LiveName, (time: number) => void> = {
    whale: whaleStart,
    float: floatStart,
    drift: driftStart,
  };

  const finish = (time: number) => {
    if (!st.run) {
      return;
    }
    const { name } = st.run;
    st.run = null;
    whaleEnd(time);
    floatEnd();
    driftEnd();
    s.screens.glitch(0, 0);
    st.clean = true;
    fx.light = 1;
    fx.night = null;
    fx.glow = 0;
    s.onStep?.("end", name);
  };

  const stop = (time: number) => {
    if (!st.run || st.run.stopAt >= 0) {
      return;
    }
    st.run.stopAt = time;
    // The camera goes back to where the visitor left it
    s.goal.az = saved.az;
    s.goal.el = saved.el;
    s.goal.size = saved.size;
    s.goal.target.copy(saved.target);
    s.holdCurtains(null);
    s.screens.glitch(0, 0);
    st.clean = true;
    s.onStep?.("outro", st.run.name);
  };

  /** The warning: the lights dip and the monitors tear */
  const warn = (t: number, time: number) => {
    fx.light = DIPS.some((d) => t > d && t < d + 0.12) ? 0.62 : 1;
    if (time - st.glitchAt > 0.09) {
      st.glitchAt = time;
      st.clean = false;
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
    if (!st.run) {
      return 1;
    }
    if (st.run.stopAt < 0 && time - st.run.at - WARN >= DUR[st.run.name]) {
      stop(time);
    }
    return st.run.stopAt < 0 ? 0 : clamp((time - st.run.stopAt) / OUTRO);
  };

  return {
    active: () => st.run !== null,
    start(name: LiveName, time: number) {
      if (st.run) {
        return;
      }
      saved.az = s.goal.az;
      saved.el = s.goal.el;
      saved.size = s.goal.size;
      saved.target.copy(s.goal.target);
      st.run = { name, at: time, stopAt: -1, body: false, spout: false };
    },
    stop,
    /** Jumps to a moment of the event, for checking it and taking stills */
    seek(seconds: number, time: number) {
      if (st.run) {
        st.run.at = time - WARN - seconds;
      }
    },
    setSouvenirs,
    /** Called every frame, event or not */
    idle(_time: number) {
      // The keepsakes sit still, so nothing to do between events
    },
    /** Moves the event on. Null when nothing is happening. */
    update(time: number): LiveFx | null {
      if (!st.run) {
        return null;
      }
      const t = time - st.run.at;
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
      if (!st.run.body) {
        st.run.body = true;
        if (st.run.name !== "drift") {
          s.screens.glitch(0, 0);
          st.clean = true;
        }
        starts[st.run.name](time);
        s.onStep?.("body", st.run.name);
      }
      play(st.run.name, T, time, out);
      return fx;
    },
    late() {
      if (st.run?.name === "float" && st.run.body) {
        floatLate();
      }
    },
  };
}

export type Live = ReturnType<typeof createLive>;
