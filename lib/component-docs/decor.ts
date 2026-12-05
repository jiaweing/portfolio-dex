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
  room: {
    group: "Decor",
    preview: "bleed",
    usage: {
      imports: `import { Room } from "@/components/room/room";`,
      code: `<div className="h-[480px] w-full">
  <Room time="auto" />
</div>`,
    },
    props: [
      {
        of: "Room",
        rows: [
          {
            name: "time",
            type: '"auto" | "day" | "night"',
            default: '"auto"',
            description:
              "auto follows the visitor's clock: dawn 6 to 8, day 8 to 18, dusk 18 to 20, night after that.",
          },
          {
            name: "lights",
            type: "boolean",
            description:
              "Every light in the room, on or off. Set it to control the lights yourself.",
          },
          {
            name: "defaultLights",
            type: "boolean",
            default: "true",
            description: "Where the lights start when lights is not set.",
          },
          {
            name: "onLightsChange",
            type: "(on: boolean) => void",
            description: "The light switch by the door was pressed.",
          },
          {
            name: "name",
            type: "string",
            default: '"MY ROOM"',
            description: "The name on the sign over the door.",
          },
          {
            name: "festive",
            type: "boolean",
            default: "false",
            description:
              "Dresses the room up: a tree, lights, Santa hats and snow outside.",
          },
          {
            name: "onHover",
            type: "(id: string | null) => void",
            description: "The thing under the pointer, by id, such as bed.",
          },
          {
            name: "onSelect",
            type: "(id: string) => void",
            description: "A thing in the room was pressed, by id.",
          },
          {
            name: "label",
            type: "string",
            description: "What screen readers say for the room.",
          },
          {
            ...CLASS_NAME,
            description:
              "Classes on the wrapper. It fills its parent, so give the parent a height.",
          },
        ],
      },
    ],
    notes: [
      "Drag to turn the room, pinch or scroll to zoom, and press things to set them off. Escape puts down whatever is picked up.",
      "The room takes the scroll wheel and touch drags that land on it. Leave some page beside or below it, so visitors can still scroll past.",
      "Changing festive or name builds the room again, so set name when the visitor is done typing, not on every key.",
      "three.js is only fetched in the browser, once the room is on the page. Nothing is drawn while it is scrolled out of sight.",
      "For visitors who ask for reduced motion, nothing moves on its own and the camera cuts instead of gliding.",
      "The room keeps its WebGL context only while it is mounted, and lets it go on unmount.",
    ],
  },
};
