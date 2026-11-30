import { InstancedMesh, OctahedronGeometry } from "three";
import { HOME_AZ, WINDOW } from "../build";
import { easeInOut } from "../kit";
import type { LiveKit } from "./kit";
import { buildWhale } from "./models";
import { clamp, hash, smooth, track } from "./util";
import { whaleAtWindow } from "./window";

/** The whale: it swims past behind the room, looks in, and blows confetti */
export function createWhale(k: LiveKit) {
  const { s, paper, fx, m4, quat, turn, pos, scl, st, aim } = k;

  /* ----- The whale ----- */

  const swim = { x: -12, y: 2.25, tilt: 0, blink: 0 };
  let whale: ReturnType<typeof buildWhale> | undefined;
  let school: InstancedMesh | undefined;
  const SCHOOL = 16;
  const WHALE_Z = -2.4;
  const whaleGuest = whaleAtWindow(swim);

  const whaleStart = (time: number) => {
    if (!whale) {
      whale = buildWhale(paper);
      s.scene.add(whale.whale);
      school = new InstancedMesh(
        new OctahedronGeometry(1, 0),
        s.mats.foil,
        SCHOOL
      );
      school.frustumCulled = false;
      s.scene.add(school);
    }
    s.holdCurtains(true);
    s.screens.setPassing(whaleGuest, time, s.sky());
  };

  const whaleStep = (T: number, time: number, out: number) => {
    if (!(whale && school)) {
      return;
    }
    const leave = smooth((T - 17) / 6);
    swim.x = track(
      [
        [0, -12],
        [9, -1.2],
        [17.5, 4.1],
        [26, 17],
      ],
      T
    );
    swim.y = 2.25 + Math.sin(T * 0.7) * 0.16 + leave * 2.3;
    swim.tilt = Math.sin(T * 0.7 + 1) * 0.035 + smooth((T - 17) / 4) * 0.2;
    swim.blink = clamp(1 - Math.abs(T - 12.3) / 0.16);
    const show = T >= 0;
    whale.whale.visible = show;
    school.visible = show;
    // Skipped: it folds itself away
    const size = Math.max(0.001, 1 - easeInOut(out));
    whale.whale.position.set(swim.x, swim.y, WHALE_Z);
    whale.whale.rotation.z = swim.tilt;
    whale.whale.scale.setScalar(size);
    whale.tail.rotation.z = Math.sin(T * 2.2) * 0.3;
    whale.fins.forEach((fin, i) => {
      fin.rotation.x = Math.sin(T * 1.1 + i) * 0.16 * (i === 0 ? 1 : -1);
    });
    for (let i = 0; i < SCHOOL; i++) {
      pos.set(
        swim.x - 4.4 - (i % 8) * 0.5 + Math.sin(T * 1.3 + i) * 0.14,
        swim.y - 0.7 + hash(i) * 1.7 + Math.sin(T * 2 + i * 2) * 0.07,
        WHALE_Z + (hash(i + 20) - 0.5) * 1.3
      );
      turn.set(0, Math.sin(T * 5 + i) * 0.4, 0);
      quat.setFromEuler(turn);
      scl.set(0.13, 0.06, 0.02).multiplyScalar(size * (0.7 + hash(i + 40)));
      school.setMatrixAt(i, m4.compose(pos, quat, scl));
    }
    school.instanceMatrix.needsUpdate = true;
    s.screens.snow(time, s.sky());

    // Its shadow crosses the room as it goes over
    const over = clamp(1 - ((swim.x - 1.6) / 6.5) ** 2);
    fx.light = 1 - 0.34 * over * (1 - out);
    fx.pace = 1.5;
    if (out > 0 || T < 0) {
      return;
    }
    if (T >= 19.2 && st.run && !st.run.spout) {
      st.run.spout = true;
      s.confetti();
    }
    whaleCamera(T);
  };

  /** Wide to watch it come, up to the glass as it looks in, wide to see it go */
  const whaleCamera = (T: number) => {
    const fit = s.fit();
    if (T < 8.3) {
      aim(
        HOME_AZ + 0.1,
        23,
        fit * 1.32,
        s.centre.x,
        s.centre.y + 0.8,
        s.centre.z
      );
    } else if (T < 16.3) {
      // Up to the glass, to be looked at
      const size = Math.max(2.9, 1.5 / s.aspect());
      aim(-0.16, 15, size, WINDOW.x - 0.05, 1.52, 0.3);
    } else {
      aim(
        HOME_AZ + 0.3,
        21,
        fit * 1.42,
        s.centre.x + 0.6,
        s.centre.y + 1.15,
        s.centre.z
      );
    }
  };

  const whaleEnd = (time: number) => {
    if (whale && school) {
      whale.whale.visible = false;
      school.visible = false;
    }
    s.holdCurtains(null);
    s.screens.setPassing(null, time, s.sky());
  };

  return { whaleStart, whaleStep, whaleEnd };
}
