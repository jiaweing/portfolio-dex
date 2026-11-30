import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

export const MOTION_DOCS: Record<string, ComponentDocExtra> = {
  "tilt-card": {
    group: "Motion",
    usage: {
      imports: `import { TiltCard } from "@/components/tilt-card";`,
      code: `<TiltCard className="rounded-2xl" foil>
  <img alt="" className="rounded-2xl" src="/card.png" />
</TiltCard>`,
    },
    props: [
      {
        of: "TiltCard",
        rows: [
          {
            name: "max",
            type: "number",
            default: "9",
            description: "The furthest it leans, in degrees.",
          },
          {
            name: "foil",
            type: "boolean",
            default: "false",
            description: "Adds a holographic sheen that follows the pointer.",
          },
          {
            name: "perspective",
            type: "number",
            default: "900",
            description: "Perspective in pixels. Smaller looks steeper.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "It sets --mx and --my (0 to 1) on itself, so children can follow the pointer too, for example a background position.",
      "Touch input and reduced motion keep the card flat.",
    ],
  },
  "count-up": {
    group: "Motion",
    usage: {
      imports: `import { CountUp } from "@/components/count-up";`,
      code: `<CountUp suffix="+" to={4200} />`,
    },
    props: [
      {
        of: "CountUp",
        rows: [
          {
            name: "to",
            type: "number",
            description: "The number it lands on.",
          },
          {
            name: "from",
            type: "number",
            default: "0",
            description: "Where it starts.",
          },
          {
            name: "duration",
            type: "number",
            default: "1600",
            description: "Length of the count, in milliseconds.",
          },
          {
            name: "decimals",
            type: "number",
            default: "0",
            description: "Digits after the decimal point.",
          },
          {
            name: "prefix / suffix",
            type: "string",
            description: 'Text around the number, such as "$" or "k".',
          },
          {
            name: "locale",
            type: "string",
            description: "Locale for the separators. Defaults to the browser.",
          },
          {
            name: "threshold",
            type: "number",
            default: "0.4",
            description: "How much must be on screen before it starts.",
          },
          {
            name: "repeat",
            type: "boolean",
            default: "false",
            description: "Count again each time it comes back into view.",
          },
        ],
      },
    ],
  },
  "stats-bento": {
    group: "Motion",
    usage: {
      imports: `import { StatsBento } from "@/components/stats-bento";`,
      code: `<StatsBento
  items={[
    { value: 18, label: "Products shipped", size: "hero" },
    { value: 4.9, decimals: 1, label: "Average rating" },
    { value: 120, suffix: "k", label: "Monthly visits", size: "wide" },
  ]}
/>`,
    },
    props: [
      {
        of: "StatsBento",
        rows: [
          {
            name: "items",
            type: "StatsBentoItem[]",
            description: "The tiles, in order.",
          },
          {
            name: "rowHeight",
            type: "number",
            default: "160",
            description: "Row height in pixels.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "StatsBentoItem",
        rows: [
          {
            name: "value",
            type: "number",
            description: "The number the tile springs up to.",
          },
          { name: "label", type: "string", description: "What it counts." },
          {
            name: "sublabel",
            type: "string",
            description: "A small line next to the icon.",
          },
          { name: "icon", type: "ReactNode", description: "Top left icon." },
          {
            name: "prefix / suffix",
            type: "string",
            description: "Text around the number.",
          },
          {
            name: "decimals",
            type: "number",
            default: "0",
            description: "Digits after the decimal point.",
          },
          {
            name: "href",
            type: "string",
            description:
              "Makes the tile a link. External links open in a new tab.",
          },
          {
            name: "size",
            type: '"default" | "wide" | "tall" | "hero"',
            default: '"default"',
            description: "wide spans two columns, tall two rows, hero both.",
          },
        ],
      },
    ],
  },
};
