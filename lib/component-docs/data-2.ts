import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

// The second half of the Data group. The first half is in data.ts.
export const DATA_DOCS_2: Record<string, ComponentDocExtra> = {
  "growth-chart": {
    group: "Data",
    usage: {
      imports: `import { GrowthChart, GrowthTotals } from "@/components/growth-chart";`,
      code: `const series = [
  { key: "youtube", label: "YouTube", color: "#FF0000" },
  { key: "twitch", label: "Twitch", color: "#9146FF" },
];

// data: [{ label: "Day 1", youtube: 0, twitch: 0 }, and so on]
<GrowthChart data={data} series={series} />
<GrowthTotals data={data} series={series} />`,
    },
    props: [
      {
        of: "GrowthChart",
        rows: [
          {
            name: "data",
            type: "GrowthPoint[]",
            description:
              "The points, oldest first. Each is an object with an axis label and one number per line.",
          },
          {
            name: "series",
            type: "readonly GrowthSeries[]",
            description: "The lines to draw, in the order of the toggles.",
          },
          {
            name: "xKey",
            type: "string",
            default: `"label"`,
            description: "The field of each point that holds its axis label.",
          },
          {
            name: "defaultHidden",
            type: "readonly string[]",
            description: "Keys of the lines that start switched off.",
          },
          {
            name: "height",
            type: "number",
            default: "320",
            description: "Height of the chart in pixels.",
          },
          {
            name: "showLabels",
            type: "boolean",
            default: "true",
            description:
              "Shows each line's name on its toggle. Without it a toggle is just its icon.",
          },
          {
            name: "format",
            type: "(value: number) => string",
            default: "en-US number",
            description: "How a number is written in the tooltip.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "GrowthSeries",
        rows: [
          {
            name: "key",
            type: "string",
            description:
              "The field of each point that holds this line's number.",
          },
          {
            name: "label",
            type: "string",
            description: "The name shown on the toggle and in the tooltip.",
          },
          {
            name: "color",
            type: "string",
            description: "CSS colour of the line.",
          },
          {
            name: "icon",
            type: "ReactNode",
            default: "a dot in the line's colour",
            description: "A small logo or icon for the toggle.",
          },
        ],
      },
      {
        of: "GrowthTotals",
        rows: [
          {
            name: "data",
            type: "GrowthPoint[]",
            description: "The same points the chart draws.",
          },
          {
            name: "series",
            type: "readonly GrowthSeries[]",
            description: "The same lines the chart draws.",
          },
          {
            name: "at",
            type: "number",
            default: "the last point",
            description: "Index of the point whose numbers show.",
          },
          {
            name: "from",
            type: "number",
            default: "the point before",
            description: "Index of the point to compare with.",
          },
          {
            name: "format",
            type: "(value: number) => string",
            default: "en-US number",
            description: "How a number is written.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "It draws with Recharts, which the install adds.",
      "Every line shares one scale, so one large line flattens the rest. List it in defaultHidden, or let people switch it off.",
      "The tooltip follows the pointer, and a finger held on the chart.",
      "Reduced motion draws the lines without the opening sweep.",
    ],
  },
  "visitors-board": {
    group: "Data",
    usage: {
      imports: `import { VisitorsBoard } from "@/components/visitors-board";
import { shortCount } from "@/lib/short-count";`,
      code: `<VisitorsBoard
  caption="Last 12 months"
  kicker="People who visited"
  note="people stopped by the site"
  rows={[
    { label: "Visits", value: shortCount(stats.visits) },
    { label: "Pageviews", value: shortCount(stats.pageviews) },
  ]}
  title="The site"
  value={shortCount(stats.visitors)}
/>`,
    },
    props: [
      {
        of: "VisitorsBoard",
        rows: [
          {
            name: "value",
            type: "ReactNode",
            description:
              "The headline number, already written the way it should read.",
          },
          {
            name: "rows",
            type: "readonly VisitorsBoardRow[]",
            description:
              "The rows of the scoreboard beside the big number: { label, value }.",
          },
          {
            name: "kicker",
            type: "ReactNode",
            description: "Small line over the big number.",
          },
          {
            name: "note",
            type: "ReactNode",
            description:
              "One sentence under the big number that says what it means.",
          },
          {
            name: "caption",
            type: "ReactNode",
            description: "Small print: the period counted and who counted it.",
          },
          {
            name: "title",
            type: "ReactNode",
            description: "Heading of the scoreboard.",
          },
          {
            name: "accent",
            type: "string",
            default: "--primary at 35%",
            description:
              "CSS colour of the offset shadow behind the big number.",
          },
          {
            name: "animate",
            type: "boolean",
            default: "true",
            description:
              "Slides the two halves in when the board scrolls into view.",
          },
          {
            name: "children",
            type: "ReactNode",
            description:
              "Anything to show under the rows, such as the most read page.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "shortCount",
        rows: [
          {
            name: "count",
            type: "number",
            description:
              "Returns the count written the short way: 950 stays 950, 24300 becomes 24.3k.",
          },
        ],
      },
    ],
    notes: [
      "You supply every number as it should read. It fetches nothing, so load your analytics on the server and pass the results in.",
      "shortCount installs as its own plain file, lib/short-count.ts, so a Server Component can call it too.",
      "The two halves sit side by side when the board itself is wide enough, and stack when it is not, whatever the screen.",
      "Reduced motion shows the board without the slide.",
    ],
  },
  "stat-row": {
    group: "Data",
    usage: {
      imports: `import { StatChip } from "@/components/stat-chip";
import { StatRow } from "@/components/stat-row";`,
      code: `<StatRow
  items={[
    { value: "2k", label: "visitors a month" },
    { value: "2.7k", label: "pageviews a month" },
  ]}
/>

<StatChip
  groups={[{ title: "last 30 days", items: lastMonth }]}
  heading="this site"
  label="24.3k visitors in the last 12 months. Show site stats"
  value="24.3k"
/>`,
    },
    props: [
      {
        of: "StatRow",
        rows: [
          {
            name: "items",
            type: "readonly StatRowItem[]",
            description:
              "The numbers, in the order they read: { label, value, hint? }. Labels must differ.",
          },
          {
            name: "variant",
            type: `"plain" | "tiles"`,
            default: `"plain"`,
            description:
              "Bare numbers on the page, or each number on its own soft tile.",
          },
          {
            name: "columns",
            type: "2 | 3 | 4",
            default: "4",
            description:
              "The most numbers across when the row has the room. Narrow rows hold two.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "StatChip",
        rows: [
          {
            name: "value",
            type: "ReactNode",
            description: "The one number that shows on the chip itself.",
          },
          {
            name: "label",
            type: "string",
            description:
              "What the button says to a screen reader, number included.",
          },
          {
            name: "groups",
            type: "readonly StatChipGroup[]",
            description:
              "The groups of numbers inside the popover: { title, items }, shown as tiles two across.",
          },
          {
            name: "heading",
            type: "ReactNode",
            description: "Heading of the popover.",
          },
          {
            name: "caption",
            type: "ReactNode",
            description:
              "Small line beside the heading, such as the date counted.",
          },
          {
            name: "notes",
            type: "readonly StatChipNote[]",
            description:
              "Lines of plain facts under the tiles: { label, value }. A value can be a link.",
          },
          {
            name: "icon",
            type: "ReactNode",
            default: "three bars of a chart",
            description: "Replaces the mark on the chip.",
          },
          {
            name: "side",
            type: `"top" | "bottom" | "left" | "right"`,
            default: `"bottom"`,
            description: "Which side of the chip the popover opens on.",
          },
          {
            name: "align",
            type: `"start" | "center" | "end"`,
            default: `"center"`,
            description: "How the popover lines up with the chip.",
          },
          CLASS_NAME,
          {
            name: "contentClassName",
            type: "string",
            description: "Classes for the popover.",
          },
        ],
      },
    ],
    notes: [
      "You supply every number as it should read. Neither part fetches anything.",
      "The row counts its columns from its own width, so it also fits a sidebar or a card.",
      "The chip opens its popover on click or tap, and closes on Escape or a click outside. It needs the popover part, which the install adds.",
    ],
  },
};
