// The Claude skills published at github.com/jiaweing/skills. The lines, law
// titles, banners and examples are copied from the repo's README and SKILL.md
// files (pictures in public/images/skills), so keep them in step when the
// skills change.

export const SKILLS_REPO = "https://github.com/jiaweing/skills";
export const SKILLS_INSTALL = "npx skills add jiaweing/skills";
export const SKILLS_INSTALL_GLOBAL = `${SKILLS_INSTALL} -g -a claude-code -y`;

export interface SkillExample {
  /** Picture in public/images/skills, 800 x 600 */
  src: string;
  alt: string;
  /** The live product the picture comes from */
  name: string;
  href: string;
  /** What it shows, in a few words */
  note: string;
}

export interface Skill {
  name: string;
  title: string;
  /** What the skill is for, from the repo README */
  summary: string;
  /** The skill's banner, 2400 x 750 */
  banner: { src: string; alt: string };
  /** Live work that follows the laws, from the repo README */
  examples: SkillExample[];
  /** The law headings of its SKILL.md, in order */
  laws: string[];
  /** A prompt that calls the skill by name */
  example: string;
}

export const SKILLS: Skill[] = [
  {
    name: "clean-ui",
    title: "Clean UI",
    summary:
      "For interfaces: no borders, no shadows, small padding, clear hierarchy, clean drawers, real colour, no placeholders.",
    banner: {
      src: "/images/skills/clean-ui-banner.webp",
      alt: "Clean UI: no borders, no shadows, clear hierarchy",
    },
    examples: [
      {
        src: "/images/skills/clean-ui-update-night.webp",
        alt: "Filters and tools in the Update Night directory",
        name: "Update Night",
        href: "https://app.updatenight.com/directory",
        note: "Filters with their counts",
      },
      {
        src: "/images/skills/clean-ui-titan.webp",
        alt: "Stat tiles on the Titan Statistics page",
        name: "Titan",
        href: "https://hype.titan.tf/stats",
        note: "Borderless stat tiles",
      },
      {
        src: "/images/skills/clean-ui-orchard.webp",
        alt: "Feature cards on the Orchard site",
        name: "Orchard",
        href: "https://orchard.jiaweing.com",
        note: "Borderless feature cards",
      },
      {
        src: "/images/skills/clean-ui-jiaweing.webp",
        alt: "Lists on jiaweing.com",
        name: "jiaweing.com",
        href: "https://jiaweing.com",
        note: "Lists with no cards",
      },
      {
        src: "/images/skills/clean-ui-backstage.webp",
        alt: "The price card on the Backstage site",
        name: "Backstage",
        href: "https://backstage.amajor.ai",
        note: "A price larger than its label",
      },
    ],
    laws: [
      "No borders, no shadows",
      "Small padding",
      "Clear information hierarchy",
      "Cards and sections",
      "Clean drawers",
      "Real colour, not the AI look",
      "Type",
      "Icons",
      "Loading, media, sound",
      "One coherent product",
      "Nothing unfinished",
      "Check before you ship",
    ],
    example: "/clean-ui review the settings page",
  },
  {
    name: "logo-design",
    title: "Logo design",
    summary:
      "For logos, app icons and wordmarks: one idea, one colour, readable at 16 px, padded, with a matching wordmark.",
    banner: {
      src: "/images/skills/logo-design-banner.webp",
      alt: "Logo design: one idea, one colour, readable at 16 px",
    },
    examples: [
      {
        src: "/images/skills/logo-orchard.webp",
        alt: "The Orchard mark",
        name: "Orchard",
        href: "https://orchard.jiaweing.com/brand/",
        note: "Petals around a keycap",
      },
      {
        src: "/images/skills/logo-backstage.webp",
        alt: "The Backstage mark",
        name: "Backstage",
        href: "https://backstage.amajor.ai/brand",
        note: "A curtain and a record light make a b",
      },
      {
        src: "/images/skills/logo-amajor.webp",
        alt: "The A Major mark",
        name: "A Major",
        href: "https://amajor.ai/brand",
        note: "A star for the A in a fold for the M",
      },
      {
        src: "/images/skills/logo-update-night.webp",
        alt: "The Update Night mark",
        name: "Update Night",
        href: "https://app.updatenight.com/brand-kit",
        note: "An arrow up under a crescent moon",
      },
      {
        src: "/images/skills/logo-alchemy.webp",
        alt: "The Alchemy mark",
        name: "Alchemy",
        href: "https://alchemy.titan.tf/brand",
        note: "A slime with one bubble",
      },
      {
        src: "/images/skills/logo-renown.webp",
        alt: "The Renown mark",
        name: "Renown",
        href: "https://renown.tf/brand",
        note: "An award rosette that reads as an R",
      },
      {
        src: "/images/skills/logo-aot.webp",
        alt: "The Attack on Teufort mark",
        name: "Attack on Teufort",
        href: "https://aot.titan.tf",
        note: "One fort tower with one slit",
      },
      {
        src: "/images/skills/logo-megacharged.webp",
        alt: "The Megacharged mark",
        name: "Megacharged",
        href: "https://mc.jiaweing.com/brand",
        note: "Three claws cut out of a tile",
      },
      {
        src: "/images/skills/logo-family.webp",
        alt: "Eight product marks in one row",
        name: "The family row",
        href: "https://github.com/jiaweing/skills/blob/main/skills/logo-design/SKILL.md#examples",
        note: "Eight marks, told apart at 24 px",
      },
      {
        src: "/images/skills/logo-installer.webp",
        alt: "The Orchard installer art",
        name: "Orchard installer",
        href: "https://github.com/jiaweing/orchard",
        note: "The mark leads the installer art",
      },
    ],
    laws: [
      "One idea",
      "Tie it to the product",
      "One colour first",
      "Works at 16 px",
      "Padding inside the icon",
      "No literal scenes",
      "A matching wordmark",
      "It belongs to a family",
      "How to present options",
      "What to deliver",
    ],
    example: "/logo-design draw three options for the app icon",
  },
];

export const skillUrl = (name: string) =>
  `${SKILLS_REPO}/blob/main/skills/${name}/SKILL.md`;
