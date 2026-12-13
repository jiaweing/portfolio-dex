// The Claude skills published at github.com/jiaweing/skills. The lines and
// law titles are copied from the repo's README and SKILL.md files, so keep
// them in step when the skills change.

export const SKILLS_REPO = "https://github.com/jiaweing/skills";
export const SKILLS_INSTALL = "npx skills add jiaweing/skills";
export const SKILLS_INSTALL_GLOBAL = `${SKILLS_INSTALL} -g -a claude-code -y`;

export interface Skill {
  name: string;
  title: string;
  /** What the skill is for, from the repo README */
  summary: string;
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
      "For logos, app icons and wordmarks: one idea, one colour, readable at 16 px, padded, with a matching rounded wordmark.",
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
