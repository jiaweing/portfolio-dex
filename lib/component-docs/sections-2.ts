import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

// The overflow of sections.ts
export const SECTIONS_DOCS_2: Record<string, ComponentDocExtra> = {
  "command-palette": {
    group: "Interface",
    usage: {
      imports: `import {
  CommandPaletteDialog,
  useCommandPaletteHotkey,
} from "@/components/command-palette";`,
      code: `const router = useRouter();
const { setTheme } = useTheme();
const [open, setOpen] = useState(false);
const toggle = useCallback(() => setOpen((current) => !current), []);
useCommandPaletteHotkey(toggle);

<CommandPaletteDialog
  groups={[
    {
      heading: "Pages",
      items: [
        {
          id: "blog",
          label: "Writing",
          description: "Blog posts",
          href: "/blog",
          icon: <BookOpen />,
        },
        {
          id: "projects",
          label: "Projects",
          description: "Things I've built",
          href: "/projects",
          icon: <LayoutGrid />,
        },
      ],
    },
    {
      heading: "Preferences",
      items: [
        {
          id: "dark",
          label: "Dark Mode",
          icon: <Moon />,
          keepOpen: true,
          keywords: ["theme", "appearance"],
          onSelect: () => setTheme("dark"),
        },
      ],
    },
  ]}
  onNavigate={(href) => router.push(href)}
  onOpenChange={setOpen}
  open={open}
  placeholder="Search pages..."
/>`,
    },
    props: [
      {
        of: "CommandPalette",
        rows: [
          {
            name: "groups",
            type: "CommandPaletteGroup[]",
            description: "The rows, group by group.",
          },
          {
            name: "placeholder",
            type: "string",
            default: '"Search..."',
            description: "The hint in the empty search field.",
          },
          {
            name: "emptyText",
            type: "ReactNode",
            default: '"No results found."',
            description: "Shown when the search matches nothing.",
          },
          {
            name: "onSelect",
            type: "(item: CommandPaletteItem) => void",
            description: "Called after any row is picked.",
          },
          {
            name: "onNavigate",
            type: "(href: string, item: CommandPaletteItem) => void",
            description:
              "Follows a row's href your way, for example with your router.",
          },
          {
            name: "footer",
            type: "ReactNode",
            description:
              "A quiet row under the list, such as a shortcut hint. Hidden on phones.",
          },
          {
            name: "label",
            type: "string",
            default: '"Command palette"',
            description: "Names the palette for screen readers.",
          },
          {
            name: "autoFocus",
            type: "boolean",
            default: "false",
            description: "Puts the cursor in the search field when it mounts.",
          },
          CLASS_NAME,
          {
            name: "listClassName",
            type: "string",
            description:
              "Classes for the scrolling list, such as a max height.",
          },
        ],
      },
      {
        of: "CommandPaletteDialog",
        rows: [
          {
            name: "open",
            type: "boolean",
            description: "Whether the dialog shows.",
          },
          {
            name: "onOpenChange",
            type: "(open: boolean) => void",
            description: "Called when the dialog wants to open or close.",
          },
          {
            name: "title",
            type: "string",
            default: '"Search"',
            description: "Dialog title, for screen readers only.",
          },
          {
            name: "description",
            type: "string",
            default: '"Type to filter, then press Enter to pick."',
            description: "Dialog description, for screen readers only.",
          },
          {
            name: "className",
            type: "string",
            description: "Classes for the dialog window, merged with cn.",
          },
          {
            name: "...props",
            type: "CommandPaletteProps",
            description:
              "Everything CommandPalette takes, but for className. The label defaults to the title.",
          },
        ],
      },
      {
        of: "CommandPaletteGroup",
        rows: [
          {
            name: "heading",
            type: "string",
            description:
              "Shown over the group and searched too. Keep each one different.",
          },
          {
            name: "items",
            type: "CommandPaletteItem[]",
            description: "The rows of the group.",
          },
        ],
      },
      {
        of: "CommandPaletteItem",
        rows: [
          {
            name: "id",
            type: "string",
            description: "Unique across every group.",
          },
          {
            name: "label",
            type: "string",
            description: "The name of the row.",
          },
          {
            name: "description",
            type: "string",
            description: "A muted line under the label. It is searched too.",
          },
          {
            name: "icon",
            type: "ReactNode",
            description: "Any icon, such as one from lucide-react.",
          },
          {
            name: "shortcut",
            type: "string",
            description: "A hint at the far end of the row. It is only shown.",
          },
          {
            name: "keywords",
            type: "string[]",
            description: "Extra words the search should match.",
          },
          {
            name: "href",
            type: "string",
            description: "Where the row goes. http links open in a new tab.",
          },
          {
            name: "onSelect",
            type: "() => void",
            description: "Runs when the row is picked.",
          },
          {
            name: "keepOpen",
            type: "boolean",
            description:
              "Leaves a dialog open after the pick, for a row such as a theme switch.",
          },
          {
            name: "disabled",
            type: "boolean",
            description: "Greys the row out and skips it.",
          },
        ],
      },
      {
        of: "useCommandPaletteHotkey",
        rows: [
          {
            name: "onToggle",
            type: "() => void",
            description:
              "Called on the shortcut. Pass a stable function, such as one from useCallback.",
          },
          {
            name: "key",
            type: "string",
            default: '"k"',
            description: "The key to hold Cmd or Ctrl with.",
          },
        ],
      },
    ],
    notes: [
      "CommandPalette is the panel on its own, so it can sit in a page. CommandPaletteDialog puts it in a dialog, or a bottom drawer on phones, and closes on a pick, unless the row says keepOpen.",
      "The search reads the label, description, group heading and keywords. A straight match ranks first, then every word in any order, then the letters in order with gaps, so a skipped letter still finds the row.",
      "Arrow keys move through the rows and wrap round at the ends. Enter picks.",
      "A row with an href opens http links in a new tab and loads any other link as a new page. Pass onNavigate to hand it to your router. A row can have an onSelect too, which runs first.",
      "A shortcut is only shown, not listened for. Wire the keys yourself. useCommandPaletteHotkey does it for the palette itself, on Cmd or Ctrl plus K.",
      "It installs the shadcn command part and Credenza, so the dialog becomes a bottom drawer on phones. It takes its look and its open and close motion from them.",
    ],
  },
};
