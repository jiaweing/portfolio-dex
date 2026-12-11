import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

// Command Palette is in sections-2.ts, to keep each file short
export const SECTIONS_DOCS: Record<string, ComponentDocExtra> = {
  "experience-list": {
    group: "Interface",
    usage: {
      imports: `import { ExperienceList } from "@/components/experience-list";`,
      code: `<ExperienceList
  items={[
    {
      name: "amajor.ai",
      role: "CEO",
      description: "the company behind ryu, bringing agents to everyone",
      href: "https://amajor.ai",
      logo: "/logos/amajor.svg",
      invertLogo: "dark",
    },
    {
      name: "supply.tf",
      role: "Founder",
      description: "clothing brand, streetwear",
      href: "https://supply.tf",
    },
  ]}
  title="present"
/>`,
    },
    props: [
      {
        of: "ExperienceList",
        rows: [
          {
            name: "items",
            type: "ExperienceItem[]",
            description: "The places, in the order they show.",
          },
          {
            name: "title",
            type: "string",
            description: "A quiet label over the list.",
          },
          {
            name: "showCount",
            type: "boolean",
            default: "true",
            description:
              "Shows how many entries there are at the far end of the label. Needs a title.",
          },
          {
            name: "collapsible",
            type: "boolean",
            default: "false",
            description:
              "Folds each description away until its row is pressed.",
          },
          {
            name: "defaultOpen",
            type: "string[]",
            description:
              "Keys of the rows that start open, when collapsible. A key is the item's id, or its name.",
          },
          {
            name: "visitLabel",
            type: "string",
            default: '"Visit site"',
            description: "Text of the link inside an opened row.",
          },
          {
            name: "renderLink",
            type: "(link: ExperienceLinkProps) => ReactNode",
            description:
              "Draws the link yourself, for example with your router's Link.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "ExperienceItem",
        rows: [
          {
            name: "name",
            type: "string",
            description: "The place: a company, a project, a school.",
          },
          {
            name: "role",
            type: "string",
            description:
              "The role held there, shown at the far end of the dotted line.",
          },
          {
            name: "description",
            type: "ReactNode",
            description: "One line on what the place is.",
          },
          {
            name: "href",
            type: "string",
            description:
              "The place's site. Links that start with http open in a new tab.",
          },
          {
            name: "logo",
            type: "string",
            description:
              "Logo image. Without one the first letter of the name stands in.",
          },
          {
            name: "invertLogo",
            type: '"light" | "dark" | "always"',
            description:
              "Flips a one colour logo in that theme, so it shows on both.",
          },
          {
            name: "id",
            type: "string",
            description:
              "A stable key. Defaults to the name, so set it when two rows share a name.",
          },
        ],
      },
      {
        of: "ExperienceLinkProps",
        rows: [
          { name: "href", type: "string", description: "Where it goes." },
          {
            name: "external",
            type: "boolean",
            description: "True when the link leaves the site.",
          },
          {
            name: "className",
            type: "string",
            description: "The classes the link needs. Pass them on.",
          },
          {
            name: "children",
            type: "ReactNode",
            description: "What goes inside the link.",
          },
        ],
      },
    ],
    notes: [
      "A row with an href is one link from logo to description. A row without one is plain text.",
      "On a phone the dotted line goes and the role follows the name, wrapping under it when it must.",
      "With collapsible each row is a button that opens its detail under the name, and the link moves inside as a small pill. Any number of rows can be open at once.",
      "Logos are drawn 18 pixels square and keep their own shape inside it.",
      "The title is an h3. Reduced motion opens and closes rows with no slide.",
    ],
  },
  "mobile-bottom-nav": {
    group: "Interface",
    usage: {
      imports: `import { MobileBottomNav } from "@/components/mobile-bottom-nav";`,
      code: `const pathname = usePathname();

<MobileBottomNav
  center={{ label: "Home", href: "/", icon: <Home /> }}
  className="lg:hidden"
  items={[
    { label: "Writing", href: "/blog", icon: <BookOpen /> },
    { label: "Projects", href: "/projects", icon: <FolderGit2 /> },
    { label: "Books", href: "/books", icon: <BookText /> },
    { label: "About", href: "/about", icon: <User /> },
  ]}
  pathname={pathname}
  renderLink={(link) => <Link {...link} />}
/>`,
    },
    props: [
      {
        of: "MobileBottomNav",
        rows: [
          {
            name: "items",
            type: "MobileNavItem[]",
            description:
              "The links in the bar. With a centre button, half sit on each side.",
          },
          {
            name: "center",
            type: "MobileNavItem",
            description:
              "A round button that floats over the middle of the bar, such as Home.",
          },
          {
            name: "pathname",
            type: "string",
            description:
              "The current path. The link it belongs to is marked as the page.",
          },
          {
            name: "position",
            type: '"fixed" | "absolute" | "static"',
            default: '"fixed"',
            description:
              "Fixed sticks to the bottom of the screen, absolute to the bottom of the nearest positioned box, static sits in the flow.",
          },
          {
            name: "onSelect",
            type: "(item: MobileNavItem, event: MouseEvent<HTMLAnchorElement>) => void",
            description:
              "Called on a press. Call event.preventDefault() to stay on the page.",
          },
          {
            name: "renderLink",
            type: "(link: MobileNavLinkProps) => ReactNode",
            description:
              "Draws each link yourself, for example with your router's Link.",
          },
          {
            name: "aria-label",
            type: "string",
            default: '"Main"',
            description: "The bar's name for screen readers.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "MobileNavItem",
        rows: [
          {
            name: "label",
            type: "string",
            description:
              "Shown under the icon, and read out by screen readers.",
          },
          {
            name: "href",
            type: "string",
            description: "Where it goes. Keep each one different.",
          },
          {
            name: "icon",
            type: "ReactNode",
            description: "Any icon, such as one from lucide-react.",
          },
        ],
      },
      {
        of: "MobileNavLinkProps",
        rows: [
          {
            name: "href / className / children",
            type: "string / string / ReactNode",
            description: "The link, its classes and what goes inside it.",
          },
          {
            name: "aria-current",
            type: '"page"',
            description: "Set on the link of the current page.",
          },
          {
            name: "aria-label",
            type: "string",
            description: "Set on the centre button, which shows no text.",
          },
          {
            name: "onClick",
            type: "(event: MouseEvent<HTMLAnchorElement>) => void",
            description: "Reports the press to onSelect.",
          },
        ],
      },
    ],
    notes: [
      "It does not know the page it is on. Pass pathname from your router. A link is current on its own path and on anything under it, and / only on itself.",
      "It always shows. Hide it on wide screens with a class such as lg:hidden, and leave space at the end of the page so it covers nothing.",
      "Links are plain a tags. With renderLink, spread everything it is given onto your own link, as in the sample.",
      'position="absolute" pins it to the bottom of the nearest relative box, for a phone frame or a demo.',
      "The padding under the links grows to clear the home bar on phones that have one.",
      "With an odd number of items the extra one sits before the centre button. Other props go to the nav element.",
    ],
  },
  "effect-picker": {
    group: "Interface",
    usage: {
      imports: `import { EffectPicker } from "@/components/effect-picker";`,
      code: `const [effect, setEffect] = useState<string | null>("snow");

<EffectPicker
  label="Seasonal effects"
  onValueChange={setEffect}
  options={[
    { value: "confetti", label: "New Year", icon: <PartyPopper /> },
    { value: "hearts", label: "Valentine's", icon: <Heart /> },
    { value: "snow", label: "Christmas", icon: <Snowflake /> },
  ]}
  value={effect}
/>`,
    },
    props: [
      {
        of: "EffectPicker",
        rows: [
          {
            name: "options",
            type: "EffectOption[]",
            description: "The choices, in the order they sit in the row.",
          },
          {
            name: "value",
            type: "string | null",
            description: "The active option, or null for none.",
          },
          {
            name: "onValueChange",
            type: "(value: string | null) => void",
            description: "Called with the picked value, or null when cleared.",
          },
          {
            name: "label",
            type: "string",
            default: '"Effects"',
            description:
              "Names the picker for screen readers and the resting tooltip.",
          },
          {
            name: "clearLabel",
            type: "string",
            default: '"Clear effects"',
            description: "Name of the last button, which clears the choice.",
          },
          {
            name: "icon",
            type: "ReactNode",
            description:
              "The trigger icon while nothing is active. A sparkle by default.",
          },
          {
            name: "side",
            type: '"left" | "right"',
            default: '"left"',
            description: "Which side of the trigger the options slide out on.",
          },
          {
            name: "tooltipSide",
            type: '"top" | "bottom"',
            default: '"top"',
            description: "Which side of the buttons the tooltip sits on.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "EffectOption",
        rows: [
          {
            name: "value",
            type: "string",
            description:
              "What onValueChange is called with. Keep each one different.",
          },
          {
            name: "label",
            type: "string",
            description:
              "The name, shown in the tooltip and read out by screen readers.",
          },
          {
            name: "icon",
            type: "ReactNode",
            description: "Any icon, such as one from lucide-react.",
          },
        ],
      },
    ],
    notes: [
      "It keeps no choice of its own. Hold the value in state, or in a store the rest of the page reads, and pass it back.",
      "The trigger shows the icon of the active option. A pick, a press outside or Escape folds the row away, and focus goes back to the trigger.",
      "The row needs room on the side it opens to: about 26 pixels for each option and one more for the clear button.",
      "Pass a union of strings as the type and the value is checked: EffectOption<Season>[] gives onValueChange a Season or null.",
      "It installs Travel Tooltip from this registry for the names. They show on hover and keyboard focus, not on touch, so pick icons that read without one.",
      "Reduced motion shows the row at once, with no slide, no stagger and no turn of the trigger.",
    ],
  },
};
