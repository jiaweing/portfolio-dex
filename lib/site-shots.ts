import manifest from "@/data/site-shots.json";

/* Photos of each project's own site, in the site's light colours and, when it
   has them, its dark colours, so they can follow this site's theme:
   - the landing page, for the photo cards on the home page
     (scripts/capture-site-shots.ts takes these)
   - a tall cover for the cards on /projects, and the site's other pages for
     the gallery on the project's own page (scripts/site-shot-covers.ts)
   Both scripts write the manifest, data/site-shots.json. */

/** The colour scheme a landing page is photographed in */
export type SiteShotScheme = "light" | "dark";

/** Size of the browser window a landing page is photographed in */
export const SITE_SHOT_VIEWPORT = { width: 1280, height: 800 } as const;

/** Size of the saved photo: the same 8 to 5 shape, small enough for a card */
export const SITE_SHOT_SIZE = { width: 800, height: 500 } as const;

/** A tall cover shows the top of the same page twice as deep, in the 4 to 5
    shape of the cards on /projects */
export const SITE_COVER_CLIP = { width: 1280, height: 1600 } as const;
export const SITE_COVER_SIZE = { width: 640, height: 800 } as const;

/** Another page of a project's site, photographed wide like the landing page */
export interface SitePage {
  /** Path under /public, in the site's light or only colours */
  src: string;
  /** Path under /public of the photo in the site's dark colours */
  dark?: string;
  /** The address that was photographed */
  url: string;
  /** What the page is, for the picture's alt text */
  label: string;
}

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
  /** Path under /public of the picture on the project's /projects card. It is
      the landing page photo itself where a tall one came out half empty. */
  cover?: string;
  /** The cover in the site's dark colours */
  coverDark?: string;
  /** The site's other pages, checked by eye: no sign-in screens, empty
      states or old designs */
  pages?: SitePage[];
  /** Day the cover and the other pages were taken, when not capturedAt */
  coversAt?: string;
}

/** What the capture scripts write to data/site-shots.json */
export interface SiteShotManifest {
  /** Photos by project slug */
  shots: Record<string, SiteShot>;
  /** Why a project with a site has no photo, by project slug */
  skipped: Record<string, string>;
}

/** Where a photo of a project's landing page is saved, under /public */
export const siteShotPath = (slug: string, scheme: SiteShotScheme = "light") =>
  `/content/projects/${slug}/site${scheme === "dark" ? "-dark" : ""}.webp`;

/** Where the tall cover of a project is saved, under /public */
export const siteCoverPath = (slug: string, scheme: SiteShotScheme = "light") =>
  `/content/projects/${slug}/cover-site${scheme === "dark" ? "-dark" : ""}.webp`;

/** The photos a card shows: one for the light theme and, when the site has
    dark colours of its own, one for the dark theme */
export interface SiteShotSources {
  light: string;
  dark?: string;
}

/** A picture in a project's gallery */
export interface ProjectPhoto extends SiteShotSources {
  /** What it shows, for its alt text */
  label?: string;
}

const shotFor = (slug: string): SiteShot | undefined =>
  (manifest as SiteShotManifest).shots[slug];

/** The day a photo was taken rides along as ?v=, so a retaken photo gets a
    new address and browsers holding the old one fetch it again */
const dated = (shot: SiteShot, src: string) => {
  const isLandingPage = src === shot.src || src === shot.dark;
  const day = isLandingPage ? shot.capturedAt : shot.coversAt;
  return `${src}?v=${day ?? shot.capturedAt}`;
};

const sources = (
  shot: SiteShot,
  light: string,
  dark: string | undefined
): SiteShotSources => ({
  light: dated(shot, light),
  dark: dark && dated(shot, dark),
});

/** The photos of a project's landing page */
export const siteShotOf = (slug: string): SiteShotSources | undefined => {
  const shot = shotFor(slug);
  return shot ? sources(shot, shot.src, shot.dark) : undefined;
};

/** The picture on a project's /projects card, when its site was photographed */
export const siteCoverOf = (slug: string): SiteShotSources | undefined => {
  const shot = shotFor(slug);
  return shot?.cover ? sources(shot, shot.cover, shot.coverDark) : undefined;
};

/** The photos of a project's site for its gallery: the landing page, then
    its other pages */
export const sitePhotosOf = (slug: string): ProjectPhoto[] => {
  const shot = shotFor(slug);
  const landing = siteShotOf(slug);
  if (!(shot && landing)) {
    return [];
  }
  return [
    landing,
    ...(shot.pages ?? []).map((page) => ({
      ...sources(shot, page.src, page.dark),
      label: page.label,
    })),
  ];
};

const withoutQuery = (src: string) => src.split("?")[0];

/** Everything a project's gallery shows, in order: its site, its own cover
    art, its screenshots. A file named twice shows once. */
export const galleryPhotos = (project: {
  sitePhotos: ProjectPhoto[];
  cover?: string;
  screenshots: string[];
}): ProjectPhoto[] => {
  const own = [project.cover, ...project.screenshots].filter(
    (src): src is string => Boolean(src)
  );
  const seen = new Set<string>();
  return [...project.sitePhotos, ...own.map((light) => ({ light }))].filter(
    ({ light }) => {
      const file = withoutQuery(light);
      const isNew = !seen.has(file);
      seen.add(file);
      return isNew;
    }
  );
};
