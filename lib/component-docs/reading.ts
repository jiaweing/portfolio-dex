import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

export const READING_DOCS: Record<string, ComponentDocExtra> = {
  "scroll-progress": {
    group: "Reading",
    usage: {
      imports: `import { ScrollProgress } from "@/components/scroll-progress";`,
      code: `<ScrollProgress className="fixed inset-x-0 top-0 z-50" />`,
    },
    props: [
      {
        of: "ScrollProgress",
        rows: [
          {
            name: "container",
            type: "RefObject<HTMLElement | null>",
            description:
              "The scroll box to follow. Leave out to follow the page.",
          },
          {
            name: "label",
            type: "string",
            default: '"Reading progress"',
            description: "Name of the bar for screen readers.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "The bar has no position of its own. Pin it with classes such as fixed inset-x-0 top-0, or absolute inside a box.",
      "Change the colour and thickness with classes, for example bg-sky-500 h-1.",
      "With reduced motion the bar jumps to its place with no glide.",
    ],
  },
  "table-of-contents": {
    group: "Reading",
    usage: {
      imports: `import { TableOfContents } from "@/components/table-of-contents";`,
      code: `<aside className="sticky top-24 w-56">
  <TableOfContents collapsed />
</aside>`,
    },
    props: [
      {
        of: "TableOfContents",
        rows: [
          {
            name: "headings",
            type: "TocHeading[]",
            description:
              "The headings to list. Leave out to read them from the page.",
          },
          {
            name: "container",
            type: "RefObject<HTMLElement | null>",
            description:
              "The scroll box that holds the headings. Leave out when the page scrolls.",
          },
          {
            name: "selector",
            type: "string",
            default: '"h1[id], h2[id], h3[id]"',
            description:
              "Which elements count as headings when they are read from the page.",
          },
          {
            name: "collapsed",
            type: "boolean",
            default: "false",
            description:
              "Shows only the tick lines until the list is hovered or focused.",
          },
          {
            name: "side",
            type: '"left" | "right"',
            default: '"right"',
            description: "The side the tick lines sit on.",
          },
          {
            name: "offset",
            type: "number",
            default: "96",
            description:
              "Pixels kept free above a heading, for example under a sticky header.",
          },
          {
            name: "updateHash",
            type: "boolean",
            default: "true",
            description:
              "Puts the heading id in the address bar after a click.",
          },
          {
            name: "onItemClick",
            type: "(id: string) => void",
            description:
              "Called with the heading id after a click, for example to close a drawer.",
          },
          {
            name: "label",
            type: "string",
            default: '"Table of contents"',
            description: "Name of the list for screen readers.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "TocHeading",
        rows: [
          {
            name: "id",
            type: "string",
            description: "The id of the heading element on the page.",
          },
          {
            name: "text",
            type: "string",
            description: "The text shown in the list.",
          },
          {
            name: "level",
            type: "1 | 2 | 3",
            description: "1 is the top level, 3 the deepest.",
          },
        ],
      },
    ],
    notes: [
      "Every heading needs an id. Headings with no id are left out.",
      "Headings are read once, when it mounts. Pass headings yourself if the page changes later.",
      "On touch screens a collapsed list stays open, since there is no hover.",
      "With reduced motion a click jumps to the heading with no smooth scroll.",
    ],
  },
  "back-to-top": {
    group: "Reading",
    usage: {
      imports: `import { BackToTop } from "@/components/back-to-top";`,
      code: "<BackToTop />",
    },
    props: [
      {
        of: "BackToTop",
        rows: [
          {
            name: "container",
            type: "RefObject<HTMLElement | null>",
            description:
              "The scroll box to watch and return to the top. Leave out for the page.",
          },
          {
            name: "threshold",
            type: "number",
            default: "400",
            description: "Pixels scrolled before the button shows.",
          },
          {
            name: "label",
            type: "string",
            default: '"Back to top"',
            description: "Name of the button for screen readers.",
          },
          {
            name: "children",
            type: "ReactNode",
            description: "Replaces the arrow icon.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "It is fixed to the bottom right of the screen. Pass absolute classes to keep it inside a box, next to the scroll box.",
      "While hidden it cannot be clicked or reached with the Tab key.",
      "With reduced motion it jumps to the top with no smooth scroll.",
    ],
  },
  "story-view": {
    group: "Reading",
    usage: {
      imports: `import { StoryView } from "@/components/story-view";`,
      code: `const slides = [
  { id: "cities", content: <CitiesSlide /> },
  { id: "flight", content: <FlightSlide />, duration: 8000 },
];

{open ? <StoryView onClose={() => setOpen(false)} slides={slides} /> : null}`,
    },
    props: [
      {
        of: "StoryView",
        rows: [
          {
            name: "slides",
            type: "StorySlide[]",
            description: "The slides, in order.",
          },
          {
            name: "duration",
            type: "number",
            default: "5000",
            description: "How long each slide stays, in milliseconds.",
          },
          {
            name: "startIndex",
            type: "number",
            default: "0",
            description: "The slide it opens on.",
          },
          {
            name: "loop",
            type: "boolean",
            default: "false",
            description:
              "Starts again from the first slide after the last one.",
          },
          {
            name: "contained",
            type: "boolean",
            default: "false",
            description:
              "Fills the parent box in place of the whole screen. The parent needs a size.",
          },
          {
            name: "onClose",
            type: "() => void",
            description:
              "Called by the close button, by Escape and after the last slide. The close button only shows when this is set.",
          },
          {
            name: "onIndexChange",
            type: "(index: number) => void",
            description: "Called with the new index when the slide changes.",
          },
          {
            name: "header",
            type: "ReactNode",
            description: "Shown top left under the bars, such as a name.",
          },
          {
            name: "footer",
            type: "ReactNode",
            description: "Shown at the bottom, such as a caption.",
          },
          {
            name: "labels",
            type: "Partial<Record<...>>",
            description:
              "Text for the controls: story, previous, next, pause, play and close.",
          },
          {
            name: "className",
            type: "string",
            description: "Extra classes for the stage that holds the slides.",
          },
        ],
      },
      {
        of: "StorySlide",
        rows: [
          {
            name: "id",
            type: "string",
            description: "A stable id, used as the key.",
          },
          {
            name: "content",
            type: "ReactNode",
            description: "What the slide shows. It gets the whole stage.",
          },
          {
            name: "duration",
            type: "number",
            description: "How long this slide stays, in milliseconds.",
          },
        ],
      },
    ],
    notes: [
      "Tap the left third to go back and the rest to go on. Hold to pause.",
      "Arrow keys move, Space pauses and Escape closes. Inside a box the keys only work while focus is in the story.",
      "You open and close it yourself: render it while it is open and unmount it in onClose.",
      "With reduced motion slides change with no entry animation. The timer still runs, and the pause button stops it.",
    ],
  },
};
