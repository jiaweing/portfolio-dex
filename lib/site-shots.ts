import manifest from "@/data/site-shots.json";

/* Photos of each venture's landing page, for the photo cards on the home
   page. scripts/capture-site-shots.ts takes them and writes the manifest. */

/** Size of the browser window a landing page is photographed in */
export const SITE_SHOT_VIEWPORT = { width: 1280, height: 800 } as const;

/** Size of the saved photo: the same 8 to 5 shape, small enough for a card */
export const SITE_SHOT_SIZE = { width: 800, height: 500 } as const;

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
}

/** What the capture script writes to data/site-shots.json */
export interface SiteShotManifest {
  /** Photos by project slug */
  shots: Record<string, SiteShot>;
  /** Why a project with a site has no photo, by project slug */
  skipped: Record<string, string>;
}

/** Where the photo of a project's landing page is saved, under /public */
export const siteShotPath = (slug: string) =>
  `/content/projects/${slug}/site.webp`;

/** The photo of a project's landing page, when one was taken. The day it
    was taken rides along as ?v=, so a retaken photo gets a new address and
    browsers holding the old one fetch it again */
export const siteShotOf = (slug: string): string | undefined => {
  const shot = (manifest as SiteShotManifest).shots[slug];
  return shot ? `${shot.src}?v=${shot.capturedAt}` : undefined;
};
