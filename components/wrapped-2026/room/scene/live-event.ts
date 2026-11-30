import {
  Color,
  Euler,
  IcosahedronGeometry,
  Matrix4,
  MeshBasicMaterial,
  MeshToonMaterial,
  OctahedronGeometry,
  PointLight,
  Quaternion,
  Vector3,
} from "three";
import type { LiveName } from "../live";
import { easeInOut } from "./kit";
import { createBackdrop } from "./live-event/backdrop";
import { createCloud, createRings } from "./live-event/fx";
import type { Cue, LiveKit, LiveShow, LiveState } from "./live-event/kit";
import { createLaunch } from "./live-event/launch";
import { createPaper } from "./live-event/paper";
import { createProps } from "./live-event/props";
import { createRift } from "./live-event/rift";
import { createSouvenirs } from "./live-event/souvenirs";
import { createStrike } from "./live-event/strike";
import type { LiveFx, LiveStage } from "./live-event/types";
import {
  clamp,
  DEG,
  DUR,
  knock,
  nearest,
  OUTRO,
  WARN,
} from "./live-event/util";

/* The live events: now and then, for someone who has left the room open a
   good while, or who asks for one, something big happens once and is gone.

   - strike: a meteor storm. A shield goes up round the room and takes nine
     hits before it breaks, then the room charges up and shoots the big one
     out of the sky.
   - launch: the room is a rocket. It lifts off, dodges through an asteroid
     field, rams the one it cannot dodge, jumps home at warp speed and lands
     on its own flames.
   - rift: a hole tears open over the room and swallows everything in it, one
     thing at a time, then the room itself. A beat of dark, and it all comes
     back out with a bang.

   Each starts with a countdown (alarm, the lights dip, the monitors tear),
   takes the camera for about twenty seconds of hard cuts, and then hands it
   back with everything exactly where it was. Nothing here is made until the
   first event plays or a souvenir has to be shown. */

export type { LiveFx, LiveStage } from "./live-event/types";

const ALARM = new Color(0.9, 0.12, 0.1);
const WHITE = new Color(1, 1, 1);
/** Three, two, one: the same before every event */
const COUNT: Cue[] = [
  { at: -WARN, sfx: "alarm" },
  { at: -3, say: "3", sfx: "tick", count: true },
  { at: -2, say: "2", sfx: "tick", count: true },
  { at: -1, say: "1", sfx: "tick", count: true },
];

/** Screen directions for a camera at this angle: right, up, toward it */
function axes(az: number, el: number, r: Vector3, u: Vector3, d: Vector3) {
  d.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  r.set(Math.cos(az), 0, -Math.sin(az));
  u.crossVectors(d, r).normalize();
}

/* ---------- Running them ---------- */

