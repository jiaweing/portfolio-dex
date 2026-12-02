import type { Color, Object3D } from "three";
import { easeInOutCubic } from "@/lib/math";
import { ball, box, cyl, INK, oklch, type V3 } from "../kit";
import { arc } from "../motion";
import { C, type Kit, TURN } from "./base";
import { ALEX, MALM, MALM_Z, STORE_Z } from "./cabinets";
import { group, turned } from "./util";

/* On the cabinet tops by the main desk, spread out so no top is crowded. The
   MALM keeps the flowers, the Nest Hub in Chalk and the Switch OLED in its
   white dock with the Joy-Con in front. The ALEX storage unit beside it
   takes the two cameras: the Fujifilm X-T50 with its Sigma zoom and the DJI
   Pocket 3. Everything faces into the room and sits well inside its top,
   clear of the wall, the edges and each other. */
export function buildOnTheMalm(k: Kit) {
  const { root } = k;
  const top = MALM.h;
  const chalk = oklch(0.95, 0.006, 90);
  /** Along the top, from its desk end */
  const along = (d: number) => MALM_Z - MALM.w / 2 + d;

  // Each of these can be pressed (each stands in its own `turned` holder):
  // the Hub and the Switch turn their screens off and on, the cameras take
  // a picture
  /** A screen that a press turns off and on */
  const lightUp = (parent: Object3D, size: V3, at: V3, ink: Color) => {
    const lit = group(parent, [0, 0, 0], true);
    box(lit, ink, size, at, { glow: "screen" });
    const dark = group(parent, [0, 0, 0], true);
    box(dark, oklch(0.2, 0.012, 265), size, at);
    dark.visible = false;
    return () => {
      lit.visible = !lit.visible;
      dark.visible = !lit.visible;
      return lit.visible;
    };
  };

  // Nest Hub: the screen floats over a fabric speaker
  const hub = turned(root, [0.15, top, along(0.35)], TURN);
  box(hub, chalk, [0.165, 0.065, 0.07], [0, 0, -0.012], {
    r: 0.022,
    corner: 0.03,
  });
  const screen = group(hub, [0, 0.03, 0.02]);
  screen.rotation.x = -0.26;
  box(screen, C.white, [0.178, 0.12, 0.01], [0, 0, 0], { corner: 0.014 });
  const hubSwitch = lightUp(
    screen,
    [0.15, 0.095, 0.001],
    [0, 0.012, 0.0055],
    oklch(0.35, 0.05, 250)
  );
  let hubOn = true;
  k.add("hub", hub, {
    collect: false,
    hit: [0.2, 0.17, 0.1],
    hitAt: [0, 0.08, 0],
    top: 0.22,
    zoom: 1.6,
    dur: 0.3,
    tap: () => {
      hubOn = hubSwitch();
    },
    cue: () => (hubOn ? "hubOn" : "hubOff"),
  });

  // The Switch OLED in its white dock, long side to the room: the console
  // stands in the cradle with a game on its screen and a white Joy-Con
  // clipped to each end, sticks and buttons where they are on the real one.
  // Joy-Con and all it is 24 cm across: it stands from 0.48 to 0.72 along
  // the 0.8 top, clear of the Hub (to 0.44) and 10 cm short of the ALEX
  // storage unit, which starts 2 cm past the end of the MALM.
  const dock = turned(root, [0.16, top, along(0.6)], TURN);
  box(dock, chalk, [0.178, 0.03, 0.062], [0, 0, 0], {
    r: 0.008,
    corner: 0.016,
  });
  box(dock, chalk, [0.178, 0.094, 0.014], [0, 0, -0.022], {
    r: 0.006,
    corner: 0.012,
  });
  box(dock, chalk, [0.178, 0.042, 0.01], [0, 0, 0.022], {
    r: 0.004,
    corner: 0.01,
  });
  const SW = { y: 0.024, z: 0.004, w: 0.172, h: 0.102, t: 0.014 };
  box(dock, C.black, [SW.w, SW.h, SW.t], [0, SW.y, SW.z], { corner: 0.006 });
  // The game: sky, a hill, the sun and someone small in red
  const face = SW.z + SW.t / 2 + 0.0006;
  const lit = group(dock, [0, 0, 0], true);
  box(lit, INK.cyan, [0.156, 0.088, 0.001], [0, SW.y + 0.007, face], {
    glow: "screen",
  });
  box(lit, INK.green, [0.156, 0.03, 0.001], [0, SW.y + 0.007, face + 0.0003], {
    glow: "screen",
  });
  box(
    lit,
    INK.amber,
    [0.016, 0.016, 0.001],
    [0.05, SW.y + 0.066, face + 0.0003],
    {
      glow: "screen",
      corner: 0.008,
    }
  );
  box(lit, C.red, [0.012, 0.016, 0.001], [-0.03, SW.y + 0.037, face + 0.0006], {
    glow: "screen",
    corner: 0.004,
  });
  const dark = group(dock, [0, 0, 0], true);
  box(
    dark,
    oklch(0.2, 0.012, 265),
    [0.156, 0.088, 0.001],
    [0, SW.y + 0.007, face]
  );
  dark.visible = false;
  const consoleSwitch = () => {
    lit.visible = !lit.visible;
    dark.visible = !lit.visible;
    return lit.visible;
  };
  for (const side of [-1, 1]) {
    const x = side * (SW.w / 2 + 0.018);
    box(dock, chalk, [0.036, SW.h, SW.t], [x, SW.y, SW.z], {
      r: 0.005,
      corner: 0.016,
    });
    // The left one has its stick on top and its buttons under; the right
    // one the other way up
    const stickY = SW.y + (side < 0 ? 0.072 : 0.04);
    const padY = SW.y + (side < 0 ? 0.04 : 0.072);
    cyl(dock, C.coal, [0.0075, 0.0075, 0.007], [0, 0, 0], {
      rot: [TURN, 0, 0],
    }).position.set(x, stickY, SW.z + SW.t / 2 + 0.003);
    for (const [dx, dy] of [
      [0, 0.009],
      [0, -0.009],
      [0.009, 0],
      [-0.009, 0],
    ]) {
      ball(dock, C.coal, 0.0034, [x + dx, padY + dy, SW.z + SW.t / 2 + 0.0008]);
    }
  }
  let consoleOn = true;
  k.add("console", dock, {
    collect: false,
    hit: [0.26, 0.15, 0.1],
    hitAt: [0, 0.07, 0.01],
    top: 0.2,
    zoom: 1.6,
    dur: 0.3,
    tap: () => {
      consoleOn = consoleSwitch();
    },
    cue: () => (consoleOn ? "switchOn" : "switchOff"),
  });

  // The two cameras stand on the ALEX storage unit next door, so the MALM
  // is left to the flowers, the Nest Hub and the Switch. In December the
  // tree and its presents take the far end of that top, so they keep to the
  // MALM end of it.
  const festive = k.festive;

  // DJI Osmo Pocket 3, a little bigger than life so it reads from across the
  // room: a slim black handle, the small screen turned on its side across
  // the front the way it sits when it is on, the stick and the red record
  // button under it, and on top the gimbal: a round motor, an arm up one
  // side, and the square camera head with its big lens. A press swings the
  // head round and back.
  const pocket = turned(
    root,
    festive ? [0.15, ALEX.h, STORE_Z - 0.17] : [0.17, ALEX.h, STORE_Z - 0.12],
    TURN
  );
  pocket.scale.setScalar(1.2);
  box(pocket, C.black, [0.042, 0.1, 0.032], [0, 0, 0], {
    r: 0.012,
    corner: 0.014,
  });
  box(pocket, C.coal, [0.034, 0.03, 0.002], [0, 0.008, 0.0155], { r: 0.001 });
  cyl(pocket, C.coal, [0.0055, 0.0055, 0.004], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(-0.009, 0.049, 0.017);
  cyl(pocket, C.red, [0.0055, 0.0055, 0.004], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(0.009, 0.049, 0.017);
  box(pocket, C.black, [0.06, 0.036, 0.006], [0, 0.059, 0.0175], {
    r: 0.002,
    corner: 0.006,
  });
  box(
    pocket,
    oklch(0.66, 0.11, 225),
    [0.052, 0.029, 0.001],
    [0, 0.0625, 0.0206],
    { glow: "screen" }
  );
  box(pocket, C.red, [0.005, 0.005, 0.0012], [-0.02, 0.083, 0.0206], {
    glow: true,
  });
  const gimbal = group(pocket, [0, 0.1, 0], true);
  cyl(gimbal, C.coal, [0.013, 0.014, 0.014], [0, 0, 0]);
  box(gimbal, C.black, [0.032, 0.008, 0.015], [-0.012, 0.013, 0], {
    r: 0.003,
  });
  box(gimbal, C.black, [0.009, 0.044, 0.016], [-0.0265, 0.013, 0], {
    r: 0.003,
  });
  cyl(gimbal, C.coal, [0.01, 0.01, 0.008], [0, 0, 0], {
    rot: [0, 0, TURN],
  }).position.set(-0.019, 0.043, 0);
  box(gimbal, C.black, [0.034, 0.036, 0.026], [0.002, 0.025, 0], {
    r: 0.008,
    corner: 0.01,
  });
  cyl(gimbal, C.coal, [0.0125, 0.0125, 0.008], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(0.002, 0.043, 0.015);
  cyl(gimbal, oklch(0.3, 0.07, 255), [0.008, 0.008, 0.004], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(0.002, 0.043, 0.0185);
  ball(gimbal, C.white, 0.0022, [0.005, 0.046, 0.0205]);
  k.add("pocket", pocket, {
    collect: false,
    hit: [0.09, 0.18, 0.08],
    hitAt: [0, 0.085, 0],
    top: 0.24,
    zoom: 1.5,
    dur: 0.6,
    cue: "gimbal",
    react: (p) => {
      gimbal.rotation.y = Math.sin(easeInOutCubic(p) * Math.PI * 2) * 0.9;
    },
  });

  // Fujifilm X-T50 with the Sigma 18-50mm: silver top plate over black, the
  // hump in the middle, dials on the top, and the black zoom on the front.
  // A press takes a picture: it ducks a little as the shutter goes.
  const cam = turned(
    root,
    festive ? [0.4, ALEX.h, STORE_Z - 0.1] : [0.37, ALEX.h, STORE_Z + 0.05],
    TURN - 0.3
  );
  const silver = oklch(0.86, 0.006, 250);
  box(cam, C.black, [0.124, 0.072, 0.049], [0, 0, 0], {
    r: 0.008,
    corner: 0.01,
  });
  box(cam, silver, [0.124, 0.014, 0.049], [0, 0.072, 0], {
    r: 0.004,
    corner: 0.01,
  });
  box(cam, silver, [0.048, 0.024, 0.04], [0, 0.084, -0.002], { r: 0.008 });
  for (const [dx, r] of [
    [-0.044, 0.011],
    [0.032, 0.012],
    [0.052, 0.009],
  ]) {
    cyl(cam, silver, [r, r, 0.01], [dx, 0.086, 0]);
  }
  cyl(cam, C.black, [0.031, 0.031, 0.077], [0, 0, 0], {
    rot: [TURN, 0, 0],
    r: 0.006,
  }).position.set(0.004, 0.038, 0.062);
  cyl(cam, C.coal, [0.033, 0.033, 0.022], [0, 0, 0], {
    rot: [TURN, 0, 0],
  }).position.set(0.004, 0.038, 0.07);
  k.add("camera", cam, {
    collect: false,
    hit: [0.15, 0.12, 0.15],
    hitAt: [0, 0.05, 0.03],
    top: 0.18,
    zoom: 1.5,
    dur: 0.3,
    cue: "shutter",
    react: (p) => {
      cam.scale.y = 1 - 0.08 * arc(p);
    },
  });
}
