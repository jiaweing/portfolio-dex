import { InstancedMesh, OctahedronGeometry, Vector3 } from "three";
import { easeInOut } from "../kit";
import type { LiveKit } from "./kit";
import { buildPlanet } from "./models";
import { clamp, DEG, DUR, hash, smooth } from "./util";

/** Adrift: the room slips out among the stars, past a paper planet */
export function createDrift(k: LiveKit) {
  const { s, paper, fx, saved, m4, quat, turn, pos, scl, along, FORWARD, st } =
    k;

  /* ----- Adrift ----- */

  let planet: ReturnType<typeof buildPlanet> | undefined;
  let stars: InstancedMesh | undefined;
  let comets: InstancedMesh | undefined;
  const STARS = 80;
  const COMETS = 6;
  const side = new Vector3();
  const away = new Vector3();

  const driftStart = () => {
    if (!planet) {
      planet = buildPlanet(paper);
      s.scene.add(planet.planet);
      stars = new InstancedMesh(
        new OctahedronGeometry(1, 0),
        s.mats.foil,
        STARS
      );
      comets = new InstancedMesh(
        new OctahedronGeometry(1, 0),
        s.mats.foil,
        COMETS
      );
      stars.frustumCulled = false;
      comets.frustumCulled = false;
      s.scene.add(stars, comets);
    }
    // Everything out there is placed by where the camera will be looking from
    const az = saved.az + 0.5;
    side.set(Math.cos(az), 0, -Math.sin(az));
    away.set(-Math.sin(az), 0, -Math.cos(az));
  };

  const driftStep = (T: number, time: number, out: number) => {
    const on = smooth(T / 3) * (1 - smooth((T - (DUR.drift - 3)) / 2.8));
    const amount = on * (1 - easeInOut(out));
    fx.night = amount > 0.02 ? 1 : null;
    fx.glow = 0.7 * amount;
    fx.pace = 1.3;

    // The picture tears on the way out, then comes back
    if (T < 2.4 && time - st.glitchAt > 0.09) {
      st.glitchAt = time;
      s.screens.glitch(0.9 * (1 - T / 2.4), Math.floor(time * 11));
    } else if (T >= 2.4 && !st.clean) {
      st.clean = true;
      s.screens.glitch(0, 0);
    }

    // The room tips and bobs about its own middle
    turn.set(
      Math.sin(T * 0.45) * 0.05 * amount,
      0,
      Math.sin(T * 0.33 + 1) * 0.07 * amount
    );
    s.root.rotation.copy(turn);
    s.root.position
      .copy(s.centre)
      .sub(pos.copy(s.centre).applyEuler(turn))
      .setY(s.root.position.y + Math.sin(T * 0.6) * 0.14 * amount);

    driftSky(T, amount);
    if (out > 0) {
      return;
    }
    s.goal.az = saved.az + 0.25 * on + T * 0.02;
    s.goal.el = 24 * DEG;
    s.goal.size = s.fit() * (1 + 0.62 * on);
    s.goal.target.copy(s.centre);
  };

  /** What is out there: the planet, the stars, and now and then a comet */
  const driftSky = (T: number, amount: number) => {
    if (planet && stars && comets) {
      const show = amount > 0.01;
      planet.planet.visible = show;
      stars.visible = show;
      comets.visible = show;
      const go = clamp(T / DUR.drift);
      planet.planet.position
        .copy(s.centre)
        .addScaledVector(away, 7.5)
        .addScaledVector(side, -10 + go * 19)
        .setY(5.4 - go * 2.2);
      planet.planet.scale.setScalar(Math.max(0.001, 1.5 * amount));
      planet.spin.rotation.y = T * 0.25;
      for (let i = 0; i < STARS; i++) {
        pos
          .copy(s.centre)
          .addScaledVector(away, 1.5 + hash(i) * 9)
          .addScaledVector(side, (hash(i + 100) - 0.5) * 26 - go * 2)
          .setY(-5 + hash(i + 200) * 14);
        const twinkle = 0.6 + 0.4 * Math.sin(T * (1 + hash(i + 300) * 2) + i);
        turn.set(0, T * 0.5 + i, 0);
        quat.setFromEuler(turn);
        scl.setScalar((0.03 + hash(i + 400) * 0.05) * twinkle * amount);
        stars.setMatrixAt(i, m4.compose(pos, quat, scl));
      }
      stars.instanceMatrix.needsUpdate = true;
      // Now and then something small and bright goes by
      along.copy(side).setY(-0.42).normalize();
      quat.setFromUnitVectors(FORWARD, along);
      for (let i = 0; i < COMETS; i++) {
        const p = (T - (2.5 + i * 3.4)) / 1.7;
        const live = p > 0 && p < 1 ? Math.sin(p * Math.PI) : 0;
        pos
          .copy(s.centre)
          .addScaledVector(away, 4 + hash(i + 500) * 3)
          .addScaledVector(side, -9 + hash(i + 600) * 8)
          .setY(6.5 - hash(i + 700) * 2)
          .addScaledVector(along, p * 11);
        scl.set(0.05, 0.05, 1.5).multiplyScalar(live * amount + 0.0001);
        comets.setMatrixAt(i, m4.compose(pos, quat, scl));
      }
      comets.instanceMatrix.needsUpdate = true;
    }
  };

  const driftEnd = () => {
    s.root.rotation.set(0, 0, 0);
    s.root.position.set(0, 0, 0);
    if (planet && stars && comets) {
      planet.planet.visible = false;
      stars.visible = false;
      comets.visible = false;
    }
  };

  return { driftStart, driftStep, driftEnd };
}
