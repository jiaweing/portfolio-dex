// Everything the brand kit page lists. The files live in public/brand/kit
// and the colours are the Wrapped style's own tokens (app/styles/wrapped.css).

export const KIT = "/brand/kit";
export const KIT_ZIP = `${KIT}/jia-wei-ng-brand-kit.zip`;
export const CONTACT_EMAIL = "hey@jiaweing.com";

export interface KitColour {
  id: string;
  name: string;
  hex: string;
  rgb: string;
  oklch: string;
  /** Where the site uses it; only the two page colours have one */
  note?: string;
  /** True when ink text does not read on it */
  dark?: boolean;
}

/* The hex values are the nearest sRGB colours to the oklch tokens */
export const PAGE_COLOURS: KitColour[] = [
  {
    id: "paper",
    name: "Paper",
    hex: "#F9EFD8",
    rgb: "249, 239, 216",
    oklch: "oklch(0.955 0.032 88)",
    note: "The page by day",
  },
  {
    id: "ink",
    name: "Ink",
    hex: "#1D140D",
    rgb: "29, 20, 13",
    oklch: "oklch(0.2 0.02 62)",
    note: "Text, outlines and the page by night",
    dark: true,
  },
];

export const SPOT_COLOURS: KitColour[] = [
  {
    id: "amber",
    name: "Amber",
    hex: "#FFB857",
    rgb: "255, 184, 87",
    oklch: "oklch(0.831 0.139 72)",
  },
  {
    id: "pink",
    name: "Pink",
    hex: "#FF50AD",
    rgb: "255, 80, 173",
    oklch: "oklch(0.699 0.226 351.9)",
  },
  {
    id: "magenta",
    name: "Magenta",
    hex: "#E036FF",
    rgb: "224, 54, 255",
    oklch: "oklch(0.674 0.289 320.6)",
  },
  {
    id: "indigo",
    name: "Indigo",
    hex: "#737EFF",
    rgb: "115, 126, 255",
    oklch: "oklch(0.649 0.189 276)",
  },
  {
    id: "cyan",
    name: "Cyan",
    hex: "#3EF1FF",
    rgb: "62, 241, 255",
    oklch: "oklch(0.878 0.138 202.9)",
  },
  {
    id: "green",
    name: "Green",
    hex: "#69FFA0",
    rgb: "105, 255, 160",
    oklch: "oklch(0.896 0.184 152.9)",
  },
  {
    id: "lime",
    name: "Lime",
    hex: "#D2FF51",
    rgb: "210, 255, 81",
    oklch: "oklch(0.938 0.2 122.8)",
  },
];

/** The fills the hero can try on */
export const HERO_LOOKS = [
  { id: "foil", name: "2026 gradient" },
  { id: "lime", name: "Lime" },
  { id: "pink", name: "Pink" },
  { id: "cyan", name: "Cyan" },
  { id: "paper", name: "Paper" },
  { id: "ink", name: "Ink" },
] as const;
export type HeroLook = (typeof HERO_LOOKS)[number]["id"];

export const NAME_ROWS = [
  { label: "In full", value: "Jia Wei Ng" },
  { label: "After that", value: "Jia Wei" },
  { label: "Also", value: "Jay" },
  { label: "Handle", value: "@jiaweihq" },
  { label: "Site", value: "jiaweing.com" },
];

export interface KitWordmark {
  file: string;
  name: string;
  note: string;
  /** The fill it is shown on */
  on: "paper" | "ink";
}

export const WORDMARKS: KitWordmark[] = [
  {
    file: "jia-wei-ng-wordmark-ink",
    name: "Ink",
    note: "On paper and light fills.",
    on: "paper",
  },
  {
    file: "jia-wei-ng-wordmark-paper",
    name: "Paper",
    note: "On ink, dark photos and video.",
    on: "ink",
  },
  {
    file: "jia-wei-ng-sticker-lime",
    name: "Sticker, lime",
    note: "The one to reach for first.",
    on: "paper",
  },
  {
    file: "jia-wei-ng-sticker-pink",
    name: "Sticker, pink",
    note: "When lime is already on the page.",
    on: "paper",
  },
  {
    file: "jia-wei-ng-sticker-cyan",
    name: "Sticker, cyan",
    note: "A cooler one for busy layouts.",
    on: "paper",
  },
  {
    file: "jia-wei-ng-sticker-night",
    name: "Sticker, night",
    note: "Paper with a pink shadow, for dark fills.",
    on: "ink",
  },
];

export interface KitLogo {
  file: string;
  name: string;
  note: string;
  /** The fill it is shown on */
  on: "paper" | "ink";
  /** Pixel size of the SVG */
  width: number;
  height: number;
  /** How large it sits in its sample */
  fit: string;
}

const LOGO_FIT = "h-auto w-[36%]";
const ICON_FIT = "h-auto w-[41%]";
const LOCKUP_FIT = "h-auto w-[78%]";

