import {
  BoxGeometry,
  CircleGeometry,
  type Color,
  CylinderGeometry,
  type Group,
  type Mesh,
  MeshBasicMaterial,
  type Object3D,
  Mesh as ThreeMesh,
  TorusGeometry,
  Vector3,
} from "three";
import { C, group, MALM, MALM_Z, type V3 } from "./build";
import { ball, box, cyl, INK, type Mats, oklch, shape, weld } from "./kit";

/* Five little vinyl figures of Jia Wei, hidden round the room, and a gold
   one for whoever finds all five. A collectible's proportions: a big square
   head, a small body. The look is his own character, the one on his stream
   background: short black hair parted to one side with volume on top, thick
   round black glasses, a big open smile, a plain black tee, khaki cargo
   trousers with side pockets, and white trainers.

   Each figure is welded on its own, so it can pop and vanish when found. */

/** How a figure stands, and what it holds */
type Pose = "stand" | "sit";
type Prop = "none" | "cup" | "laptop" | "wave" | "light";

interface Look {
  skin: Color;
  hair: Color;
  shirt: Color;
  legs: Color;
  shoes: Color;
  frames: Color;
  blush: Color;
}

const LOOK: Look = {
  skin: oklch(0.86, 0.05, 65),
  hair: oklch(0.2, 0.012, 280),
  shirt: oklch(0.24, 0.012, 285),
  legs: oklch(0.8, 0.045, 82),
  shoes: oklch(0.97, 0.006, 90),
  frames: oklch(0.17, 0.01, 280),
  blush: oklch(0.8, 0.09, 20),
};

/** The inside of the open smile, and the tongue */
const MOUTH = oklch(0.36, 0.09, 20);
const TONGUE = oklch(0.7, 0.14, 15);

const GOLD = oklch(0.84, 0.15, 86);
const GOLD_DEEP = oklch(0.7, 0.14, 76);
const GOLD_LOOK: Look = {
  skin: GOLD,
  hair: GOLD_DEEP,
  shirt: GOLD_DEEP,
  legs: GOLD,
  shoes: GOLD,
  frames: GOLD_DEEP,
  blush: GOLD,
};

/** Khaki cargo trousers, a pocket on the side of each leg, and white
    trainers: standing, or sat with the legs out in front */
function legs(g: Object3D, look: Look, sit: boolean) {
  for (const side of [-1, 1]) {
    const x = side * 0.0125;
    if (sit) {
      const leg = cyl(g, look.legs, [0.011, 0.011, 0.036], [x, 0, 0], {
        rot: [Math.PI / 2, 0, 0],
      });
      leg.position.set(x, 0.011, 0.02);
      box(
        g,
        look.legs,
        [0.004, 0.012, 0.014],
        [x + side * 0.011, 0.007, 0.02],
        {
          r: 0.002,
        }
      );
      ball(g, look.shoes, 0.0115, [x, 0.011, 0.042], {
        squash: [1, 1.1, 0.95],
      });
    } else {
      cyl(g, look.legs, [0.011, 0.0115, 0.032], [x, 0.008, 0]);
      box(g, look.legs, [0.004, 0.012, 0.014], [x + side * 0.011, 0.016, 0], {
        r: 0.002,
      });
      ball(g, look.shoes, 0.0115, [x, 0.007, 0.005], {
        squash: [1, 0.65, 1.45],
      });
    }
  }
}

/** What the right hand holds */
function held(arm: Object3D, prop: Prop) {
  if (prop === "cup") {
    cyl(arm, C.cream, [0.008, 0.007, 0.014], [0, -0.048, 0.006], {
      rot: [0.9, 0, 0],
    });
  } else if (prop === "light") {
    cyl(arm, INK.pink, [0.0035, 0.0035, 0.05], [0, -0.05, 0.004], {
      glow: true,
      rot: [0.9, 0, 0],
    });
  }
}

/** Arms: short sleeves, bare forearms */
function arms(g: Object3D, look: Look, chest: number, prop: Prop) {
  for (const side of [-1, 1]) {
    const right = side === 1;
    const arm = group(g, [side * 0.026, chest + 0.036, 0]);
    const up = prop === "wave" && right;
    const reach = prop === "laptop" || (prop === "cup" && right);
    arm.rotation.z = up ? side * 2.5 : side * 0.18;
    arm.rotation.x = reach ? -0.9 : 0;
    cyl(arm, look.shirt, [0.009, 0.01, 0.014], [0, -0.014, 0]);
    cyl(arm, look.skin, [0.0068, 0.0075, 0.02], [0, -0.032, 0]);
    ball(arm, look.skin, 0.0078, [0, -0.034, 0]);
    if (right) {
      held(arm, prop);
    }
  }
}

