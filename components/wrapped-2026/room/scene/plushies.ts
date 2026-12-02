import { type Color, Group, type Object3D, TorusGeometry } from "three";
import { turned } from "./builders/util";
import { ball, cyl, oklch, shape, type V3 } from "./kit";

/* The plush toys round the room: a little elephant, a white rabbit, a red
   panda, and a pair of original round creatures, Dozy (big, always asleep)
   and Nibble (small, never without a biscuit). All soft balls and cones,
   welded into the room's print paint like everything else.

   Each is built standing on its own origin, facing +z, sized by `r`, the
   radius of its body, so they can stand in for one another. Each is welded
   on its own (`turned`), so it can be squashed when pressed. */

const EYE = oklch(0.22, 0.02, 280);
const SHINE = oklch(0.99, 0.005, 90);

/** A round black bead eye with a speck of light, on a face looking +z */
function bead(g: Object3D, r: number, at: V3) {
  ball(g, EYE, r, at);
  ball(g, SHINE, r * 0.34, [
    at[0] + r * 0.32,
    at[1] + r * 0.38,
    at[2] + r * 0.72,
  ]);
}

/** A closed, sleeping eye: a thin curve, smiling downwards */
function shut(g: Object3D, w: number, at: V3, color: Color = EYE) {
  const arc = shape(
    g,
    new TorusGeometry(w, w * 0.16, 6, 16, Math.PI),
    color,
    at
  );
  arc.rotation.z = Math.PI;
  return arc;
}

/* ---------- The little elephant ---------- */

const ELE = {
  hide: oklch(0.74, 0.035, 250),
  deep: oklch(0.66, 0.04, 252),
  ear: oklch(0.8, 0.07, 10),
  pad: oklch(0.88, 0.02, 250),
};

export function elephant(parent: Object3D, at: V3, r: number, rotY = 0) {
  const g = turned(parent, at, rotY);
  // A pear of a body, sat on its bottom
  ball(g, ELE.hide, r, [0, r * 0.86, 0], { squash: [1.08, 0.94, 1.04] });
  // A big round head, a little forward
  ball(g, ELE.hide, r * 0.82, [0, r * 1.86, r * 0.1]);
  for (const side of [-1, 1]) {
    // Big flat ears, swept back a touch, pink inside
    const ear = ball(
      g,
      ELE.deep,
      r * 0.56,
      [side * r * 0.78, r * 1.9, -r * 0.08],
      {
        squash: [0.32, 1, 0.92],
      }
    );
    ear.rotation.y = side * 0.5;
    const inner = ball(
      g,
      ELE.ear,
      r * 0.4,
      [side * r * 0.84, r * 1.88, r * 0.04],
      {
        squash: [0.16, 1, 0.86],
      }
    );
    inner.rotation.y = side * 0.5;
    bead(g, r * 0.085, [side * r * 0.3, r * 2.02, r * 0.74]);
    // Stubby front legs, sat out in front, with pale pads
    ball(g, ELE.hide, r * 0.3, [side * r * 0.46, r * 0.26, r * 0.66], {
      squash: [1, 0.9, 1.2],
    });
    ball(g, ELE.pad, r * 0.2, [side * r * 0.46, r * 0.26, r * 0.98], {
      squash: [1, 1, 0.3],
    });
    // Arms down the sides
    ball(g, ELE.hide, r * 0.26, [side * r * 0.9, r * 0.96, r * 0.36], {
      squash: [0.9, 1.25, 0.9],
    });
  }
  // The trunk: a run of beads down from the face, curling up at the tip
  const trunk: [number, number, number, number][] = [
    [0, 1.74, 0.76, 0.21],
    [0, 1.55, 0.9, 0.19],
    [0, 1.38, 0.96, 0.17],
    [0, 1.24, 0.98, 0.155],
    [0, 1.15, 1.06, 0.14],
    [0, 1.16, 1.17, 0.13],
  ];
  for (const [x, y, z, s] of trunk) {
    ball(g, ELE.hide, r * s, [x, r * y, r * z]);
  }
  ball(g, ELE.deep, r * 0.1, [0, r * 1.2, r * 1.27], { squash: [1, 1, 0.5] });
  // A tuft of a tail
  ball(g, ELE.deep, r * 0.1, [0, r * 0.62, -r * 1.04]);
  return g;
}