export const LOGOS: KitLogo[] = [
  {
    file: "jia-wei-ng-logo-ink",
    name: "Ink",
    note: "On paper and light fills.",
    on: "paper",
    width: 336,
    height: 362,
    fit: LOGO_FIT,
  },
  {
    file: "jia-wei-ng-logo-paper",
    name: "Paper",
    note: "On ink, dark photos and video.",
    on: "ink",
    width: 336,
    height: 362,
    fit: LOGO_FIT,
  },
  {
    file: "jia-wei-ng-app-icon-ink",
    name: "App icon, ink",
    note: "For profile pictures and small squares.",
    on: "paper",
    width: 1024,
    height: 1024,
    fit: ICON_FIT,
  },
  {
    file: "jia-wei-ng-lockup-ink",
    name: "With the name, ink",
    note: "The logo sits left of the wordmark.",
    on: "paper",
    width: 1761,
    height: 204,
    fit: LOCKUP_FIT,
  },
  {
    file: "jia-wei-ng-lockup-paper",
    name: "With the name, paper",
    note: "The same pair for dark fills.",
    on: "ink",
    width: 1761,
    height: 204,
    fit: LOCKUP_FIT,
  },
  {
    file: "jia-wei-ng-app-icon-paper",
    name: "App icon, paper",
    note: "When the fill behind it is dark.",
    on: "ink",
    width: 1024,
    height: 1024,
    fit: ICON_FIT,
  },
];

export interface KitPortrait {
  id: string;
  name: string;
  alt: string;
  /** Pixel size of the square file */
  size: number;
}

export const PORTRAITS: KitPortrait[] = [
  {
    id: "garden",
    name: "Garden",
    alt: "Jia Wei Ng smiling in a garden at sunset, wearing a black T-shirt and round glasses",
    size: 2042,
  },
  {
    id: "sky",
    name: "Sky",
    alt: "Jia Wei Ng looking up against a clear blue sky, in a denim jacket and round glasses",
    size: 1083,
  },
  {
    id: "beach",
    name: "Beach",
    alt: "Jia Wei Ng smiling at the beach, wearing a black T-shirt and round glasses",
    size: 512,
  },
];

export const TYPEFACES = [
  {
    id: "display",
    name: "Dela Gothic One",
    role: "Titles and the wordmark. One weight, so size does the shouting.",
    href: "https://fonts.google.com/specimen/Dela+Gothic+One",
  },
  {
    id: "body",
    name: "Bricolage Grotesque",
    role: "Everything you read, from body text to buttons.",
    href: "https://fonts.google.com/specimen/Bricolage+Grotesque",
  },
  {
    id: "hand",
    name: "Gochi Hand",
    role: "Notes in the margin. A few words at a time.",
    href: "https://fonts.google.com/specimen/Gochi+Hand",
  },
] as const;

/** The three lengths of bio. `posts` is the number of posts on the blog,
    rounded down to the ten, so the long one keeps up with the writing. */
export function bios(posts: number) {
  return [
    {
      id: "line",
      name: "One line",
      text: "Jia Wei Ng is a founder, designer and engineer from Singapore, and the CEO of A Major.",
    },
    {
      id: "short",
      name: "Short",
      text: "Jia Wei Ng is a founder, designer and engineer from Singapore. He is the CEO of A Major, the company behind Ryu, a local-first AI runtime that brings AI agents to everyone. He also runs Update Night, and writes about AI, startups and building software at jiaweing.com.",
    },
    {
      id: "long",
      name: "Long",
      text: `Jia Wei Ng (Jay) is a founder, designer and engineer from Singapore. He is the CEO of A Major, the company behind Ryu, a local-first AI runtime that brings AI agents to everyone, and he runs Update Night, a newsletter, podcast and directory of AI tools. At 15 he launched titan.tf, a Team Fortress 2 community that grew to more than 470,000 players, and he has been shipping ever since. He placed first in Singapore and in the top 10 in Asia Pacific at the Google APAC Solution Challenge 2025. He has published more than ${posts} posts on AI, startups and building software at jiaweing.com, and runs the streetwear label supply.tf.`,
    },
  ];
}

export const WALLPAPERS = [
  {
    file: "jiaweing-wallpaper-desktop-foil.jpg",
    name: "Desktop, gradient",
    short: "Gradient",
    phone: false,
  },
  {
    file: "jiaweing-wallpaper-desktop-paper.png",
    name: "Desktop, paper",
    short: "Paper",
    phone: false,
  },
  {
    file: "jiaweing-wallpaper-desktop-ink.png",
    name: "Desktop, ink",
    short: "Ink",
    phone: false,
  },
  {
    file: "jiaweing-wallpaper-phone-foil.jpg",
    name: "Phone, gradient",
    short: "Gradient",
    phone: true,
  },
  {
    file: "jiaweing-wallpaper-phone-paper.png",
    name: "Phone, paper",
    short: "Paper",
    phone: true,
  },
  {
    file: "jiaweing-wallpaper-phone-ink.png",
    name: "Phone, ink",
    short: "Ink",
    phone: true,
  },
];

export const SECTIONS = [
  { id: "name", label: "Name" },
  { id: "logo", label: "Logo" },
  { id: "portraits", label: "Portraits" },
  { id: "colour", label: "Colour" },
  { id: "type", label: "Type" },
  { id: "bio", label: "Bio" },
  { id: "usage", label: "Usage" },
  { id: "wallpapers", label: "Wallpapers" },
];

export const ELSEWHERE = [
  { name: "jiaweing.com", href: "https://jiaweing.com" },
  { name: "X", href: "https://x.com/jiaweihq" },
  { name: "GitHub", href: "https://github.com/jiaweing" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/jiaweing" },
  { name: "YouTube", href: "https://www.youtube.com/@jiaweihq" },
];
