import {
  DirectionalLight,
  HemisphereLight,
  type MeshBasicMaterial,
  PointLight,
} from "three";
import { lerp } from "@/lib/math";
import { skyPhase } from "../../season";
import { ROOM } from "../builders/base";
import { FOIL_SPEED, foilAt, oklch } from "../kit";
import type { Core } from "./context";
import { switchedLight } from "./switched";
import { createWindowLight } from "./window-light";

/** Day and night: the sky light, the sun, and the two lamps */
export function createLight(
  c: Core
): Pick<
  Core,
  "hemi" | "sun" | "strip" | "desk" | "windowLight" | "applyLight"
> {
  const { o, room, screens, scene, st } = c;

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
  // Well above the desk, so it lights the whole top and not one hot spot
  const desk = new PointLight(0xff_ff_ff, 0, 5, 1.5);
  desk.position.set(1.4, 1.5, 0.62);
  scene.add(hemi, sun, sun.target, strip, desk);
  // What comes in through the window once the lights are off
  const north = room.walls.find((w) => w.id === "n");
  const windowLight = createWindowLight(scene, north?.node ?? room.root);

  /* A surface shows its own colour when what falls on it adds up to pi:
     three.js divides by pi. The sky light and the sun together stay just
     under that (1.3 + 1.75 = 3.05), so a white thing facing the sun is
     nearly white and every tone below it shows. Any more and whites and
     creams all clip to the same flat white, with no shading left. */
  const DAY = {
    sky: oklch(1, 0.01, 90),
    ground: oklch(0.9, 0.05, 80),
    hemi: 1.3,
    sun: oklch(0.98, 0.03, 85),
    sunPower: 1.75,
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
    desk: 1.5,
  };
  // The light switch and the curtains, laid over the numbers above
  const switched = switchedLight(
    { hemi, sun, strip, desk, window: windowLight },
    room.power,
    DAY
  );
  let skyAt = 0;
  const applyLight = (time: number) => {
    hemi.color.copy(DAY.sky).lerp(NIGHT.sky, st.night);
    hemi.groundColor.copy(DAY.ground).lerp(NIGHT.ground, st.night);
    hemi.intensity = lerp(DAY.hemi, NIGHT.hemi, st.night);
    sun.color.copy(DAY.sun).lerp(NIGHT.sun, st.night);
    sun.intensity = lerp(DAY.sunPower, NIGHT.sunPower, st.night);
    strip.intensity = NIGHT.strip * st.night;
    desk.intensity = NIGHT.desk * st.night;
    // The colours of the strips, which a secret may have pushed on
    const along = (time * FOIL_SPEED + room.secrets.mood.rush) * 0.5;
    strip.color.copy(foilAt(along + 0.55));
    desk.color.copy(foilAt(along + 0.1));
    // The window follows the visitor's own clock, not the site's theme,
    // unless the room was told which sky to show
    if (o.sky) {
      st.sky = o.sky();
    } else if (time - skyAt > 60) {
      skyAt = time;
      st.sky = skyPhase();
    }
    // And so does the doorway: both show the same sky
    const want = screens.skies[st.sky].tex;
    for (const pane of [room.glass, room.doorway]) {
      const mat = pane.material as MeshBasicMaterial;
      if (mat.map !== want) {
        mat.map = want;
        mat.needsUpdate = true;
      }
    }
    switched(time, st.sky);
  };

  return { hemi, sun, strip, desk, windowLight, applyLight };
}
