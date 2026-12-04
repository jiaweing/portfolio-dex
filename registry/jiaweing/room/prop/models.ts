import type { Make } from "./build";

/* Every thing of the room that stands up on its own, by name, and how to
   build it. The room's builders are only fetched for the thing asked for,
   and are run as they are: a desk comes with what is on it, the bed with
   its pillow and its pile of plush toys. */

export interface PropEntry {
  /** Read out by screen readers */
  label: string;
  /** Fetches the builders it needs, and gives back what builds it */
  load: () => Promise<Make>;
  /** It hangs on a wall: what its builder hangs there is kept */
  walls?: boolean;
}

type Plush = "dozy" | "elephant" | "nibble" | "rabbit" | "redPanda";

/** One plush toy, sat on its own bottom, that hops when it is pressed */
const plush = (name: Plush, r: number) => async (): Promise<Make> => {
  const [plushies, { toy }] = await Promise.all([
    import("../scene/plushies"),
    import("../scene/builders/toys"),
  ]);
  return (k) => {
    toy(k, name, plushies[name](k.root, [0, 0, 0], r, -0.5), {
      hit: [r * 2.75, r * 3, r * 2.75],
      hitAt: [0, r * 1.25, 0],
      move: "hop",
    });
  };
};

export const PROPS = {
  bed: {
    label: "A queen bed with a pillow, a phone and a row of plush toys",
    load: async () => (await import("../scene/builders/bed")).buildBed,
  },
  "main-desk": {
    label:
      "A standing desk with three screens on arms, a keyboard and a microphone",
    load: async () => {
      const [{ buildMainDesk }, { buildMic }] = await Promise.all([
        import("../scene/builders/main-desk"),
        import("../scene/builders/pc-and-mic"),
      ]);
      return (k) => {
        buildMainDesk(k);
        buildMic(k);
      };
    },
  },
  "second-desk": {
    label: "A standing desk with two screens, a laptop and a row of toys",
    load: async () =>
      (await import("../scene/builders/second-desk")).buildSecondDesk,
  },
  pc: {
    label: "A desktop computer with a glass side and lit fans",
    load: async () => (await import("../scene/builders/pc-and-mic")).buildPC,
  },
  chair: {
    label: "A gaming chair",
    load: async () =>
      (await import("../scene/builders/chair-and-crate")).buildBossChair,
  },
  crate: {
    label: "A supply crate with a lid that opens",
    load: async () =>
      (await import("../scene/builders/chair-and-crate")).buildSupplyCrate,
  },
  drawers: {
    label: "A chest of drawers and two cabinets, with gadgets and a fan on top",
    load: async () => {
      const [{ buildDrawersAndTheFan }, { buildOnTheMalm }] = await Promise.all(
        [
          import("../scene/builders/drawers"),
          import("../scene/builders/on-the-malm"),
        ]
      );
      return (k) => {
        buildDrawersAndTheFan(k);
        buildOnTheMalm(k);
      };
    },
  },
  bedside: {
    label: "A drawer unit with a handheld console and a speaker on top",
    load: async () =>
      (await import("../scene/builders/foot-of-bed")).buildFootOfTheBed,
  },
  wardrobe: {
    label: "A wardrobe with a neon sign and a plush toy on top",
    load: async () =>
      (await import("../scene/builders/far-corner")).buildWardrobe,
  },
  "floor-light": {
    label: "A tall light stick in the colours of the 2026 gradient",
    load: async () =>
      (await import("../scene/builders/lights")).buildFloorLight,
  },
  shelves: {
    label: "Wall shelves with an arcade machine, books, a plant and trophies",
    walls: true,
    load: async () =>
      (await import("../scene/builders/high-shelf"))
        .buildHighShelfAndItsTrophies,
  },
  phone: {
    label: "A Samsung Galaxy phone",
    load: async () => {
      const [{ buildGalaxy }, { group }] = await Promise.all([
        import("../scene/builders/galaxy"),
        import("../scene/builders/util"),
      ]);
      return (k) => buildGalaxy(k, group(k.root));
    },
  },
  flowers: {
    label: "A vase of plush flowers",
    load: async () => {
      const [{ flowers }, { toy }] = await Promise.all([
        import("../scene/builders/flowers"),
        import("../scene/builders/toys"),
      ]);
      return (k) => {
        toy(k, "flowers", flowers(k.root, [0, 0, 0]), {
          hit: [0.26, 0.5, 0.26],
          hitAt: [0, 0.28, 0],
          move: "sway",
          dur: 0.9,
        });
      };
    },
  },
  mouse: {
    label: "A gaming mouse",
    load: async () => {
      const [{ g502 }, { toy }] = await Promise.all([
        import("../scene/builders/mouse"),
        import("../scene/builders/toys"),
      ]);
      return (k) => {
        toy(k, "mouse", g502(k.root, [0, 0, 0], 2.6), {
          hit: [0.1, 0.08, 0.15],
          hitAt: [0, 0.02, 0],
          move: "scoot",
        });
      };
    },
  },
  headphones: {
    label: "A pair of headphones",
    load: async () => {
      const [{ xm5 }, { toy }] = await Promise.all([
        import("../scene/builders/gear"),
        import("../scene/builders/toys"),
      ]);
      return (k) => {
        toy(k, "headphones", xm5(k.root, [0, 0, 0], 0.5), {
          hit: [0.25, 0.09, 0.13],
          hitAt: [0, 0.03, 0],
          move: "hop",
        });
      };
    },
  },
  dozy: { label: "A big sleepy plush toy", load: plush("dozy", 0.18) },
  elephant: { label: "A plush elephant", load: plush("elephant", 0.12) },
  rabbit: { label: "A plush rabbit", load: plush("rabbit", 0.11) },
  "red-panda": { label: "A plush red panda", load: plush("redPanda", 0.11) },
  nibble: {
    label: "A plush toy with a biscuit",
    load: plush("nibble", 0.1),
  },
  tree: {
    label: "A Christmas tree with lights, baubles and presents",
    load: async () => (await import("../scene/festive")).buildTree,
  },
  snowman: {
    label: "A small snowman in a red hat",
    load: async () => (await import("../scene/festive")).buildSnowman,
  },
  wreath: {
    label: "A Christmas wreath",
    walls: true,
    load: async () => (await import("../scene/festive")).buildWreath,
  },
  "fairy-lights": {
    label: "Two strings of fairy lights",
    walls: true,
    load: async () => (await import("../scene/festive")).buildLights,
  },
  "santa-hat": {
    label: "A red Santa hat",
    load: async () => {
      const { hat } = await import("../scene/festive");
      return (k) => hat(k.root, [0, 0, 0], 0.12, [0, 0, 0]);
    },
  },
} satisfies Record<string, PropEntry>;

export type PropModel = keyof typeof PROPS;

/** Every model there is, for a picker */
export const PROP_MODELS = Object.keys(PROPS) as PropModel[];
