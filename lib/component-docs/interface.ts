import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

export const INTERFACE_DOCS: Record<string, ComponentDocExtra> = {
  "image-lightbox": {
    group: "Interface",
    usage: {
      imports: `import { ImageLightbox } from "@/components/image-lightbox";`,
      code: `<ImageLightbox alt="The launch poster" src="/poster.png" />`,
    },
    props: [
      {
        of: "ImageLightbox",
        rows: [
          { name: "src", type: "string", description: "The full image." },
          {
            name: "alt",
            type: "string",
            description: "Alt text, also the dialog title.",
          },
          {
            name: "thumbnailSrc",
            type: "string",
            description: "A smaller image for the thumbnail. Defaults to src.",
          },
          {
            name: "width / height",
            type: "number",
            description: "Intrinsic size, so the page does not shift.",
          },
          {
            name: "caption",
            type: "ReactNode",
            description: "Shown under the full image.",
          },
          {
            name: "maxZoom",
            type: "number",
            default: "4",
            description: "Largest zoom, where 1 is the fitted size.",
          },
          {
            name: "zoomStep",
            type: "number",
            default: "0.25",
            description: "Zoom per button press or wheel tick.",
          },
          {
            name: "labels",
            type: "{ zoomIn?, zoomOut?, reset?, close? }",
            description: "Control labels, for other languages.",
          },
          {
            name: "className",
            type: "string",
            description: "Classes for the thumbnail image.",
          },
          {
            name: "triggerClassName",
            type: "string",
            description: "Classes for the thumbnail button.",
          },
        ],
      },
    ],
  },
  "theme-toggle": {
    group: "Interface",
    usage: {
      imports: `import { ThemeToggle } from "@/components/theme-toggle";`,
      code: "<ThemeToggle />",
    },
    props: [
      {
        of: "ThemeToggle",
        rows: [
          {
            name: "labels",
            type: "{ system?, light?, dark? }",
            description: "Theme names for screen readers.",
          },
          {
            name: "viewTransition",
            type: "boolean",
            default: "true",
            description: "Fade between themes where the browser supports it.",
          },
          {
            name: "onThemeChange",
            type: '(theme: "system" | "light" | "dark") => void',
            description: "Called after the theme changes.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      'Needs next-themes. Wrap your app in <ThemeProvider attribute="class" defaultTheme="system" enableSystem>.',
    ],
  },
  "achievement-tracker": {
    group: "Interface",
    usage: {
      imports: `import {
  AchievementTracker,
  useAchievements,
} from "@/components/achievement-tracker";`,
      code: `const { found, unlock } = useAchievements("my-site-eggs");

<AchievementTracker
  achievements={[
    { id: "konami", name: "Old school", hint: "Up, up, down, down..." },
    { id: "night", name: "Night owl", hint: "Visit after midnight" },
  ]}
  found={found}
  note="Find them all for a surprise."
/>`,
    },
    props: [
      {
        of: "AchievementTracker",
        rows: [
          {
            name: "achievements",
            type: "Achievement[]",
            description:
              "{ id, name, hint, description?, group? }. Rows with a group sit under one heading.",
          },
          {
            name: "found",
            type: "string[]",
            description: "Ids found so far.",
          },
          {
            name: "title",
            type: "string",
            default: '"Achievements"',
            description: "Heading in the panel.",
          },
          {
            name: "note",
            type: "ReactNode",
            description: "Under the progress bar until all are found.",
          },
          {
            name: "reward",
            type: "ReactNode",
            description: "Replaces the note once all are found.",
          },
          {
            name: "icon",
            type: "ReactNode",
            description: "Trigger icon. A trophy replaces it at the end.",
          },
          {
            name: "lockedLabel",
            type: "string",
            default: '"Hidden"',
            description: "Name shown on locked rows.",
          },
          {
            name: "align",
            type: '"start" | "center" | "end"',
            default: '"end"',
            description: "Panel alignment to the trigger.",
          },
        ],
      },
      {
        of: "useAchievements(storageKey)",
        rows: [
          {
            name: "found",
            type: "string[]",
            description: "Ids in localStorage, kept in step across tabs.",
          },
          {
            name: "unlock(id)",
            type: "(id: string) => boolean",
            description: "Marks one found. True the first time only.",
          },
          {
            name: "reset()",
            type: "() => void",
            description: "Clears them all.",
          },
        ],
      },
    ],
  },
};
