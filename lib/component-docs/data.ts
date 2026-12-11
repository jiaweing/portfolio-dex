import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

// The rest of the Data group is in data-2.ts, to keep both files short
export const DATA_DOCS: Record<string, ComponentDocExtra> = {
  "contributions-band": {
    group: "Data",
    usage: {
      imports: `import { ContributionsBand } from "@/components/contributions-band";`,
      code: `const days = [
  { date: "2026-01-01", count: 34 },
  // and so on: one entry for every day, oldest first
];

<ContributionsBand days={days} fade />`,
    },
    props: [
      {
        of: "ContributionsBand",
        rows: [
          {
            name: "days",
            type: "ContributionDay[]",
            description:
              "One entry per day, oldest first, with no days missing: { date, count, level? }.",
          },
          {
            name: "colors",
            type: "readonly string[]",
            default: "five tints of --primary",
            description: "Five CSS colours, from an empty day to the busiest.",
          },
          {
            name: "weekStart",
            type: "0 | 1",
            default: "0",
            description: "The day a week starts on: 0 is Sunday, 1 is Monday.",
          },
          {
            name: "fade",
            type: "boolean",
            default: "false",
            description: "Fades the band out at its left and right ends.",
          },
          {
            name: "minWidth",
            type: "number",
            default: "560",
            description:
              "The narrowest the whole band is drawn, in pixels. A narrower box crops the oldest weeks.",
          },
          {
            name: "animate",
            type: "boolean",
            default: "true",
            description:
              "Pops the squares in from the middle the first time it is seen.",
          },
          {
            name: "unit",
            type: "readonly [string, string]",
            default: `["contribution", "contributions"]`,
            description: "The word after the count: one of them, then several.",
          },
          {
            name: "label",
            type: "string",
            default: "the total and the unit",
            description: "What a screen reader hears for the whole band.",
          },
          {
            name: "tooltip",
            type: "(day: ContributionDay) => ReactNode",
            description: "Draws your own tooltip content for a day.",
          },
          {
            name: "locale",
            type: "string",
            default: `"en-US"`,
            description: "Locale for the numbers and the date.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "You supply the days. A level from 0 to 4 on a day picks its colour; without one it is worked out from the counts.",
      "The band scales to the width it is given. Under minWidth it keeps its size and shows the newest weeks.",
      "A mouse shows the day under it and hides it on leaving. A tap shows a day and keeps it.",
      "Reduced motion shows every square at once and the tooltip moves without gliding.",
    ],
  },
  "tile-map": {
    group: "Data",
    usage: {
      imports: `import { TileMap } from "@/components/tile-map";`,
      code: `<TileMap
  bestNote="the longest ride of the year"
  days={days}
  unit={{
    noun: (count) => (count === 1 ? "kilometre" : "kilometres"),
    loud: "far",
  }}
/>`,
    },
    props: [
      {
        of: "TileMap",
        rows: [
          {
            name: "days",
            type: "TileMapDay[]",
            description:
              "One entry per day, oldest first, with no days missing: { date, count, level? }.",
          },
          {
            name: "best",
            type: "TileMapDay | null",
            default: "the busiest day",
            description:
              "The day that wears a ring and is read out while nothing is hovered. Pass null for none.",
          },
          {
            name: "bestNote",
            type: "string",
            default: `"the best day of the year"`,
            description: "What is said after the best day's date.",
          },
          {
            name: "unit",
            type: "Partial<TileMapUnit>",
            default: "contributions, quiet to busy",
            description:
              "The wording: amount(count) writes a count, noun(count) is the word after it, quiet and loud name the two ends of the key.",
          },
          {
            name: "colors",
            type: "readonly string[]",
            default: "--foreground at 10%, then four tints of --primary",
            description: "Five CSS colours, from an empty day to the busiest.",
          },
          {
            name: "weekStart",
            type: "0 | 1",
            default: "0",
            description: "The day a week starts on: 0 is Sunday, 1 is Monday.",
          },
          {
            name: "minWidth",
            type: "number",
            default: "660",
            description:
              "The narrowest the map gets, in pixels, before it scrolls sideways.",
          },
          {
            name: "startAt",
            type: `"start" | "end"`,
            default: `"end"`,
            description: "Which end shows first when the map has to scroll.",
          },
          {
            name: "locale",
            type: "string",
            default: `"en-US"`,
            description:
              "Locale for the month names, the numbers and the date.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "You supply the days. A level from 0 to 4 on a day picks its colour; without one it is worked out from the counts.",
      "On a narrow screen the map keeps its size and scrolls sideways, opening on the newest weeks.",
      "A mouse reads out the day under it and goes back to the best day on leaving. A tap keeps its day on show.",
      "Reduced motion shows every tile at once, with no pop and no growing on hover.",
    ],
  },
  "month-bars": {
    group: "Data",
    usage: {
      imports: `import { MonthBars } from "@/components/month-bars";`,
      code: `// twelve numbers, January first
<MonthBars label="Posts per month" values={postsPerMonth} />`,
    },
    props: [
      {
        of: "MonthBars",
        rows: [
          {
            name: "values",
            type: "readonly number[]",
            description:
              "One number per bar, in order. Twelve of them make a year from January.",
          },
          {
            name: "label",
            type: "string",
            description: "What the chart shows, said to a screen reader.",
          },
          {
            name: "max",
            type: "number",
            default: "the largest value",
            description: "The value a full height bar stands for.",
          },
          {
            name: "floor",
            type: "number",
            default: "3",
            description:
              "The shortest a bar gets, in percent, so a small month still shows.",
          },
          {
            name: "names",
            type: "readonly string[]",
            default: "January to December",
            description: "The name of each bar, used when it is read out.",
          },
          {
            name: "marks",
            type: "readonly string[]",
            default: "the first letter of each name",
            description: "The short mark under each bar.",
          },
          {
            name: "format",
            type: "(value: number) => string",
            default: "en-US number",
            description: "How a value is written above its bar.",
          },
          {
            name: "describe",
            type: "(index: number, value: number) => string",
            default: "name: value",
            description: "How one bar reads out to a screen reader.",
          },
          {
            name: "color",
            type: "string",
            default: "--primary at 28%",
            description: "CSS colour of the bars.",
          },
          {
            name: "peakColor",
            type: "string",
            default: "var(--primary)",
            description: "CSS colour of the tallest bar.",
          },
          {
            name: "height",
            type: "number",
            default: "170",
            description: "Height of the chart in pixels.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "The bars grow from the floor one after another when the chart scrolls into view.",
      "The tallest bar keeps its value on show. The others show theirs on hover or on a tap.",
      "For bars that are not months, pass your own names, for example the days of a week.",
      "Reduced motion draws the bars at full height at once.",
    ],
  },
};
