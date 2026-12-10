import manifest from "@/data/site-shots.json";

/* Photos of each project's landing page: the photo cards on the home page,
   and the covers on /projects and each project's own page.
   scripts/capture-site-shots.ts takes them and writes the manifest. */

/** Size of the browser window a landing page is photographed in */
export const SITE_SHOT_VIEWPORT = { width: 1280, height: 800 } as const;

/** Size of the saved photo: the same 8 to 5 shape, small enough for a card */
export const SITE_SHOT_SIZE = { width: 800, height: 500 } as const;

/** The tall cover: the top of the same page, twice as deep, for the
    4 to 5 cards on /projects */
export const SITE_COVER_CLIP = { width: 1280, height: 1600 } as const;
export const SITE_COVER_SIZE = { width: 640, height: 800 } as const;

/** One saved photo of a landing page */
export interface SiteShot {
  /** Path of the photo under /public */
  src: string;
  /** The address that was photographed, after redirects */
  url: string;
  /** Day the photo was taken, as YYYY-MM-DD */
  capturedAt: string;
  /** Set when the site is gone and the photo is of its Wayback Machine copy:
      the time of that copy, as YYYYMMDDhhmmss */
  archived?: string;
  /** Set when the site has a dark look of its own, photographed as well */
  dark?: boolean;
  /** Set when the tall cover was taken too */
  cover?: boolean;
  /** Set when the project has no site and this is its code's page (its
      GitHub repo). The home page's venture prints leave these out. */
  repo?: boolean;
  /** The site's other public pages and sign-in screens, for the gallery on
      the project's own page. Live sites only. */
  pages?: SitePage[];
}

/** One more page of a live site, photographed wide like the landing page */
export interface SitePage {
  /** Path of the light photo under /public */
  src: string;
  /** The address that was photographed, after redirects */
  url: string;
  /** The link's words, or the page's title */
  label: string;
  /** Set when the page is a sign-in or sign-up screen */
  auth?: boolean;
  /** Set when its dark look was photographed as well */
  dark?: boolean;
}

/** What the capture script writes to data/site-shots.json */
export interface SiteShotManifest {
  /** Photos by project slug */
  shots: Record<string, SiteShot>;
  /** Why a project with a site has no photo, by project slug */
  skipped: Record<string, string>;
}

/** Where the photos of a project's landing page are saved, under /public */
export const siteShotPath = (slug: string) =>
  `/content/projects/${slug}/site.webp`;

export type ShotKind = "site" | "cover";

/** The file of one photo: the wide one or the tall cover, light or dark */
export const shotFile = (slug: string, kind: ShotKind, dark: boolean) =>
  `/content/projects/${slug}/${kind}${kind === "cover" ? "-site" : ""}${dark ? "-dark" : ""}.webp`;

/** The file of one more page of a site, numbered from 1, light or dark */
export const tourFile = (slug: string, index: number, dark: boolean) =>
  `/content/projects/${slug}/page-${index}${dark ? "-dark" : ""}.webp`;

/** A picture with an optional dark version that the theme toggle swaps in */
export interface ThemedImage {
  src: string;
  dark?: string;
  /** What the picture shows, for its alt text */
  label?: string;
}

const shotFor = (slug: string) => (manifest as SiteShotManifest).shots[slug];

/** The photo of a venture's landing page, when one was taken. The day it
    was taken rides along as ?v=, so a retaken photo gets a new address and
    browsers holding the old one fetch it again */
export const siteShotOf = (slug: string): string | undefined => {
  const shot = shotFor(slug);
  return shot && !shot.repo ? `${shot.src}?v=${shot.capturedAt}` : undefined;
};

/** The wide or tall photo of a project's page, light and dark */
export const themedShotOf = (
  slug: string,
  kind: ShotKind
): ThemedImage | undefined => {
  const shot = shotFor(slug);
  if (!shot || (kind === "cover" && !shot.cover)) {
    return undefined;
  }
  const v = `?v=${shot.capturedAt}`;
  return {
    src: `${shotFile(slug, kind, false)}${v}`,
    dark: shot.dark ? `${shotFile(slug, kind, true)}${v}` : undefined,
  };
};

/** The photos of a project's other pages and sign-in screens, light and dark */
export const themedPagesOf = (slug: string): ThemedImage[] => {
  const shot = shotFor(slug);
  if (!shot?.pages) {
    return [];
  }
  const v = `?v=${shot.capturedAt}`;
  return shot.pages.map((page, i) => ({
    src: `${page.src}${v}`,
    dark: page.dark ? `${tourFile(slug, i + 1, true)}${v}` : undefined,
    label: page.label,
  }));
};
