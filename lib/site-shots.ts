import manifest from "@/data/site-shots.json";

/* Photos of each venture's landing page, for the photo cards on the home
   page: one in the site's light colours and one in its dark colours, so the
   card can follow this site's theme. scripts/capture-site-shots.ts takes
   them and writes the manifest. */

/** The colour scheme a landing page is photographed in */
export type SiteShotScheme = "light" | "dark";

/** Size of the browser window a landing page is photographed in */
export const SITE_SHOT_VIEWPORT = { width: 1280, height: 800 } as const;

/** Size of the saved photo: the same 8 to 5 shape, small enough for a card */
export const SITE_SHOT_SIZE = { width: 800, height: 500 } as const;

/** The saved photos of one landing page */
export interface SiteShot {
  /** Path under /public of the photo in the site's light colours, or in the
      only colours the site has */
  src: string;
  /** Path under /public of the photo in the site's dark colours. Left out
      when the site looks the same in both: src then serves both themes. */
  dark?: string;
  /** The address that was photographed, after redirects */
  url: string;
  /** Day the photo was taken, as YYYY-MM-DD */
  capturedAt: string;
  /** Set when the site is gone and the photo is of its Wayback Machine copy:
      the time of that copy, as YYYYMMDDhhmmss */
  archived?: string;
}

/** What the capture script writes to data/site-shots.json */
export interface SiteShotManifest {
  /** Photos by project slug */
  shots: Record<string, SiteShot>;
  /** Why a project with a site has no photo, by project slug */
  skipped: Record<string, string>;
}

/** Where a photo of a project's landing page is saved, under /public */
export const siteShotPath = (slug: string, scheme: SiteShotScheme = "light") =>
  `/content/projects/${slug}/site${scheme === "dark" ? "-dark" : ""}.webp`;

/** The photos a card shows: one for the light theme and, when the site has
    dark colours of its own, one for the dark theme */
export interface SiteShotSources {
  light: string;
  dark?: string;
}

/** The photos of a project's landing page, when they were taken. The day
    they were taken rides along as ?v=, so a retaken photo gets a new address
    and browsers holding the old one fetch it again */
export const siteShotOf = (slug: string): SiteShotSources | undefined => {
  const shot = (manifest as SiteShotManifest).shots[slug];
  if (!shot) {
    return;
  }
  const dated = (src: string) => `${src}?v=${shot.capturedAt}`;
  return { light: dated(shot.src), dark: shot.dark && dated(shot.dark) };
};
