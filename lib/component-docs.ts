import registry from "@/registry.json";

// Docs for the shadcn registry at /components. Files, dependencies and
// descriptions come from registry.json, so the docs and the published JSON
// cannot drift apart; usage and props are written here.

export const REGISTRY_URL = "https://jiaweing.com/r";
export const REGISTRY_NAMESPACE = "@jiaweing";

export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface PropTable {
  /** The component or function the rows belong to */
  of: string;
  rows: PropRow[];
}

interface ComponentDocExtra {
  /** Sidebar group */
  group: "Print" | "Motion" | "Interface";
  usage: { imports: string; code: string };
  props: PropTable[];
  /** Setup the component needs beyond installing it */
  notes?: string[];
}

interface RegistryItem {
  name: string;
  type: string;
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: { path: string; type: string }[];
}

export interface ComponentDoc extends ComponentDocExtra {
  name: string;
  title: string;
  description: string;
  type: string;
  dependencies: string[];
  registryDependencies: string[];
  files: { path: string; type: string }[];
}

const CLASS_NAME: PropRow = {
  name: "className",
  type: "string",
  description: "Extra classes, merged with cn.",
};

const EXTRA: Record<string, ComponentDocExtra> = {
  "print-button": {
    group: "Print",
    usage: {
      imports: `import { PrintButton } from "@/components/ui/print-button";`,
      code: `<PrintButton tone="lime">Start</PrintButton>`,
    },
    props: [
      {
        of: "PrintButton",
        rows: [
          {
            name: "tone",
            type: '"paper" | "pink" | "lime" | "cyan" | "amber" | "foil"',
            default: '"paper"',
            description: "The spot ink it is printed in.",
          },
          {
            name: "size",
            type: '"sm" | "md" | "lg" | "icon"',
            default: '"md"',
            description: "Height, padding and type size.",
          },
          CLASS_NAME,
          {
            name: "...props",
            type: 'ComponentProps<"button">',
            description: "Every native button prop. type defaults to button.",
          },
        ],
      },
      {
        of: "printButtonVariants",
        rows: [
          {
            name: "{ tone, size }",
            type: "VariantProps",
            description:
              "The same classes as a function, for links and other elements that should look like the button.",
          },
        ],
      },
    ],
  },
  "print-card": {
    group: "Print",
    usage: {
      imports: `import {
  PrintCard,
  PrintCardContent,
  PrintCardHeader,
  PrintCardTitle,
  PrintTag,
} from "@/components/ui/print-card";`,
      code: `<PrintCard>
  <PrintTag tone="lime">New</PrintTag>
  <PrintCardHeader>
    <PrintCardTitle>Patch notes</PrintCardTitle>
  </PrintCardHeader>
  <PrintCardContent>Everything that changed this week.</PrintCardContent>
</PrintCard>`,
    },
    props: [
      {
        of: "PrintCard",
        rows: [
          {
            name: "shadow",
            type: '"none" | "sm" | "md" | "lg"',
            default: '"md"',
            description: "How far the hard offset shadow falls.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "PrintTag",
        rows: [
          {
            name: "tone",
            type: '"paper" | "pink" | "lime" | "cyan" | "amber" | "foil"',
            default: '"pink"',
            description: "The spot ink of the sticker.",
          },
          {
            name: "tilt",
            type: "number",
            default: "-2",
            description: "Rotation in degrees.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "PrintCardHeader, PrintCardTitle, PrintCardDescription, PrintCardContent and PrintCardFooter take the props of their HTML element.",
    ],
  },
  "print-toast": {
    group: "Print",
    usage: {
      imports: `import { PrintToaster, printToast } from "@/components/ui/print-toast";`,
      code: `// Once, in your root layout
<PrintToaster />

// Anywhere
printToast({
  title: "Saved",
  description: "Your changes are live.",
  tone: "lime",
  badge: "OK",
});`,
    },
    props: [
      {
        of: "printToast(options)",
        rows: [
          {
            name: "title",
            type: "ReactNode",
            description: "The bold first line.",
          },
          {
            name: "description",
            type: "ReactNode",
            description: "A smaller second line.",
          },
          {
            name: "tone",
            type: '"paper" | "pink" | "lime" | "cyan" | "amber" | "foil"',
            default: '"lime"',
            description: "The spot ink of the badge.",
          },
          {
            name: "badge",
            type: "ReactNode",
            default: '"!"',
            description: "A short word, icon or emoji on the badge.",
          },
          {
            name: "action",
            type: "{ label: string; onClick: () => void }",
            description: "A button on the right. The toast closes after it.",
          },
          {
            name: "duration",
            type: "number",
            default: "4000",
            description: "How long it stays, in milliseconds.",
          },
          {
            name: "id",
            type: "string | number",
            description: "Pass the same id to replace a toast in place.",
          },
        ],
      },
      {
        of: "PrintToaster",
        rows: [
          {
            name: "...props",
            type: "ToasterProps",
            description:
              "Every sonner Toaster prop. position defaults to bottom-right.",
          },
        ],
      },
    ],
    notes: [
      "printToast works with any sonner Toaster on the page, so keep yours if you already have one.",
    ],
  },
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

export const COMPONENT_DOCS: ComponentDoc[] = (
  registry.items as unknown as RegistryItem[]
).map((item) => {
  const extra = EXTRA[item.name];
  if (!extra) {
    throw new Error(`No docs for registry item ${item.name}`);
  }
  return {
    ...extra,
    name: item.name,
    title: item.title,
    description: item.description,
    type: item.type,
    dependencies: item.dependencies ?? [],
    registryDependencies: item.registryDependencies ?? [],
    files: item.files,
  };
});

export const GROUPS = ["Print", "Motion", "Interface"] as const;

export function getComponentDoc(name: string) {
  return COMPONENT_DOCS.find((doc) => doc.name === name);
}

/** Where shadcn puts a registry file in the user's project, by default */
export function installedPath(file: { path: string; type: string }) {
  const base = file.path.split("/").pop() ?? file.path;
  if (file.type === "registry:ui") {
    return `components/ui/${base}`;
  }
  if (file.type === "registry:lib") {
    return `lib/${base}`;
  }
  if (file.type === "registry:hook") {
    return `hooks/${base}`;
  }
  return `components/${base}`;
}

const LIB_IMPORT = /@\/registry\/jiaweing\/lib\/([\w-]+)/g;
const TS_EXTENSION = /\.tsx?$/;

/** Rewrites registry imports to the paths they get after install */
export function toInstalledSource(source: string) {
  let out = source.replace(LIB_IMPORT, "@/lib/$1");
  for (const doc of COMPONENT_DOCS) {
    const main = doc.files[0];
    if (!main) {
      continue;
    }
    const target = installedPath(main).replace(TS_EXTENSION, "");
    out = out.replaceAll(
      `@/registry/jiaweing/${doc.name}/${doc.name}`,
      `@/${target}`
    );
  }
  return out;
}

export function addCommand(pm: PackageManager, target: string) {
  return `${PM_RUNNERS[pm]} shadcn@latest add ${target}`;
}

export const PACKAGE_MANAGERS = ["npx", "pnpm", "bun", "yarn"] as const;
export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

const PM_RUNNERS: Record<PackageManager, string> = {
  npx: "npx",
  pnpm: "pnpm dlx",
  bun: "bunx --bun",
  yarn: "yarn dlx",
};

const PM_INSTALL: Record<PackageManager, string> = {
  npx: "npm install",
  pnpm: "pnpm add",
  bun: "bun add",
  yarn: "yarn add",
};

export function installDepsCommand(pm: PackageManager, deps: string[]) {
  return `${PM_INSTALL[pm]} ${deps.join(" ")}`;
}
