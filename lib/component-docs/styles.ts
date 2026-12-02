import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

export const STYLE_DOCS: Record<string, ComponentDocExtra> = {
  "wrapped-theme": {
    group: "Styles",
    usage: {
      imports: `// app/layout.tsx: turn it on for the whole page
<html data-style="wrapped" lang="en">`,
      code: `<div className="rounded-xl bg-card p-5 in-data-[style=wrapped]:shadow-[5px_5px_0_var(--shade)]">
  <h3 className="font-semibold in-data-[style=wrapped]:font-[family-name:var(--font-wrapped-display)]">
    Printed
  </h3>
</div>`,
    },
    props: [
      {
        of: "Tokens",
        rows: [
          {
            name: "--background … --sidebar-ring",
            type: "color",
            description:
              "Every shadcn token, as cream paper and warm ink by day and ink paper by night.",
          },
          {
            name: "--spot-amber, --spot-pink, --spot-magenta, --spot-indigo, --spot-cyan, --spot-green, --spot-lime",
            type: "color",
            description: "The seven spot inks, the stops of the 2026 gradient.",
          },
          {
            name: "--foil",
            type: "background",
            description:
              "All seven inks with a soft highlight. Give it a large background-size so only a couple of inks show at once.",
          },
          {
            name: "--shade",
            type: "color",
            description:
              "The colour of a hard offset shadow: ink by day, pink by night.",
          },
          {
            name: "--font-wrapped-body / --font-wrapped-display",
            type: "font-family",
            description:
              "Bricolage Grotesque to read and Dela Gothic One for titles. The body and every h1 use them.",
          },
        ],
      },
    ],
    notes: [
      'The tokens only apply under data-style="wrapped", so your own theme stays the default everywhere else. Light and dark still come from the .dark class.',
      "Load the two fonts yourself, for example with next/font as --font-bricolage and --font-dela-gothic. Without them it falls back to your sans.",
      "Install @jiaweing/style-toggle to let visitors switch between Wrapped and your own theme.",
    ],
  },
  "style-toggle": {
    group: "Styles",
    usage: {
      imports: `import { StyleScript, StyleToggle } from "@/components/style-toggle";`,
      code: `// app/layout.tsx
<html lang="en" suppressHydrationWarning>
  <head>
    <StyleScript defaultStyle="wrapped" />
  </head>
  <body>
    <StyleToggle />
    {children}
  </body>
</html>`,
    },
    props: [
      {
        of: "StyleToggle",
        rows: [
          {
            name: "styles",
            type: "{ value, label, swatch }[]",
            default: "Wrapped, Classic",
            description:
              "The styles to cycle through, in order. value is what data-style is set to.",
          },
          {
            name: "viewTransition",
            type: "boolean",
            default: "true",
            description:
              "Fade the page between styles where the browser has view transitions.",
          },
          {
            name: "onStyleChange",
            type: "(style: string) => void",
            description: "Called after the style changes.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "StyleScript",
        rows: [
          {
            name: "defaultStyle",
            type: "string",
            default: '"wrapped"',
            description: "The style for a first visit.",
          },
          {
            name: "styles",
            type: "string[]",
            default: '["wrapped", "classic"]',
            description: "The values a saved choice may take.",
          },
        ],
      },
      {
        of: "useSiteStyle",
        rows: [
          {
            name: "returns",
            type: "[style, setStyle]",
            description:
              "The current style and a setter, for your own menus and switches.",
          },
        ],
      },
    ],
    notes: [
      "StyleScript sets the saved style before the first paint, so a page never flashes the other style. Keep suppressHydrationWarning on <html>, as next-themes asks too.",
      "Style your components for one style with Tailwind's in-data-[style=wrapped]: and in-data-[style=classic]: variants.",
    ],
  },
};
