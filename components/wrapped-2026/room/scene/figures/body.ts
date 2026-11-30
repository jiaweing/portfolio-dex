import { type Object3D, TorusGeometry } from "three";
import { C, group, type V3 } from "../build";
import { box, INK, oklch, shape } from "../kit";
import { head } from "./head";
import type { Look, Pose, Prop } from "./look";
import { lathe, orb, pill, ring, tube } from "./parts";
import type { Slouch } from "./pose";

/* ---------- The body ---------- */

/** Standing, the hips are this high; sitting, they drop to the seat */
const HIP = 0.041;
const SIT_HIP = 0.0125;

/** A chunky white trainer, built standing with its ankle on (0, 0.011, 0) */
function shoe(parent: Object3D, look: Look, at: V3, tilt = 0) {
  const g = group(parent, at);
  g.rotation.x = tilt;
  box(g, look.sole, [0.0188, 0.0056, 0.031], [0, 0, 0.004], {
    r: 0.0024,
    corner: 0.0088,
  });
  // Grey rubber tread under the sole, which shows when sat with feet up
  box(g, look.laces, [0.0146, 0.0012, 0.0262], [0, -0.0005, 0.004], {
    r: 0.0005,
    corner: 0.0068,
  });
  orb(g, look.shoes, 0.0096, [0, 0.0088, 0.0034], [0.93, 0.78, 1.36]);
  // A thin stripe where the upper meets the sole
  ring(g, look.sole, 0.0094, 0.0007, [0, 0.0058, 0.004], 1.55).scale.x = 0.97;
  // Laces over the top
  for (const z of [0.0068, 0.0098, 0.0126]) {
    const dz = (z - 0.0034) / (0.0096 * 1.36);
    const y =
      0.0088 + 0.0096 * 0.78 * Math.sqrt(Math.max(0, 1 - dz * dz)) + 0.0002;
    pill(
      g,
      look.laces,
      0.0008,
      [-0.0034, y - 0.0004, z],
      [0.0034, y - 0.0004, z]
    );
  }
  return g;
}

/** The thigh pocket of a perched figure, lying along the thigh */
function thighPocket(g: Object3D, look: Look, x: number, side: number) {
  const y = 0.0112;
  box(
    g,
    look.legs,
    [0.0046, 0.0105, 0.0128],
    [x + side * 0.0104, y - 0.0052, 0.012],
    {
      r: 0.0018,
    }
  );
  box(
    g,
    look.pocket,
    [0.0052, 0.0032, 0.0136],
    [x + side * 0.0106, y + 0.0036, 0.012],
    {
      r: 0.0014,
    }
  );
}

/** Roomy khaki cargo trousers with a flapped pocket on each thigh, and the
    trainers: standing, sat with the legs out in front, or perched on an
    edge with the shins hanging over it */
function legs(g: Object3D, look: Look, pose: Pose) {
  const sit = pose === "sit";
  const hip = pose === "stand" ? HIP : SIT_HIP;
  orb(g, look.legs, 0.0205, [0, hip, 0], [1.06, 0.62, 0.92]);
  for (const side of [-1, 1]) {
    const x = side * 0.0112;
    if (pose === "perch") {
      // Thighs on the seat, knees at its edge, and the shins and trainers
      // hanging just in front of it. The seat's edge has to be about 8 mm
      // in front of the hips, with nothing under it for 2 cm.
      const y = 0.0112;
      tube(g, look.legs, 0.0115, 0.0102, [x, y, -0.002], [x, y, 0.022]);
      orb(g, look.legs, 0.0102, [x, y, 0.022]);
      tube(g, look.legs, 0.009, 0.0099, [x, -0.0062, 0.0245], [x, y, 0.0235]);
      ring(g, look.legs, 0.0091, 0.0012, [x, -0.0048, 0.0245]);
      thighPocket(g, look, x, side);
      shoe(g, look, [x, -0.017, 0.027]);
    } else if (sit) {
      const y = 0.0112;
      tube(g, look.legs, 0.0115, 0.0092, [x, y, -0.002], [x, y, 0.034]);
      ring(g, look.legs, 0.0092, 0.0012, [x, y, 0.0335]).rotation.x = 0;
      // The pocket, lying along the thigh
      box(
        g,
        look.legs,
        [0.0046, 0.0105, 0.0128],
        [x + side * 0.0104, y - 0.0052, 0.014],
        {
          r: 0.0018,
        }
      );
      box(
        g,
        look.pocket,
        [0.0052, 0.0032, 0.0136],
        [x + side * 0.0106, y + 0.0036, 0.014],
        {
          r: 0.0014,
        }
      );
      shoe(g, look, [x, y + 0.001, 0.045], -1.0);
    } else {
      tube(g, look.legs, 0.0088, 0.0116, [x, 0.0108, 0], [x, hip, 0]);
      ring(g, look.legs, 0.0089, 0.0012, [x, 0.0122, 0]);
      box(
        g,
        look.legs,
        [0.0046, 0.0122, 0.0128],
        [x + side * 0.0103, 0.0215, 0],
        {
          r: 0.0018,
        }
      );
      box(
        g,
        look.pocket,
        [0.0052, 0.0034, 0.0136],
        [x + side * 0.0106, 0.0322, 0],
        {
          r: 0.0014,
        }
      );
      shoe(g, look, [x, 0, 0.0025]);
    }
  }
}

