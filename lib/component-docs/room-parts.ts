import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra, PropRow } from "./types";

// Docs for the 3D room's parts: the kit, its models and its effects. Each
// installs on its own and shares room-kit with the room.

const SPIN: PropRow = {
  name: "spin",
  type: "number",
  default: "0.35",
  description: "Turns a second on its own. 0 holds it still.",
};

const STAGE_CLASS: PropRow = {
  ...CLASS_NAME,
  description:
    "Classes on the stage. It fills its parent, so give the parent a height.",
};

const LABEL: PropRow = {
  name: "label",
  type: "string",
  description: "What screen readers say for it.",
};

const LAYER_CLASS: PropRow = {
  ...CLASS_NAME,
  description:
    "Classes on the layer. It lies over its parent, so give the parent a position.",
};

const TRIGGER: PropRow = {
  name: "trigger",
  type: "unknown",
  description:
    "Sets it off each time it becomes a new value that is not false, 0 or empty: a flag going true, or a count going up.",
};

const colorsRow = (fallback: string): PropRow => ({
  name: "colors",
  type: "string[]",
  default: fallback,
  description: "Any CSS colours, oklch() and color-mix() included.",
});

const STAGE_NOTES = [
  "Drag sideways to turn it. Up and down drags still scroll the page.",
  "three.js is only fetched in the browser, once it is on the page. Nothing is drawn while it is scrolled out of sight, and the WebGL context is let go on unmount.",
  "For visitors who ask for reduced motion, it holds still and a press jumps straight to where it ends.",
];

const LAYER_NOTES = [
  "It draws on a see-through canvas over its parent and takes no clicks.",
  "three.js is only fetched in the browser, the first time it is needed.",
];