/* ---------- The white rabbit ---------- */

const RAB = {
  fur: oklch(0.97, 0.006, 90),
  shade: oklch(0.91, 0.01, 80),
  pink: oklch(0.84, 0.07, 8),
  nose: oklch(0.72, 0.12, 6),
};

export function rabbit(
  parent: Object3D,
  at: V3,
  r: number,
  rotY = 0,
  flop = false
) {
  const g = turned(parent, at, rotY);
  ball(g, RAB.fur, r, [0, r * 0.86, 0], { squash: [1.04, 0.96, 1] });
  ball(g, RAB.fur, r * 0.78, [0, r * 1.84, r * 0.06], {
    squash: [1.08, 0.96, 1],
  });
  for (const side of [-1, 1]) {
    // Long ears; with `flop`, the left one has fallen over
    const down = flop && side === -1;
    const ear = new Group();
    ear.position.set(side * r * 0.26, r * 2.42, -r * 0.04);
    ear.rotation.z = down ? 1.9 : side * -0.12;
    ear.rotation.x = down ? 0.2 : -0.1;
    g.add(ear);
    ball(ear, RAB.fur, r * 0.5, [0, r * 0.42, 0], {
      squash: [0.38, 1, 0.24],
    });
    ball(ear, RAB.pink, r * 0.36, [0, r * 0.42, r * 0.07], {
      squash: [0.3, 1, 0.12],
    });
    bead(g, r * 0.09, [side * r * 0.28, r * 1.96, r * 0.66]);
    // Cheeks and paws
    ball(g, RAB.fur, r * 0.26, [side * r * 0.14, r * 1.7, r * 0.66]);
    ball(g, RAB.fur, r * 0.24, [side * r * 0.42, r * 0.84, r * 0.82], {
      squash: [0.9, 1.1, 0.9],
    });
    // Big back feet, flat on the ground
    ball(g, RAB.shade, r * 0.3, [side * r * 0.5, r * 0.16, r * 0.62], {
      squash: [0.9, 0.55, 1.5],
    });
  }
  ball(g, RAB.nose, r * 0.08, [0, r * 1.8, r * 0.86], {
    squash: [1.3, 0.9, 1],
  });
  // A cotton tail
  ball(g, RAB.fur, r * 0.26, [0, r * 0.5, -r * 0.98]);
  return g;
}

/* ---------- The red panda ---------- */

const RED = {
  fur: oklch(0.6, 0.15, 42),
  light: oklch(0.72, 0.13, 55),
  dark: oklch(0.32, 0.05, 35),
  mask: oklch(0.96, 0.012, 85),
};

