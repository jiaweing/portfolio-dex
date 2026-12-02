import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

export const DECOR_DOCS: Record<string, ComponentDocExtra> = {
  "seasonal-garland": {
    group: "Decor",
    usage: {
      imports: `import { SeasonalGarland } from "@/components/seasonal-garland";`,
      code: `<header className="relative">
  ...
  <SeasonalGarland season="christmas" />
</header>`,
    },
    props: [
      {
        of: "SeasonalGarland",
        rows: [
          {
            name: "season",
            type: '"christmas" | "halloween" | "new-year" | "lunar-new-year" | "valentines" | "easter"',
            description: "Which trim to draw.",
          },
          {
            name: "edge",
            type: '"top" | "bottom"',
            default: '"bottom"',
            description:
              "bottom piles things on the edge and lets them hang below it. top hangs them from the top.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "Put it inside an element with relative positioning. It reaches 26px above the edge and 46px below it.",
      "The animations stop for visitors who ask for reduced motion.",
    ],
  },
  "generative-cover": {
    group: "Decor",
    usage: {
      imports: `import { GenerativeCover } from "@/components/generative-cover";`,
      code: `<div className="aspect-[3/4] w-40 overflow-hidden rounded-xl">
  <GenerativeCover seed="The Pragmatic Programmer" />
</div>`,
    },
    props: [
      {
        of: "GenerativeCover",
        rows: [
          {
            name: "seed",
            type: "string",
            description:
              "Any string, like a title. The same seed always draws the same cover.",
          },
          {
            ...CLASS_NAME,
            description: "Extra classes. By default it fills its parent.",
          },
        ],
      },
    ],
  },
  "passport-stamp": {
    group: "Decor",
    usage: {
      imports: `import { PassportStamp } from "@/components/passport-stamp";`,
      code: `<PassportStamp
  city="Tokyo"
  className="w-40"
  country="Japan"
  date="2026"
  ink="red"
  shape="circle-dots"
  tilt={-8}
/>`,
    },
    props: [
      {
        of: "PassportStamp",
        rows: [
          {
            name: "city",
            type: "string",
            description:
              "The big line. Long two word names wrap onto two lines.",
          },
          { name: "country", type: "string", description: "The small line." },
          {
            name: "date",
            type: "string",
            description: "A year or a fuller date, printed as given.",
          },
          {
            name: "shape",
            type: '"circle" | "circle-dots" | "oval" | "rect" | "rect-band" | "ticket" | "triangle" | "hexagon" | "octagon"',
            default: '"circle"',
            description: "The border and layout.",
          },
          {
            name: "ink",
            type: '"red" | "blue" | "green" | "violet" | "teal" | "magenta" | "orange" | "black" | "indigo"',
            default: '"red"',
            description: "Ink colour, with its own light and dark values.",
          },
          {
            name: "tilt",
            type: "number",
            default: "0",
            description: "Rotation in degrees, clockwise.",
          },
          {
            name: "grain",
            type: "number",
            description:
              "Seed for the worn ink texture. Picked from the city by default.",
          },
          {
            ...CLASS_NAME,
            description: "Classes on the wrapper. Set the width here.",
          },
        ],
      },
    ],
  },
};