export function createLive(s: LiveStage) {
  const fx: LiveFx = {
    light: 1,
    night: null,
    glow: 0,
    pace: 1.4,
    cut: false,
    shake: 0,
  };
  const saved = { az: 0, el: 0, size: 0, target: new Vector3() };
  const st: LiveState = { run: null, glitchAt: 0, clean: true };

  const sky = createBackdrop(s.scene);
  const sparks = createCloud(
    new OctahedronGeometry(1, 0),
    new MeshBasicMaterial(),
    420
  );
  const puffs = createCloud(
    new IcosahedronGeometry(1, 1),
    new MeshToonMaterial({ gradientMap: s.mats.steps }),
    90
  );
  const rings = createRings(s.scene, 8);
  const lamp = new PointLight(0xff_ff_ff, 0, 18, 1.2);
  s.scene.add(sparks.mesh, puffs.mesh, lamp);

  const turn = new Euler();
  const pos = new Vector3();
  const right = new Vector3();
  const up = new Vector3();
  const dir = new Vector3();
  const side = new Vector3();
  const rise = new Vector3();
  const rel = new Vector3();
  /** 1 while an event has the room, falling to 0 as it is skipped */
  let fade = 1;
  let painted = false;
  let flashed = 0;
  const flashInk = new Color(1, 1, 1);
  let lastT = 0;
  let lastOut = 0;

  const k: LiveKit = {
    s,
    paper: createPaper(s.mats),
    fx,
    saved,
    m4: new Matrix4(),
    quat: new Quaternion(),
    turn,
    pos,
    scl: new Vector3(),
    along: new Vector3(),
    st,
    sky,
    sparks,
    puffs,
    rings,
    lamp,
    props: createProps(s),
    right,
    up,
    dir,
    basis: (az, elDeg) => axes(az, elDeg * DEG, right, up, dir),
    aim: (shot, az, elDeg, size, x, y, z) => {
      if (!st.run || st.run.stopAt >= 0) {
        return;
      }
      if (st.run.shot !== shot) {
        st.run.shot = shot;
        fx.cut = true;
      }
      s.goal.az = nearest(az, s.goal.az);
      s.goal.el = elDeg * DEG;
      s.goal.size = size;
      s.goal.target.set(x, y, z);
    },
    pose: (x, y, z, rx, rz, sx = 1, sy = sx, sz = sx) => {
      const f = fade;
      turn.set(rx * f, 0, rz * f);
      s.root.rotation.copy(turn);
      s.root.scale.set(1 + (sx - 1) * f, 1 + (sy - 1) * f, 1 + (sz - 1) * f);
      // Turned and squashed about the middle of the room, not its corner
      pos.copy(s.centre).multiply(s.root.scale).applyEuler(turn);
      s.root.position.copy(s.centre).sub(pos);
      s.root.position.x += x * f;
      s.root.position.y += y * f;
      s.root.position.z += z * f;
    },
    paint: (look, time) => {
      painted = true;
      sky.look(look, fade, time, s.aspect(), s.pixels());
    },
    flash: (amount, ink = WHITE) => {
      if (amount > flashed) {
        flashed = amount;
        flashInk.copy(ink);
      }
    },
    onScreen: (p) => {
      axes(s.view.az, s.view.el, side, rise, rel);
      const half = s.view.size / 2;
      rel.copy(p).sub(s.view.target);
      return [rel.dot(side) / half, rel.dot(rise) / half];
    },
    confetti: () => {
      if (st.run && !st.run.confetti) {
        st.run.confetti = true;
        s.confetti();
      }
    },
  };

  /* ----- The events, each made the first time it plays ----- */

  const makers: Record<LiveName, (kit: LiveKit) => LiveShow> = {
    strike: createStrike,
    launch: createLaunch,
    rift: createRift,
  };
  const shows: Partial<Record<LiveName, LiveShow>> = {};
  const showOf = (name: LiveName) => {
    const show = shows[name] ?? makers[name](k);
    shows[name] = show;
    return show;
  };
  const setSouvenirs = createSouvenirs(k);

  /* ----- The clock ----- */

  const calm = () => {
    fx.light = 1;
    fx.night = null;
    fx.glow = 0;
    fx.pace = 1.4;
    fx.cut = false;
    fx.shake = 0;
  };

  const clearScraps = () => {
    sparks.mesh.visible = false;
    puffs.mesh.visible = false;
    rings.begin();
    rings.end();
  };

  const finish = (time: number) => {
    if (!st.run) {
      return;
    }
    const { name, body } = st.run;
    st.run = null;
    if (body) {
      showOf(name).end(time);
    }
    k.props.restore();
    k.props.forget();
    s.root.position.set(0, 0, 0);
    s.root.rotation.set(0, 0, 0);
    s.root.scale.set(1, 1, 1);
    sky.off();
    clearScraps();
    lamp.intensity = 0;
    s.screens.glitch(0, 0);
    st.clean = true;
    calm();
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
    s.screens.glitch(0, 0);
    st.clean = true;
    s.onStep?.("outro", st.run.name);
  };

  /** The countdown: red on every number, the lights dip, the monitors tear */
  const warn = (T: number, time: number) => {
    const beat = Math.max(
      knock(T, -3, 0.7),
      knock(T, -2, 0.7),
      knock(T, -1, 0.7)
    );
    fx.light = 1 - 0.42 * beat;
    fx.shake = 0.004 * beat;
    k.flash(0.2 * beat, ALARM);
    if (time - st.glitchAt > 0.09) {
      st.glitchAt = time;
      st.clean = false;
      s.screens.glitch(0.3 + (0.7 * (T + WARN)) / WARN, Math.floor(time * 11));
    }
  };

  /** Calls out every beat whose moment has come. `from` is how many beats
      come before this list. */
  const callBeats = (cues: Cue[], T: number, from: number) => {
    const run = st.run;
    if (!run) {
      return;
    }
    while (run.beat - from < cues.length && run.beat >= from) {
      const { at, ...beat } = cues[run.beat - from];
      if (at > T) {
        return;
      }
      s.onBeat?.(beat, run.name);
      run.beat++;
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

  /** The event itself, once the countdown is done */
  const play = (show: LiveShow, T: number, time: number, out: number) => {
    const run = st.run;
    if (!run) {
      return;
    }
    if (!run.body) {
      run.body = true;
      s.screens.glitch(0, 0);
      st.clean = true;
      k.props.capture();
      show.start(time);
      s.onStep?.("body", run.name);
    }
    if (out === 0) {
      callBeats(show.cues, T, COUNT.length);
    }
    show.step(T, time, out);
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
      st.run = {
        name,
        at: time,
        stopAt: -1,
        body: false,
        beat: 0,
        shot: 0,
        confetti: false,
      };
    },
    stop,
    /** Jumps to a moment of the event, for checking it and taking stills.
        The beats it jumps over are not called out. */
    seek(seconds: number, time: number) {
      if (!st.run) {
        return;
      }
      st.run.at = time - WARN - seconds;
      const cues = showOf(st.run.name).cues;
      st.run.beat =
        COUNT.filter((c) => c.at <= seconds).length +
        cues.filter((c) => c.at <= seconds).length;
      st.run.confetti = false;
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
      const run = st.run;
      const T = time - run.at - WARN;
      calm();
      const out = winding(time);
      if (out >= 1) {
        finish(time);
        return null;
      }
      lastT = T;
      lastOut = out;
      fade = 1 - easeInOut(out);
      painted = false;
      flashed = 0;
      lamp.intensity = 0;
      sparks.begin();
      puffs.begin();
      rings.begin();
      if (out === 0) {
        callBeats(COUNT, T, 0);
      }
      if (T >= 0) {
        play(showOf(run.name), T, time, out);
      } else if (out === 0) {
        warn(T, time);
      }
      sparks.end();
      puffs.end();
      rings.end();
      // Skipped: the loose scraps are simply gone
      if (out > 0.3) {
        clearScraps();
      }
      if (!painted) {
        sky.off();
      }
      sky.flash(flashed * fade, flashInk);
      lamp.intensity *= fade;
      fx.shake *= fade;
      return fx;
    },
    late() {
      const run = st.run;
      if (!run?.body) {
        return;
      }
      showOf(run.name).late?.(lastT, lastOut);
      if (lastOut > 0) {
        k.props.settle(easeInOut(lastOut));
      }
    },
  };
}

export type Live = ReturnType<typeof createLive>;
