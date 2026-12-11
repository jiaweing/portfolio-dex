import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

export const READING_DOCS_2: Record<string, ComponentDocExtra> = {
  "code-block": {
    group: "Reading",
    usage: {
      imports: `import { codeToHtml } from "shiki";
import { CodeBlock } from "@/components/code-block";`,
      code: `const html = await codeToHtml(code, {
  lang: "tsx",
  themes: { light: "github-light", dark: "github-dark" },
  defaultColor: false,
});

<CodeBlock code={code} highlightedHtml={html} language="tsx" />`,
    },
    props: [
      {
        of: "CodeBlock",
        rows: [
          {
            name: "code",
            type: "string",
            description:
              "The code as plain text. It is what the copy button copies.",
          },
          {
            name: "language",
            type: "string",
            default: '"plain text"',
            description: "Shown above the code, such as tsx or a file name.",
          },
          {
            name: "highlightedHtml",
            type: "string",
            description:
              "The same code as highlighted HTML. Leave out to show plain text.",
          },
          {
            name: "onCopied",
            type: "(code: string) => void",
            description:
              "Called after the code reached the clipboard, for example to show a toast.",
          },
          {
            name: "copiedFor",
            type: "number",
            default: "1500",
            description:
              "How long the tick stays after a copy, in milliseconds.",
          },
          {
            name: "labels",
            type: "Partial<Record<...>>",
            description: "Text for the copy button: copy and copied.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "It does not highlight by itself. Make the HTML with Shiki on the server, with a light and a dark theme and defaultColor set to false.",
      "The dark colours show under a dark class on a parent, the way shadcn themes work.",
      "The HTML goes on the page as it is, so only pass HTML your own code made.",
      "Long lines scroll sideways inside the frame. Copying needs a page served over https.",
    ],
  },
  "link-favicon": {
    group: "Reading",
    usage: {
      imports: `import { LinkFavicon } from "@/components/link-favicon";`,
      code: `<a href="https://ui.shadcn.com/docs">
  <LinkFavicon href="https://ui.shadcn.com/docs" />
  shadcn/ui docs
</a>`,
    },
    props: [
      {
        of: "LinkFavicon",
        rows: [
          {
            name: "href",
            type: "string",
            description: "The link's address. The site is read from it.",
          },
          {
            name: "host",
            type: "string",
            description:
              "The site's host, such as github.com. It wins over href.",
          },
          {
            name: "ownHosts",
            type: "string[]",
            description: "Hosts of your own site. Links to them get no icon.",
          },
          {
            name: "resolution",
            type: "number",
            default: "32",
            description:
              "The icon size to ask the icon service for, in pixels.",
          },
          {
            name: "iconUrl",
            type: "(host: string, resolution: number) => string",
            description:
              "Builds the icon address. The default asks Google's favicon service.",
          },
          {
            name: "fallback",
            type: "string",
            description:
              "Shows a tile with this text's first letter when the icon fails to load.",
          },
          {
            name: "invert",
            type: 'boolean | "light" | "dark"',
            default: "false",
            description:
              "Flips the icon's colours: always, or only in the light or dark theme.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "The icon is as tall as the text around it, so it fits any font size.",
      "Relative links, mail links and links to your own hosts show nothing.",
      "By default each visitor's browser asks Google's favicon service for the icon. Pass iconUrl to use your own source.",
      "With no fallback, an icon that fails to load is removed. The file also exports externalLinkHost(href, ownHosts), which gives the host of an outside link or null.",
    ],
  },
  "post-calendar": {
    group: "Reading",
    usage: {
      imports: `import { PostCalendar } from "@/components/post-calendar";`,
      code: `<PostCalendar
  posts={[
    {
      id: "simple-is-a-feature",
      title: "Simple is a feature",
      date: "2026-05-15",
      href: "/blog/simple-is-a-feature",
      tags: ["Thoughts"],
    },
  ]}
  tagColors={{ Thoughts: "#6b7280" }}
/>`,
    },
    props: [
      {
        of: "PostCalendar",
        rows: [
          {
            name: "posts",
            type: "CalendarPost[]",
            description: "The posts to place on the calendar.",
          },
          {
            name: "defaultMonth",
            type: "Date",
            description:
              "The month shown first. Defaults to the month of the newest post.",
          },
          {
            name: "tagColors",
            type: "Record<string, string>",
            description:
              "A CSS colour for each tag's dot. Other tags get a colour from their name.",
          },
          {
            name: "renderPost",
            type: "(post: CalendarPost) => ReactNode",
            description:
              "Draws one post in the list under the calendar, in place of the plain row.",
          },
          {
            name: "locale",
            type: "string",
            default: '"en-US"',
            description: "Language for the month and weekday names.",
          },
          {
            name: "weekStartsOn",
            type: "0 | 1",
            default: "0",
            description:
              "The first day of the week: 0 for Sunday, 1 for Monday.",
          },
          {
            name: "labels",
            type: "Partial<Record<...>>",
            description:
              "Text for previousMonth, nextMonth, previousYear, nextYear, today, post and posts.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "CalendarPost",
        rows: [
          {
            name: "id",
            type: "string",
            description: "A stable key for the post.",
          },
          {
            name: "title",
            type: "string",
            description: "The title shown in the list.",
          },
          {
            name: "date",
            type: "string | Date",
            description:
              "The day it went out: a 2026-05-15 style string or a Date.",
          },
          {
            name: "href",
            type: "string",
            description: "Where the title links to. Leave out for plain text.",
          },
          {
            name: "tags",
            type: "string[]",
            description: "Each tag becomes a small dot on the post's day.",
          },
        ],
      },
    ],
    notes: [
      "Pick a marked day to list its posts underneath. Pick it again to close the list.",
      "The month title opens a month picker. The arrows then step a year at a time.",
      "You can go back to the month of the oldest post and forward to the current month.",
      "A day shows dots for its first three posts, two tags each, and a count for the rest.",
    ],
  },
};