export const ROOM_PART_DOCS: Record<string, ComponentDocExtra> = {
  "room-kit": {
    group: "Decor",
    usage: {
      imports: `import { Group } from "three";
import { ModelStage } from "@/components/room/model-stage";
import { ball, box, INK, weld } from "@/components/room/scene/kit";`,
      code: `<div className="h-64 w-64">
  <ModelStage
    build={(mats) => {
      const root = new Group();
      box(root, INK.indigo, [0.6, 0.4, 0.6], [0, 0, 0]);
      ball(root, INK.amber, 0.18, [0, 0.58, 0]);
      weld(root, mats);
      return { object: root };
    }}
    label="A blue block with a gold ball on top"
    modelKey="block"
  />
</div>`,
    },
    props: [
      {
        of: "ModelStage",
        rows: [
          {
            name: "build",
            type: "(mats, box, still) => Model | Promise<Model>",
            description:
              "Makes the model from the room's paints. A Model is { object, idle?, hover?, press?, dispose? }.",
          },
          {
            name: "modelKey",
            type: "string",
            description: "Changes when build would make something else.",
          },
          SPIN,
          {
            name: "label",
            type: "string",
            description: "What screen readers say for it.",
          },
          STAGE_CLASS,
        ],
      },
      {
        of: "scene/kit",
        rows: [
          {
            name: "box, cyl, ball",
            type: "(parent, color, size, at, opts?) => Mesh",
            description:
              "Soft shapes in one flat ink each. weld(root, mats) joins them into one mesh.",
          },
          {
            name: "INK, INK_LIST",
            type: "Color",
            description:
              "The seven inks of the 2026 gradient, and the ink and paper.",
          },
          {
            name: "oklch",
            type: "(l, c, h) => Color",
            description: "A three.js colour from OKLCH.",
          },
        ],
      },
    ],
    notes: [
      "Every other part of the room installs this first, so the room, the models and the effects share one copy.",
      ...STAGE_NOTES,
    ],
  },
  "vinyl-figure": {
    group: "Decor",
    usage: {
      imports: `import { VinylFigure } from "@/components/room/vinyl-figure";`,
      code: `<div className="h-64 w-48">
  <VinylFigure variant="gold" />
</div>`,
    },
    props: [
      {
        of: "VinylFigure",
        rows: [
          {
            name: "variant",
            type: '"classic" | "gold"',
            default: '"classic"',
            description: "classic wears a black tee. gold stands on a plinth.",
          },
          {
            name: "pose",
            type: '"stand" | "sit" | "perch"',
            default: '"stand"',
            description:
              "Standing, sitting with its legs out, or perched upright on an edge.",
          },
          {
            name: "holding",
            type: '"none" | "cup" | "laptop" | "wave" | "light" | "pad"',
            default: '"none", "wave" for gold',
            description: "What it has in its hands.",
          },
          SPIN,
          LABEL,
          STAGE_CLASS,
        ],
      },
    ],
    notes: ["Press it and it spins.", ...STAGE_NOTES],
  },
  "room-prop": {
    group: "Decor",
    usage: {
      imports: `import { RoomProp } from "@/components/room/room-prop";`,
      code: `<div className="h-72 w-72">
  <RoomProp model="bed" />
</div>`,
    },
    props: [
      {
        of: "RoomProp",
        rows: [
          {
            name: "model",
            type: '"bed" | "main-desk" | "second-desk" | "pc" | "chair" | "crate" | "drawers" | "bedside" | "wardrobe" | "floor-light" | "shelves" | "phone" | "flowers" | "mouse" | "headphones" | "dozy" | "elephant" | "rabbit" | "red-panda" | "nibble" | "tree" | "snowman" | "wreath" | "fairy-lights" | "santa-hat"',
            description: "Which thing of the room to show.",
          },
          SPIN,
          {
            ...LABEL,
            description: "What screen readers say for it. Default: what it is.",
          },
          STAGE_CLASS,
        ],
      },
    ],
    notes: [
      "A press sets it off the way it does in the room: drawers open, lights go off and on, toys hop.",
      "Writing on screens and signs uses the page's own font.",
      ...STAGE_NOTES,
    ],
  },
  confetti: {
    group: "Decor",
    usage: {
      imports: `import { Confetti } from "@/components/room/confetti";`,
      code: `const [count, setCount] = useState(0);

<div className="relative h-80">
  <button onClick={() => setCount((n) => n + 1)}>Celebrate</button>
  <Confetti trigger={count} />
</div>`,
    },
    props: [
      {
        of: "Confetti",
        rows: [
          {
            name: "ref",
            type: "Ref<{ fire: () => void }>",
            description: "fire() throws a handful.",
          },
          TRIGGER,
          {
            name: "count",
            type: "number",
            default: "110",
            description: "Scraps a throw.",
          },
          colorsRow("the seven inks"),
          LAYER_CLASS,
        ],
      },
    ],
    notes: [...LAYER_NOTES, "With reduced motion, nothing is thrown."],
  },
  "sparkle-burst": {
    group: "Decor",
    usage: {
      imports: `import { SparkleBurst } from "@/components/room/sparkle-burst";`,
      code: `const burst = useRef<SparkleBurstHandle>(null);

<div className="relative h-80" onClick={(e) => {
  const r = e.currentTarget.getBoundingClientRect();
  burst.current?.fire({
    x: (e.clientX - r.left) / r.width,
    y: (e.clientY - r.top) / r.height,
  });
}}>
  <SparkleBurst ref={burst} />
</div>`,
    },
    props: [
      {
        of: "SparkleBurst",
        rows: [
          {
            name: "ref",
            type: "Ref<{ fire: (at?: { x, y }) => void }>",
            description:
              "fire() bursts at a spot, x across and y down, each 0 to 1.",
          },
          TRIGGER,
          {
            name: "at",
            type: "{ x: number; y: number }",
            default: "{ x: 0.5, y: 0.5 }",
            description: "Where a burst goes off when fire() is not told.",
          },
          {
            name: "count",
            type: "number",
            default: "16",
            description: "Gems a burst.",
          },
          {
            name: "size",
            type: "number",
            default: "1",
            description: "How big a burst is. 1 is about 200 pixels across.",
          },
          colorsRow("the 2026 gradient"),
          LAYER_CLASS,
        ],
      },
    ],
    notes: [...LAYER_NOTES, "With reduced motion, nothing bursts."],
  },
  snowfall: {
    group: "Decor",
    usage: {
      imports: `import { Snowfall } from "@/components/room/snowfall";`,
      code: `<div className="relative h-80 bg-slate-900">
  <Snowfall density={1.5} />
</div>`,
    },
    props: [
      {
        of: "Snowfall",
        rows: [
          {
            name: "density",
            type: "number",
            default: "1",
            description: "1 is a flake for every 100 by 100 pixels.",
          },
          {
            name: "speed",
            type: "number",
            default: "1",
            description: "1 is a gentle fall.",
          },
          colorsRow("paper white"),
          LAYER_CLASS,
        ],
      },
    ],
    notes: [
      ...LAYER_NOTES,
      "It snows for as long as it is on the page. The default white needs something darker behind it.",
      "With reduced motion, the flakes hang still in the air.",
    ],
  },
  fireworks: {
    group: "Decor",
    usage: {
      imports: `import { Fireworks } from "@/components/room/fireworks";`,
      code: `const [shows, setShows] = useState(0);

<div className="relative h-96 bg-slate-950">
  <button onClick={() => setShows((n) => n + 1)}>Launch</button>
  <Fireworks trigger={shows} sparklers={2} />
</div>`,
    },
    props: [
      {
        of: "Fireworks",
        rows: [
          {
            name: "ref",
            type: "Ref<{ fire, burst, show }>",
            description:
              "fire(shell?) sends one shell up, burst(at?) goes off on the spot with a shock ring, show(shells?) sends a volley.",
          },
          TRIGGER,
          {
            name: "shells",
            type: "number",
            default: "6",
            description: "Shells in a volley. The last is a big willow.",
          },
          {
            name: "sparklers",
            type: "number",
            default: "0",
            description: "Sparklers fizzing along the bottom edge.",
          },
          colorsRow("the inks, in pairs"),
          LAYER_CLASS,
        ],
      },
      {
        of: "FireworkShell",
        rows: [
          {
            name: "x, y",
            type: "number",
            description:
              "Where it bursts, each 0 to 1. Left out, a spot in the top half.",
          },
          {
            name: "kind",
            type: '"ball" | "ring" | "willow"',
            description:
              "A ball with a smaller one inside, a ring, or a willow with tails.",
          },
          {
            name: "big",
            type: "boolean",
            description: "Twice the scraps, and a shock ring.",
          },
        ],
      },
    ],
    notes: [...LAYER_NOTES, "With reduced motion, nothing goes up."],
  },
  "dot-lights": {
    group: "Decor",
    usage: {
      imports: `import { DotLights } from "@/components/room/dot-lights";`,
      code: `<div className="relative h-60 bg-slate-950">
  <DotLights text="2027" />
</div>`,
    },
    props: [
      {
        of: "DotLights",
        rows: [
          {
            name: "text",
            type: "string",
            description:
              "Digits, A to Z, spaces and common marks, five dots wide and seven tall. Anything else is a gap.",
          },
          {
            name: "ref",
            type: "Ref<{ replay: () => void }>",
            description: "replay() flies the lights out again.",
          },
          TRIGGER,
          {
            name: "dotSize",
            type: "number",
            default: "24",
            description:
              "The most pixels between two dots. Smaller when the text would not fit.",
          },
          {
            name: "hold",
            type: "number",
            description:
              "Seconds before the lights fall away. Left out, they stay up.",
          },
          colorsRow("the 2026 gradient"),
          LAYER_CLASS,
        ],
      },
    ],
    notes: [
      ...LAYER_NOTES,
      "With reduced motion, the lights stand in place without flying in.",
    ],
  },
  "ember-shower": {
    group: "Decor",
    usage: {
      imports: `import { EmberShower } from "@/components/room/ember-shower";`,
      code: `const [n, setN] = useState(0);

<div className="relative h-80 bg-stone-950">
  <button onClick={() => setN((x) => x + 1)}>Strike</button>
  <EmberShower trigger={n} />
</div>`,
    },
    props: [
      {
        of: "EmberShower",
        rows: [
          {
            name: "ref",
            type: "Ref<{ fire: () => void }>",
            description: "fire() starts a shower.",
          },
          TRIGGER,
          {
            name: "count",
            type: "number",
            default: "34",
            description: "Embers a shower.",
          },
          colorsRow("gold to red"),
          LAYER_CLASS,
        ],
      },
    ],
    notes: [...LAYER_NOTES, "With reduced motion, nothing falls."],
  },
};
