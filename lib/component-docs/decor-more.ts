import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra, PropRow } from "./types";

const METAL_ROW: PropRow = {
  name: "metal",
  type: '"platinum" | "gold" | "silver" | "bronze"',
  default: '"gold"',
  description: "Which metal it is made of.",
};

// The four props AppIconTile and AppIcon share
const APP_ICON_ROWS: PropRow[] = [
  {
    name: "name",
    type: "string",
    description:
      "The app's name. It labels the icon, is printed under it in a tile, and seeds the drawn fallback.",
  },
  {
    name: "src",
    type: "string",
    description: "Address of the icon image.",
  },
  {
    name: "srcDark",
    type: "string",
    description:
      "A second image shown in the dark theme, for marks that vanish on dark.",
  },
  {
    name: "url",
    type: "string",
    description:
      "The app's website. With no image, its favicon is shown on a plain tile.",
  },
];

export const DECOR_MORE_DOCS: Record<string, ComponentDocExtra> = {
  "metal-plate": {
    group: "Decor",
    usage: {
      imports: `import { MetalChip, MetalPlate } from "@/components/metal-plate";`,
      code: `<MetalPlate className="p-5" metal="gold">
  <p className="font-semibold text-xl">Gold</p>
  <p className="text-[var(--metal-ink-soft)] text-sm">
    A large card on the home page.
  </p>
</MetalPlate>

<MetalChip metal="silver" />`,
    },
    props: [
      {
        of: "MetalPlate",
        rows: [
          METAL_ROW,
          {
            name: "tilt",
            type: "number",
            default: "7",
            description:
              "The furthest it leans toward a mouse, in degrees. 0 keeps it flat.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "MetalChip",
        rows: [METAL_ROW, CLASS_NAME],
      },
    ],
    notes: [
      "Metal is bright in both themes, so words on a plate keep their own dark ink. Use var(--metal-ink) and var(--metal-ink-soft) for text inside it.",
      "The plate leans and its shine follows a mouse only. Touch and visitors who ask for reduced motion see it at rest.",
      "MetalPlate takes every other div prop, and MetalChip every other span prop.",
    ],
  },
  "stacked-favicons": {
    group: "Decor",
    usage: {
      imports: `import { StackedFavicons } from "@/components/stacked-favicons";`,
      code: `<p>
  Building{" "}
  <StackedFavicons
    items={[
      { name: "Update Night", src: "/logos/updatenight.png", href: "https://app.updatenight.com" },
      { name: "titan.tf", src: "/logos/titan.png", href: "https://titan.tf", invertLight: true },
      { name: "supply.tf", href: "https://supply.tf" },
    ]}
  />{" "}
  and a few more.
</p>`,
    },
    props: [
      {
        of: "StackedFavicons",
        rows: [
          {
            name: "items",
            type: "StackedFaviconItem[]",
            description: "The icons, first at the back of the stack.",
          },
          {
            name: "size",
            type: "number",
            default: "20",
            description: "Icon size in pixels.",
          },
          {
            name: "overlap",
            type: "number",
            default: "8",
            description:
              "How far each icon sits over the one before, in pixels. Negative leaves a gap.",
          },
          {
            name: "spread",
            type: "number",
            default: "8",
            description: "Gap between the icons once spread out, in pixels.",
          },
          {
            name: "fan",
            type: "number",
            default: "15",
            description: "Degrees each icon leans away from the middle.",
          },
          {
            name: "iconClassName",
            type: "string",
            description:
              "Classes for each icon image, such as a corner radius.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "StackedFaviconItem",
        rows: [
          {
            name: "name",
            type: "string",
            description:
              "Shown in the tooltip and read out as the icon's name.",
          },
          {
            name: "src",
            type: "string",
            description:
              "The icon image. Left out, the favicon of href is used instead.",
          },
          {
            name: "href",
            type: "string",
            description:
              "Where the icon links to. It opens in a new tab unless external is false.",
          },
          {
            name: "external",
            type: "boolean",
            default: "true",
            description:
              "Set to false for a link to one of your own sites, so it opens in the same tab.",
          },
          {
            name: "invertDark",
            type: "boolean",
            description: "Turns a dark mark white in the dark theme.",
          },
          {
            name: "invertLight",
            type: "boolean",
            description: "Turns a light mark dark in the light theme.",
          },
          {
            name: "badge",
            type: "string",
            description:
              "A letter in a small corner badge, to tell two of the same icon apart.",
          },
        ],
      },
    ],
    notes: [
      "It is inline, so it can sit in the middle of a sentence.",
      "An item with no src asks Google's favicon service for the icon of its href. If that fails too, the first letter of the name stands in.",
      "Hover or keyboard focus straightens and spreads the row. With reduced motion it changes at once, with no spring.",
    ],
  },
  "photo-print": {
    group: "Decor",
    usage: {
      imports: `import { PhotoPrint } from "@/components/photo-print";`,
      code: `<div className="grid grid-cols-2 gap-4">
  {projects.map((project, index) => (
    <PhotoPrint
      caption={project.year}
      href={project.href}
      icon={project.logo}
      image={project.screenshot}
      index={index}
      key={project.href}
      title={project.title}
    />
  ))}
</div>`,
    },
    props: [
      {
        of: "PhotoPrint",
        rows: [
          {
            name: "image",
            type: "string",
            description: "Address of the photo. It is cropped to 8 by 5.",
          },
          {
            name: "title",
            type: "string",
            description: "Name printed on the strip under the photo.",
          },
          {
            name: "caption",
            type: "ReactNode",
            description: "Short note at the end of the strip, such as a year.",
          },
          {
            name: "icon",
            type: "ReactNode",
            description:
              "Small mark before the name. A string is read as an image address.",
          },
          {
            name: "index",
            type: "number",
            default: "0",
            description:
              "Place in the pile. It seeds the lean and the shift, so each print sits its own way.",
          },
          {
            name: "href",
            type: "string",
            description: "Makes the print a link to this address.",
          },
          {
            name: "alt",
            type: "string",
            default: '""',
            description:
              "Alt text for the photo. Empty by default, as the name is printed below it.",
          },
          {
            name: "eager",
            type: "boolean",
            default: "false",
            description:
              "Loads the photo straight away, for prints at the top of the page.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "A print fills the width of its parent, so a grid or a fixed width decides its size.",
      "It leans up to 4 degrees and sits up to 10px off its place. Leave that much room round a pile so no shadow is cut off.",
      "The lean comes from index alone, so the server and the browser draw the same pile.",
      "It uses a plain img and a plain link, so it works outside Next.js too.",
    ],
  },
  "app-icon-tile": {
    group: "Decor",
    usage: {
      imports: `import { AppIcon, AppIconTile } from "@/components/app-icon-tile";`,
      code: `<div className="grid grid-cols-4 gap-4">
  <AppIconTile href="/projects/orchard" name="Orchard" src="/orchard.webp" />
  <AppIconTile badge="Beta" name="Alchemy" src="/alchemy.webp" />
  <AppIconTile name="DropDrawer" url="https://dropdrawer.jiaweing.com" />
  <AppIconTile name="Color by Number" />
</div>

<AppIcon className="w-12" name="Orchard" src="/orchard.webp" />`,
    },
    props: [
      {
        of: "AppIconTile",
        rows: [
          ...APP_ICON_ROWS,
          {
            name: "href",
            type: "string",
            description:
              "Makes the tile a link to this address, and turns on the hover and press scale.",
          },
          {
            name: "badge",
            type: "ReactNode",
            description:
              "A short word pinned to the corner of the icon, such as Beta.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "AppIcon",
        rows: [...APP_ICON_ROWS, CLASS_NAME],
      },
    ],
    notes: [
      "The icon is never blank. It tries the image, then the favicon of url, then a cover drawn from the name by Generative Cover, which installs with it.",
      "The favicon comes from unavatar.io, so passing url sends the site's host name there. Leave url out to skip that step.",
      "A tile fills the width of its parent, so the grid decides how big the icons are. Long names are cut with an ellipsis.",
    ],
  },
  "page-frame": {
    group: "Decor",
    preview: "bleed",
    usage: {
      imports: `import { PageFrame } from "@/components/page-frame";`,
      code: `// Round the whole screen
<PageFrame show={playing} />

// Round one box
<div className="relative overflow-hidden rounded-2xl">
  ...
  <PageFrame contained radius={16} />
</div>`,
    },
    props: [
      {
        of: "PageFrame",
        rows: [
          {
            name: "show",
            type: "boolean",
            default: "true",
            description: "Fades the frame in when true and out when false.",
          },
          {
            name: "colors",
            type: "string[]",
            default: "blue, purple, red, orange",
            description: "Colours of the turning gradient, in order.",
          },
          {
            name: "contained",
            type: "boolean",
            default: "false",
            description:
              "Frames the nearest positioned parent, where it would otherwise frame the whole screen.",
          },
          {
            name: "glow",
            type: "number",
            default: "25",
            description:
              "Width of the soft glow, in pixels. Half of it falls outside the edge and is not seen.",
          },
          {
            name: "blur",
            type: "number",
            default: "15",
            description: "How far the glow is feathered, in pixels.",
          },
          {
            name: "edge",
            type: "number",
            default: "5",
            description:
              "Width of the crisp line on the very edge, in pixels. Half of it is seen.",
          },
          {
            name: "radius",
            type: "number",
            default: "0",
            description: "Corner radius in pixels, to match a rounded box.",
          },
          {
            name: "duration",
            type: "number",
            default: "5",
            description: "Seconds for one full turn of the colours.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "It never takes a click, and it is hidden from screen readers. It sits at z-50 unless className says otherwise.",
      "With contained, the parent needs relative positioning. Give radius the parent's corner radius so the line follows the corners.",
      "In a frame under 768px wide the glow is drawn at a fifth of its width, so it does not eat a phone screen.",
      "With reduced motion the colours stop turning. The frame still fades in and out.",
    ],
  },
  "hero-scene": {
    group: "Decor",
    preview: "bleed",
    usage: {
      imports: `import { HeroScene } from "@/components/hero-scene";
import { PointerParallax } from "@/components/pointer-parallax";`,
      code: `<PointerParallax>
  <HeroScene
    className="min-h-[640px]"
    flagImage="/logo.svg"
    sign={<><b>0</b> interviews</>}
  >
    <h1 className="p-10 font-bold text-5xl">2026 Wrapped</h1>
  </HeroScene>
</PointerParallax>`,
    },
    props: [
      {
        of: "HeroScene",
        rows: [
          {
            name: "children",
            type: "ReactNode",
            description: "What sits in front of the picture, such as a title.",
          },
          {
            name: "sign",
            type: "ReactNode",
            description:
              "A short note on a signpost at the foot of the mountain. A b tag inside it is set large on a line of its own.",
          },
          {
            name: "flagImage",
            type: "string",
            description: "Address of a small picture printed on the flag.",
          },
          {
            name: "planes",
            type: "number",
            default: "3",
            description: "How many paper planes glide across, from 0 to 3.",
          },
          {
            name: "mountainAt",
            type: "number",
            default: "72",
            description:
              "Where the summit sits across a wide scene, in percent from the left. A narrow scene always centres it.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "Give the scene a height through className. It is at least 20rem tall.",
      "The scene keeps still on its own. Wrap it in Pointer Parallax, another item of this registry, and each layer moves by its own depth. Anything else that sets --px and --py from -1 to 1 on a parent works too.",
      "Sizes follow the width of the scene, not of the screen. Under 900px wide the mountain moves to the middle.",
      "The picture is decoration and is hidden from screen readers, the sign included. Say anything that matters in the children as well.",
      "The ground takes var(--background), so the scene runs into the page below it. Set --hs-ground on the scene to change it.",
      "All the movement stops for visitors who ask for reduced motion, and the paper planes are not shown.",
      "It has no hooks that need the browser, so it can render on the server.",
    ],
  },
};