export function redPanda(parent: Object3D, at: V3, r: number, rotY = 0) {
  const g = turned(parent, at, rotY);
  // A dark tummy and legs, a rusty back
  ball(g, RED.fur, r, [0, r * 0.86, -r * 0.04], { squash: [1.04, 0.96, 1] });
  ball(g, RED.dark, r * 0.7, [0, r * 0.82, r * 0.42], {
    squash: [1, 1, 0.6],
  });
  // A wide head, cheeks puffed out
  ball(g, RED.fur, r * 0.8, [0, r * 1.86, r * 0.06], {
    squash: [1.16, 0.94, 1],
  });
  // The white face: a muzzle, cheek patches and the spots over the eyes
  ball(g, RED.mask, r * 0.34, [0, r * 1.72, r * 0.7], {
    squash: [1.2, 0.85, 0.8],
  });
  ball(g, RED.dark, r * 0.08, [0, r * 1.8, r * 0.98], {
    squash: [1.3, 0.9, 1],
  });
  for (const side of [-1, 1]) {
    ball(g, RED.mask, r * 0.26, [side * r * 0.56, r * 1.74, r * 0.5], {
      squash: [1, 0.8, 0.6],
    });
    ball(g, RED.mask, r * 0.1, [side * r * 0.3, r * 2.22, r * 0.62], {
      squash: [1.3, 0.8, 0.6],
    });
    bead(g, r * 0.09, [side * r * 0.3, r * 1.98, r * 0.7]);
    // Pointed ears, rust with a white rim
    const ear = cyl(
      g,
      RED.mask,
      [0, r * 0.3, r * 0.4],
      [side * r * 0.6, r * 2.36, 0]
    );
    ear.rotation.z = side * -0.35;
    const inner = cyl(
      g,
      RED.dark,
      [0, r * 0.2, r * 0.3],
      [side * r * 0.6, r * 2.38, r * 0.06]
    );
    inner.rotation.z = side * -0.35;
    // Dark arms and sat-out feet
    ball(g, RED.dark, r * 0.26, [side * r * 0.82, r * 0.92, r * 0.42], {
      squash: [0.9, 1.25, 0.9],
    });
    ball(g, RED.dark, r * 0.28, [side * r * 0.46, r * 0.22, r * 0.7], {
      squash: [1, 0.8, 1.3],
    });
  }
  // The big ringed tail, curled round the left side to the front
  const tail: V3[] = [
    [0.1, 0.4, -1.0],
    [-0.4, 0.34, -1.12],
    [-0.88, 0.3, -0.86],
    [-1.14, 0.28, -0.36],
    [-1.12, 0.26, 0.16],
    [-0.86, 0.24, 0.6],
  ];
  tail.forEach(([x, y, z], i) => {
    ball(g, i % 2 ? RED.light : RED.fur, r * (0.34 - i * 0.02), [
      r * x,
      r * y,
      r * z,
    ]);
  });
  ball(g, RED.dark, r * 0.2, [-r * 0.6, r * 0.24, r * 0.86]);
  return g;
}

/* ---------- Dozy and Nibble ----------
   Our own pair: round, apricot and peach, with a soft pink tummy, two nub
   ears and a little tuft of hair on top. Dozy is big, lolls back and is
   always asleep, a bubble at its nose. Nibble is small, wide awake and
   holding a biscuit in both paws. */

const BLOB = {
  fur: oklch(0.8, 0.105, 58),
  deep: oklch(0.72, 0.11, 50),
  tummy: oklch(0.9, 0.055, 22),
  pad: oklch(0.76, 0.09, 18),
  mouth: oklch(0.45, 0.1, 20),
  bubble: oklch(0.93, 0.04, 220),
  biscuit: oklch(0.74, 0.1, 70),
  chip: oklch(0.36, 0.05, 45),
};

/** A tuft of three little flames of hair, on top of a head of radius `h` */
function tuft(g: Object3D, at: V3, s: number) {
  return [-1, 0, 1].map((i) => {
    const c = cyl(
      g,
      BLOB.deep,
      [0, s * 0.32, s * (i ? 0.7 : 0.95)],
      [at[0] + i * s * 0.22, at[1], at[2]]
    );
    c.rotation.z = -i * 0.45;
    return c;
  });
}