/** A laptop open on the lap */
function laptop(g: Object3D, chest: number) {
  box(g, C.grey, [0.05, 0.004, 0.034], [0, chest + 0.008, 0.032]);
  const lid = group(g, [0, chest + 0.012, 0.016]);
  lid.rotation.x = -0.35;
  box(lid, C.grey, [0.05, 0.034, 0.003], [0, 0, 0]);
  box(lid, oklch(0.62, 0.14, 250), [0.044, 0.028, 0.001], [0, 0.003, 0.002], {
    glow: true,
  });
}

const HEAD = { w: 0.072, h: 0.064, face: 0.031 };

/** Hair: a thick cap with volume on top, parted on his right and swept
    across the forehead toward his left */
function hair(head: Object3D, look: Look) {
  const { w, h } = HEAD;
  box(head, look.hair, [w + 0.008, 0.034, 0.068], [0, h - 0.022, -0.002], {
    r: 0.016,
    corner: 0.02,
  });
  box(head, look.hair, [w + 0.006, 0.046, 0.022], [0, 0.014, -0.026], {
    r: 0.01,
  });
  // The volume on top, heavier on the far side of the parting
  ball(head, look.hair, 0.03, [0.008, h + 0.004, -0.004], {
    squash: [1.25, 0.55, 1.05],
  });
  ball(head, look.hair, 0.022, [-0.022, h - 0.002, 0.002], {
    squash: [1, 0.5, 1],
  });
  // The fringe, swept from the parting across the forehead
  const fringe: [number, number, number, number][] = [
    [-0.024, -0.004, 0.5, 0.011],
    [-0.008, 0.0, 0.62, 0.014],
    [0.009, -0.003, 0.7, 0.014],
    [0.025, -0.008, 0.78, 0.012],
  ];
  for (const [x, dy, tilt, r] of fringe) {
    const tuft = ball(head, look.hair, r, [x, h - 0.011 + dy, 0.027], {
      squash: [1.3, 0.7, 0.6],
    });
    tuft.rotation.z = -tilt;
  }
  // Short and neat over the ears
  for (const side of [-1, 1]) {
    box(
      head,
      look.hair,
      [0.006, 0.03, 0.04],
      [side * (w / 2 + 0.002), h - 0.04, -0.008],
      {
        r: 0.003,
      }
    );
  }
}

/** Eyes behind thick round black glasses, a bit of blush, and a big open
    smile */
function face(head: Object3D, look: Look) {
  const { w, h, face: front } = HEAD;
  const eyeY = h * 0.46;
  for (const side of [-1, 1]) {
    ball(head, C.black, 0.0042, [side * 0.0145, eyeY, front], {
      squash: [1, 1.2, 0.45],
    });
    ball(
      head,
      look.blush,
      0.0062,
      [side * 0.024, eyeY - 0.013, front - 0.001],
      {
        squash: [1, 0.6, 0.3],
      }
    );
    // Thick round frames
    shape(head, new TorusGeometry(0.0118, 0.0024, 8, 26), look.frames, [
      side * 0.0148,
      eyeY,
      front + 0.004,
    ]);
    box(
      head,
      look.frames,
      [0.003, 0.003, 0.03],
      [side * (w / 2 + 0.0008), eyeY + 0.001, front - 0.012]
    );
  }
  box(
    head,
    look.frames,
    [0.007, 0.0028, 0.0028],
    [0, eyeY + 0.003, front + 0.004]
  );
  // The open smile: a half disc, flat side up, with the tongue at its foot
  const mouth = shape(
    head,
    new CircleGeometry(0.0085, 16, Math.PI, Math.PI),
    look === GOLD_LOOK ? GOLD_DEEP : MOUTH,
    [0, eyeY - 0.018, front + 0.0015]
  );
  mouth.scale.y = 0.85;
  if (look !== GOLD_LOOK) {
    const tongue = shape(
      head,
      new CircleGeometry(0.0045, 12, Math.PI, Math.PI),
      TONGUE,
      [0, eyeY - 0.0232, front + 0.0018]
    );
    tongue.scale.y = 0.6;
    tongue.rotation.z = Math.PI;
  }
}

/** The figure, built facing +z with its feet on its origin. About 13 cm. */
function figure(parent: Object3D, look: Look, pose: Pose, prop: Prop) {
  const g = group(parent, [0, 0, 0], true);
  const sit = pose === "sit";
  legs(g, look, sit);

  // A black tee, with a little clip-on mic on the collar. Sitting drops
  // everything above the hips.
  const chest = sit ? 0.006 : 0.036;
  box(g, look.shirt, [0.046, 0.042, 0.032], [0, chest, 0], {
    r: 0.011,
    corner: 0.014,
  });
  arms(g, look, chest, prop);
  if (prop === "laptop") {
    laptop(g, chest);
  }

  // The head: big and square, soft at the corners
  const head = group(g, [0, chest + 0.042, 0]);
  box(head, look.skin, [HEAD.w, HEAD.h, 0.062], [0, 0, 0], {
    r: 0.022,
    corner: 0.024,
  });
  for (const side of [-1, 1]) {
    ball(
      head,
      look.skin,
      0.0095,
      [side * (HEAD.w / 2 + 0.002), HEAD.h * 0.44, -0.004],
      { squash: [0.6, 1, 0.8] }
    );
  }
  hair(head, look);
  face(head, look);
  return g;
}

