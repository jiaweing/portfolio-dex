import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

export const INTERFACE_DOCS: Record<string, ComponentDocExtra> = {
  "image-lightbox": {
    group: "Interface",
    usage: {
      imports: `import {
  ImageLightbox,
  ImageLightboxGroup,
  ImageLightboxTrigger,
  triggerImageClass,
} from "@/components/image-lightbox";`,
      code: `<ImageLightbox alt="The launch poster" src="/poster.png" />

<ImageLightboxGroup items={shots}>
  {shots.map((shot) => (
    <ImageLightboxTrigger itemId={shot.id} key={shot.id}>
      {({ imageRef }) => (
        <img alt={shot.alt} className={triggerImageClass} ref={imageRef} src={shot.src} />
      )}
    </ImageLightboxTrigger>
  ))}
</ImageLightboxGroup>`,
    },
    props: [
      {
        of: "ImageLightbox",
        rows: [
          { name: "src", type: "string", description: "The full image." },
          {
            name: "alt",
            type: "string",
            description: "Real alt text, or an empty string.",
          },
          {
            name: "thumbnailSrc",
            type: "string",
            description: "A smaller image for the thumbnail. Defaults to src.",
          },
          {
            name: "width / height",
            type: "number",
            description:
              "Intrinsic size, so the page does not shift. Read from the file when missing.",
          },
          {
            name: "caption",
            type: "string",
            description: "Real caption text, shown under the full image.",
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
      {
        of: "ImageLightboxGroup",
        rows: [
          {
            name: "items",
            type: "LightboxItem[]",
            description:
              "Every image or video in the viewer: id, src, alt, and optional caption, thumbnailSrc, width, height, kind and poster.",
          },
          {
            name: "children",
            type: "ReactNode",
            description: "The gallery, with an ImageLightboxTrigger per item.",
          },
          {
            name: "onIndexChange",
            type: "(index: number) => void",
            description:
              "Called as the viewer moves, so a carousel behind it can follow.",
          },
        ],
      },
      {
        of: "ImageLightboxTrigger",
        rows: [
          {
            name: "itemId",
            type: "string",
            description: "The id of the item it opens.",
          },
          {
            name: "children",
            type: "({ imageRef }) => ReactNode",
            description:
              "The thumbnail. Put imageRef on its img so the viewer grows out of it.",
          },
          {
            name: "className",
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
  "setup-table": {
    group: "Interface",
    usage: {
      imports: `import { SetupTable } from "@/components/setup-table";`,
      code: `<SetupTable
  items={[
    {
      name: "Shure SM7B",
      description: "The most well known mic out there",
      url: "https://www.shure.com/en-US/products/microphones/sm7b",
      category: { name: "Audio", color: "pink" },
    },
    {
      name: "Bitwarden",
      description: "Open source password manager",
      url: "https://bitwarden.com",
      category: { name: "Security", color: "pink" },
      platforms: [
        { name: "macOS", color: "gray" },
        { name: "Windows", color: "blue" },
      ],
    },
  ]}
/>`,
    },
    props: [
      {
        of: "SetupTable",
        rows: [
          {
            name: "items",
            type: "SetupTableItem[]",
            description:
              "{ name, description?, url?, category?, platforms?, hideFavicon? }. Tags are { name, color? }.",
          },
          {
            name: "searchable",
            type: "boolean",
            default: "true",
            description: "Shows a search field that matches every column.",
          },
          {
            name: "searchPlaceholder",
            type: "string",
            default: '"Search"',
            description: "Placeholder and label of the search field.",
          },
          {
            name: "emptyText",
            type: "ReactNode",
            default: '"No items found."',
            description: "Shown when there are no items.",
          },
          {
            name: "noMatchText",
            type: "ReactNode",
            default: '"No items match your filters."',
            description: "Shown when filters hide every row.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "Tag colours: default, gray, brown, orange, yellow, green, blue, purple, pink and red, the same names as Notion's, so an exported database maps straight over.",
      "Favicons come from Google's favicon service. Set hideFavicon on a row to leave one out.",
    ],
  },
  guestbook: {
    group: "Interface",
    usage: {
      imports: `import { Guestbook, type GuestbookEntry } from "@/components/guestbook";`,
      code: `const [entries, setEntries] = useState<GuestbookEntry[]>([]);

<Guestbook
  entries={entries}
  onSign={async (draft) => {
    const res = await fetch("/api/guestbook", {
      method: "POST",
      body: JSON.stringify(draft),
    });
    if (!res.ok) throw new Error("Could not save your signature");
    const { entry } = await res.json();
    setEntries((list) => [...list, entry]);
  }}
/>`,
    },
    props: [
      {
        of: "Guestbook",
        rows: [
          {
            name: "entries",
            type: "GuestbookEntry[]",
            description:
              "{ id, name?, paths, viewBox, x, y, rotation }. x and y are the centre as a fraction of the wall.",
          },
          {
            name: "onSign",
            type: "(draft: GuestbookDraft) => Promise<void> | void",
            description:
              "Saves a new signature. Throw to show the message. Leave out for a read only wall.",
          },
          {
            name: "onMove",
            type: "(id, x, y) => void",
            description: "A signature you can edit was dropped somewhere new.",
          },
          {
            name: "onRemove",
            type: "(id: string) => void",
            description: "A signature you can edit was removed.",
          },
          {
            name: "canEdit",
            type: "(entry) => boolean",
            default: "() => false",
            description: "Which signatures this visitor may drag and remove.",
          },
          {
            name: "canSign",
            type: "boolean",
            default: "true",
            description: "Hides the sign button, for example once signed.",
          },
          {
            name: "height",
            type: "number",
            default: "640",
            description: "Wall height in pixels.",
          },
          {
            name: "signatureWidth",
            type: "number",
            default: "180",
            description: "Width of each signature in pixels.",
          },
          {
            name: "inks",
            type: "{ black?, blue?, violet? }",
            description: "Fill per ink. Black follows the text colour.",
          },
          {
            name: "emptyText",
            type: "ReactNode",
            default: '"No signatures yet. Be the first."',
            description: "Shown on an empty wall.",
          },
          {
            name: "labels",
            type: "{ sign?, title?, description?, name?, submit?, saving?, remove? }",
            description: "Button and dialog text, for other languages.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "Built on the uiarc signature pad, which the install adds for you.",
      "The wall only draws what you pass in. Keep the entries wherever you like and check edits on your server, for example with an edit token per signature.",
    ],
  },
};