export function dozy(parent: Object3D, at: V3, r: number, rotY = 0) {
  const g = turned(parent, at, rotY);
  // One big round body that is also the head, slumped back
  const body = new Group();
  body.rotation.x = -0.16;
  g.add(body);
  ball(body, BLOB.fur, r, [0, r * 0.98, 0], { squash: [1.18, 1, 1.06] });
  ball(body, BLOB.tummy, r * 0.74, [0, r * 0.84, r * 0.52], {
    squash: [1.1, 1, 0.62],
  });
  // What a hat pulled down over the head would cover
  const underHat: Object3D[] = [];
  for (const side of [-1, 1]) {
    // Nub ears
    underHat.push(
      ball(body, BLOB.deep, r * 0.2, [side * r * 0.62, r * 1.82, -r * 0.06], {
        squash: [1, 0.8, 0.7],
      })
    );
    // Sleeping eyes and soft cheeks
    shut(body, r * 0.12, [side * r * 0.36, r * 1.42, r * 0.97]);
    // Arms flopped on the tummy
    ball(body, BLOB.fur, r * 0.28, [side * r * 0.7, r * 0.8, r * 0.78], {
      squash: [1.3, 0.8, 0.9],
    });
    // Big feet out front, pads showing
    ball(g, BLOB.fur, r * 0.3, [side * r * 0.56, r * 0.2, r * 0.86], {
      squash: [1, 0.8, 1.1],
    });
    ball(g, BLOB.pad, r * 0.18, [side * r * 0.56, r * 0.22, r * 1.15], {
      squash: [1, 1.05, 0.3],
    });
  }
  underHat.push(...tuft(body, [0, r * 1.92, r * 0.1], r));
  // A small open snoring mouth and the bubble at its nose
  ball(body, BLOB.mouth, r * 0.07, [0, r * 1.24, r * 1.04], {
    squash: [1.3, 1, 0.5],
  });
  ball(body, BLOB.bubble, r * 0.14, [r * 0.2, r * 1.34, r * 1.12]);
  // Where the brim of a hat goes: down on the head, so that it meets the
  // fur all the way round, with the ears and the tuft tucked in under it
  g.userData.hatAt = [-r * 0.08, r * 1.63, -r * 0.2];
  g.userData.underHat = underHat;
  return g;
}

export function nibble(parent: Object3D, at: V3, r: number, rotY = 0) {
  const g = turned(parent, at, rotY);
  ball(g, BLOB.fur, r, [0, r * 0.98, 0], { squash: [1.1, 1, 1.04] });
  ball(g, BLOB.tummy, r * 0.7, [0, r * 0.8, r * 0.48], {
    squash: [1.06, 1, 0.62],
  });
  for (const side of [-1, 1]) {
    ball(g, BLOB.deep, r * 0.22, [side * r * 0.58, r * 1.78, -r * 0.04], {
      squash: [1, 0.8, 0.7],
    });
    bead(g, r * 0.13, [side * r * 0.34, r * 1.36, r * 0.88]);
    ball(g, BLOB.fur, r * 0.3, [side * r * 0.5, r * 0.2, r * 0.8], {
      squash: [1, 0.8, 1.1],
    });
    // Both paws up, holding the biscuit to its mouth
    ball(g, BLOB.fur, r * 0.25, [side * r * 0.3, r * 0.98, r * 1.02]);
  }
  tuft(g, [0, r * 1.9, r * 0.06], r * 0.9);
  // A round open mouth, mid bite
  ball(g, BLOB.mouth, r * 0.12, [0, r * 1.14, r * 0.95], {
    squash: [1.2, 1, 0.5],
  });
  // The biscuit, chocolate chips up
  const biscuit = new Group();
  biscuit.position.set(0, r * 1.04, r * 1.16);
  biscuit.rotation.x = 1.2;
  g.add(biscuit);
  cyl(biscuit, BLOB.biscuit, [r * 0.34, r * 0.34, r * 0.1], [0, -r * 0.05, 0]);
  for (const [x, z] of [
    [0.12, 0.1],
    [-0.14, 0.04],
    [0.02, -0.16],
    [-0.04, 0.2],
  ]) {
    ball(biscuit, BLOB.chip, r * 0.05, [r * x, r * 0.05, r * z]);
  }
  return g;
}