export interface Figure {
  id: string;
  /** Where it hides, in words, for the preview and the report */
  spot: string;
  node: Group;
  hit: Mesh;
  /** Points on it, in its own space, that must be in sight to pick it up */
  sights: Vector3[];
}

interface Hide {
  id: string;
  spot: string;
  /** "wall" hangs it on the window wall, so it moves with that wall */
  on: "room" | "wall";
  at: V3;
  turn: number;
  pose: Pose;
  prop: Prop;
  /** Lying down, on its back */
  lie?: boolean;
}

const HIDES: Hide[] = [
  {
    id: "monitor",
    spot: "On the main desk, sat behind the gap between the two monitors with a laptop",
    on: "room",
    at: [1.38, 0.77, 0.19],
    turn: 0,
    pose: "sit",
    prop: "laptop",
  },
  {
    id: "tower",
    spot: "On the floor behind the PC tower, with a coffee",
    on: "room",
    at: [1.98, 0, 0.13],
    turn: -0.4,
    pose: "stand",
    prop: "cup",
  },
  {
    id: "rod",
    spot: "Sitting on the curtain rod, at its right end",
    on: "wall",
    at: [3.84, 2.452, 0.13],
    turn: 0.3,
    pose: "sit",
    prop: "wave",
  },
  {
    id: "corner",
    spot: "Tucked in the corner behind the floor light, holding a tiny light",
    on: "room",
    at: [0.075, 0, 0.06],
    turn: -0.2,
    pose: "stand",
    prop: "light",
  },
  {
    id: "chair",
    spot: "Under the gaming chair, behind its gas lift",
    on: "room",
    at: [1.64, 0, 1.42],
    turn: -1.2,
    pose: "stand",
    prop: "none",
  },
];

export function buildFigures(
  root: Object3D,
  windowWall: Object3D,
  mats: Mats,
  reveal: boolean
) {
  const figures: Figure[] = HIDES.map((h) => {
    const holder = group(h.on === "wall" ? windowWall : root, h.at, true);
    holder.rotation.y = h.turn;
    const node = figure(holder, LOOK, h.pose, h.prop);
    if (h.lie) {
      node.rotation.x = -Math.PI / 2;
    }
    weld(holder, mats);
    // A press only needs to land near it: a box a good deal bigger than it
    const hit = new ThreeMesh(new BoxGeometry(0.11, 0.17, 0.11));
    hit.position.set(0, 0.07, 0);
    hit.layers.set(2);
    hit.userData.figure = h.id;
    holder.add(hit);
    if (reveal) {
      beacon(holder);
    }
    return {
      id: h.id,
      spot: h.spot,
      node: holder,
      hit,
      sights: [
        new Vector3(0, h.pose === "sit" ? 0.075 : 0.105, 0.03),
        new Vector3(0, h.pose === "sit" ? 0.03 : 0.05, 0.018),
      ],
    };
  });

  // The prize: a gold one on a little plinth, on the front corner of the
  // MALM, looking into the room. Hidden until all five are found.
  const gold = group(root, [0.37, MALM.h, MALM_Z - 0.28], true);
  gold.rotation.y = 0.9;
  cyl(gold, GOLD_DEEP, [0.05, 0.056, 0.022], [0, 0, 0]);
  cyl(gold, GOLD, [0.046, 0.05, 0.006], [0, 0.022, 0]);
  const statue = figure(gold, GOLD_LOOK, "stand", "wave");
  statue.position.y = 0.028;
  statue.scale.setScalar(1.45);
  weld(gold, mats);
  gold.visible = false;

  return { figures, gold };
}

/** For checking the hiding spots: a ring and a beam that show through walls */
function beacon(parent: Object3D) {
  const mat = new MeshBasicMaterial({
    color: INK.pink,
    transparent: true,
    opacity: 0.85,
    depthTest: false,
  });
  const ring = new ThreeMesh(new TorusGeometry(0.085, 0.006, 6, 32), mat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.004;
  ring.renderOrder = 10;
  parent.add(ring);
  const beam = new ThreeMesh(
    new CylinderGeometry(0.006, 0.006, 0.5, 8),
    new MeshBasicMaterial({
      color: INK.pink,
      transparent: true,
      opacity: 0.45,
      depthTest: false,
    })
  );
  beam.position.y = 0.42;
  beam.renderOrder = 10;
  parent.add(beam);
}