/** What the right hand holds, in the arm's own space */
function held(arm: Object3D, prop: Prop) {
  if (prop === "cup") {
    const cup = group(arm, [0, -0.031, 0.006]);
    cup.rotation.x = 0.9;
    lathe(
      cup,
      C.cream,
      [
        [0, -0.007],
        [0.0056, -0.007],
        [0.0066, 0.007],
        [0.0062, 0.0074],
        [0.0052, 0.0068],
        [0, 0.0068],
      ],
      [0, 0, 0]
    );
    const handle = shape(
      cup,
      new TorusGeometry(0.0034, 0.0011, 8, 18),
      C.cream,
      [0.0066, 0, 0]
    );
    handle.rotation.y = Math.PI / 2;
  } else if (prop === "light") {
    const stick = group(arm, [0, -0.03, 0.004]);
    stick.rotation.x = 0.9;
    pill(stick, INK.pink, 0.0034, [0, -0.022, 0], [0, 0.022, 0], true);
  }
}

/** Arms: short sleeves with a hem, stubby arms and round mitten hands */
function arms(g: Object3D, look: Look, shoulder: number, prop: Prop) {
  for (const side of [-1, 1]) {
    const right = side === 1;
    const arm = group(g, [side * 0.0198, shoulder, 0]);
    const up = prop === "wave" && right;
    const reach =
      prop === "laptop" || prop === "pad" || (prop === "cup" && right);
    arm.rotation.z = up ? side * 2.45 : side * 0.26;
    arm.rotation.x = reach ? -0.95 : 0;
    orb(arm, look.shirt, 0.0088, [0, 0, 0]);
    tube(arm, look.shirt, 0.0088, 0.0094, [0, 0, 0], [0, -0.0125, 0]);
    ring(arm, look.shirt, 0.0092, 0.0011, [0, -0.0125, 0]);
    pill(arm, look.skin, 0.0056, [0, -0.01, 0], [0, -0.0225, 0]);
    orb(arm, look.skin, 0.0066, [0, -0.0262, 0.0006], [1, 0.95, 0.92]);
    if (right) {
      held(arm, prop);
    }
  }
}

/** A game pad held out in both hands: a dark bar with round grips, a stick
    and two bright buttons. `shoulder` is how high the arms start. */
function pad(up: Object3D, shoulder: number) {
  const g = group(up, [0, shoulder - 0.0178, 0.0265]);
  g.rotation.x = -0.5;
  box(g, C.coal, [0.03, 0.009, 0.007], [0, -0.0045, 0], { r: 0.003 });
  for (const side of [-1, 1]) {
    orb(g, C.coal, 0.0066, [side * 0.0162, -0.0012, 0], [1, 1.15, 0.7]);
  }
  orb(g, C.grey, 0.0019, [-0.0085, 0.001, 0.0036]);
  orb(g, INK.pink, 0.0014, [0.0075, 0.0018, 0.0036]);
  orb(g, INK.cyan, 0.0014, [0.0108, -0.0004, 0.0036]);
}

/** A laptop open on the lap, its lid leaning away so the face still shows */
function laptop(g: Object3D) {
  const y = 0.0238;
  box(g, C.grey, [0.044, 0.0036, 0.028], [0, y, 0.021], { r: 0.0012 });
  const lid = group(g, [0, y + 0.0028, 0.0345]);
  lid.rotation.x = 0.28;
  box(lid, C.grey, [0.044, 0.028, 0.0026], [0, 0, 0], { r: 0.0012 });
  box(
    lid,
    oklch(0.62, 0.14, 250),
    [0.039, 0.023, 0.0006],
    [0, 0.0025, -0.0016],
    {
      glow: true,
    }
  );
  orb(lid, C.cream, 0.0032, [0, 0.014, 0.0014], [1, 1, 0.25]);
}

/** The figure, built facing +z with its feet on its origin. About 15 cm. */
export function figure(
  parent: Object3D,
  look: Look,
  pose: Pose,
  prop: Prop,
  lax?: Slouch
) {
  const g = group(parent, [0, 0, 0], true);
  const sit = pose !== "stand";
  legs(g, look, pose);

  // Everything above the hips drops to the seat when sitting, and leans
  // from the hips when it slouches
  const hip = group(g, [0, sit ? SIT_HIP : HIP, 0]);
  if (lax) {
    hip.rotation.x = lax.body[0];
    hip.rotation.z = lax.body[1];
  }
  const up = group(hip, [0, -HIP, 0]);
  // The tee: a soft barrel with a hem and a round collar
  lathe(
    up,
    look.shirt,
    [
      [0, 0.0372],
      [0.0214, 0.0372],
      [0.0228, 0.0392],
      [0.0226, 0.047],
      [0.0216, 0.0555],
      [0.0198, 0.0628],
      [0.0162, 0.0676],
      [0.0104, 0.0712],
      [0.0062, 0.0724],
      [0, 0.0724],
    ],
    [0, 0, 0],
    0.84
  );
  ring(up, look.shirt, 0.0226, 0.0013, [0, 0.0386, 0], 0.84);
  ring(up, look.collar, 0.0066, 0.0015, [0, 0.0716, 0], 0.88);
  tube(up, look.skin, 0.0058, 0.0058, [0, 0.068, 0], [0, 0.078, 0]);
  arms(up, look, 0.0632, prop);
  if (prop === "pad") {
    pad(up, 0.0632);
  }
  // The head tips from the neck
  const neck = group(up, [0, 0.074, 0]);
  if (lax) {
    neck.rotation.x = lax.nod[0];
    neck.rotation.z = lax.nod[1];
  }
  head(neck, look, [0, 0.1035 - 0.074, 0.001]);

  if (prop === "laptop") {
    laptop(g);
  }
  return g;
}
