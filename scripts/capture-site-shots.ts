import puppeteer, { type Browser } from "puppeteer";
import { isVenture } from "@/components/projects/project-list";
import { getProjects, type Project } from "@/lib/content";
import {
  type SiteShot,
  type SiteShotManifest,
  siteShotPath,
} from "@/lib/site-shots";
import {
  bareHost,
  LOAD_TIMEOUT_MS,
  message,
  photographSchemes,
  readManifest,
  saveManifest,
  today,
  wait,
} from "./site-shot-photo";

/* Photographs the landing page of every venture for the photo cards on the
   home page, in its light and in its dark colours. The photos go to
   public/content/projects/<slug>/site.webp and site-dark.webp, and
   data/site-shots.json records which projects have them.

   bun run shots:sites              every venture that has a site
   bun run shots:sites ryu supply   only these projects

   A site is asked for each colour scheme the way a visitor's system asks,
   and when that changes nothing, through the theme its own toggle stores. A
   site that still looks the same has one colour scheme: it keeps one photo,
   which the card shows in both themes.

   Cookie banners and pop-ups are closed first, a page with a moving hero is
   photographed once it comes to rest, and a photo that comes out blank or
   without the site's styles is thrown away. A site that is down or
   gone is photographed from the good Wayback Machine copy nearest the
   project's year. When there is no copy either, the project
   keeps the photo it already has, or goes without one: its card then shows
   the project's icon in the frame. The covers on /projects and the photos of
   a site's other pages come from scripts/site-shot-covers.ts. Puppeteer uses
   its own Chrome, or the one in PUPPETEER_EXECUTABLE_PATH. */

// The Wayback Machine is slow, and its pages pull every asset through it
const ARCHIVE_TIMEOUT_MS = 120_000;
// A project's year is when it launched or last mattered, so its site can be
// a little older. A copy from long before is of the domain's earlier owner.
const ARCHIVE_YEARS_BEFORE = 2;
const ARCHIVE_LOOKUP_TRIES = 3;
// Archived copies tried, newest first, before a site goes without a photo
const ARCHIVE_COPIES_TRIED = 8;

// Addresses on these hosts are an invite, a form or a repo, not the
// project's own landing page
const NOT_A_LANDING_PAGE = [
  "discord.com",
  "discord.gg",
  "tally.so",
  "github.com",
  "gamebanana.com",
];

// Projects whose site or archived copy loads but does not show the project,
// checked by eye after a run. They are never photographed.
const NOT_THE_PROJECT: Record<string, string> = {};

const HAS_SCHEME = /^https?:\/\//;
const YEAR = /^\d{4}$/;
const WAYBACK_TIME = /^\d{14}$/;
// Bun can quit mid-run once the browser's socket is all that is left to wait
// on, so a timer holds the run open until it is done
const KEEP_ALIVE_MS = 10_000;

/** The project's address as a full URL: some are saved without a scheme */
function siteUrl(project: Project): URL | null {
  if (!project.url) {
    return null;
  }
  try {
    return new URL(
      HAS_SCHEME.test(project.url) ? project.url : `https://${project.url}`
    );
  } catch {
    return null;
  }
}

/** Why a project is not photographed at all, or null when it should be */
function skipReason(project: Project, url: URL | null): string | null {
  if (NOT_THE_PROJECT[project.slug]) {
    return NOT_THE_PROJECT[project.slug];
  }
  if (!url) {
    return project.url ? "address is not a URL" : "no site";
  }
  if (NOT_A_LANDING_PAGE.includes(bareHost(url.hostname))) {
    return `${url.hostname} is not the project's own landing page`;
  }
  return null;
}

/** Asks the Wayback Machine for the times it has a good copy of an address,
    one per month. The lookup often times out, so it is tried a few times. */
async function waybackTimes(query: URLSearchParams): Promise<string[]> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(
        `https://web.archive.org/cdx/search/cdx?${query}`
      );
      if (res.ok) {
        return (await res.text())
          .split("\n")
          .filter((t) => WAYBACK_TIME.test(t));
      }
    } catch {
      // fall through to the next try
    }
    if (attempt === ARCHIVE_LOOKUP_TRIES) {
      return [];
    }
    await wait(2000 * attempt);
  }
}

/** Wayback Machine copies of a site, nearest to the middle of the project's
    year first (newest first when it has no year), from no earlier than a
    little before that year: an older copy is of the domain's earlier owner. */
async function archivedCopies(project: Project, url: URL) {
  const year = YEAR.test(project.year) ? Number(project.year) : null;
  const query = new URLSearchParams({
    url: url.hostname + url.pathname,
    filter: "statuscode:200",
    collapse: "timestamp:6",
    fl: "timestamp",
  });
  if (year) {
    query.set("from", String(year - ARCHIVE_YEARS_BEFORE));
  }
  const times = (await waybackTimes(query)).reverse();
  if (year) {
    const middle = Date.UTC(year, 6, 1);
    const at = (t: string) =>
      Date.UTC(Number(t.slice(0, 4)), Number(t.slice(4, 6)) - 1, 1);
    times.sort((a, b) => Math.abs(at(a) - middle) - Math.abs(at(b) - middle));
  }
  // "if_" asks for the page alone, without the Wayback Machine's toolbar
  return times.slice(0, ARCHIVE_COPIES_TRIED).map((timestamp) => ({
    timestamp,
    href: `https://web.archive.org/web/${timestamp}if_/${url.href}`,
  }));
}

/** Photographs a project's landing page: the live site, else its archived
    copy. Throws with both reasons when neither can be photographed. */
async function capture(
  browser: Browser,
  project: Project,
  url: URL
): Promise<SiteShot> {
  const { slug } = project;
  const src = siteShotPath(slug, "light");
  const paths = { light: src, dark: siteShotPath(slug, "dark") };
  const dark = (hasDark: boolean) => (hasDark ? { dark: paths.dark } : {});
  let liveError: string;
  try {
    const { landed, hasDark } = await photographSchemes(
      browser,
      url.href,
      paths,
      { timeout: LOAD_TIMEOUT_MS, sameHostAs: url, askToggle: true }
    );
    return { src, ...dark(hasDark), url: landed, capturedAt: today() };
  } catch (error) {
    liveError = message(error);
  }
  const copies = await archivedCopies(project, url);
  if (copies.length === 0) {
    throw new Error(`${liveError}, and no archived copy`);
  }
  const copyErrors = new Set<string>();
  for (const copy of copies) {
    try {
      // An archived page keeps no stored theme worth asking for, and each
      // load through the Wayback Machine is slow
      const { hasDark } = await photographSchemes(browser, copy.href, paths, {
        timeout: ARCHIVE_TIMEOUT_MS,
        askToggle: false,
      });
      return {
        src,
        ...dark(hasDark),
        url: url.href,
        capturedAt: today(),
        archived: copy.timestamp,
      };
    } catch (error) {
      copyErrors.add(message(error));
    }
  }
  throw new Error(
    `${liveError}, and its ${copies.length} archived copies: ${[...copyErrors].join("; ")}`
  );
}

/** A new landing page photo, with the cover and the other pages that
    scripts/site-shot-covers.ts took for the project before */
function withCovers(shot: SiteShot, old: SiteShot | undefined): SiteShot {
  if (!(old?.cover || old?.pages)) {
    return shot;
  }
  const { cover, pages, coversAt = old.capturedAt } = old;
  // A cover that is the landing page photo itself follows the new one
  const coverDark = cover === shot.src ? shot.dark : old.coverDark;
  return { ...shot, cover, coverDark, pages, coversAt };
}

/** Photographs one venture in a browser of its own, so one site's hang or
    crash cannot spoil the next, and records the outcome in the manifest */
async function shootVenture(project: Project, manifest: SiteShotManifest) {
  const { slug } = project;
  const url = siteUrl(project);
  const skip = skipReason(project, url);
  if (skip || !url) {
    delete manifest.shots[slug];
    delete manifest.skipped[slug];
    if (project.url) {
      manifest.skipped[slug] = skip ?? "";
    }
    console.log(`skip  ${slug}: ${skip}`);
    return;
  }
  const browser = await puppeteer.launch({ headless: true });
  try {
    const shot = await capture(browser, project, url);
    manifest.shots[slug] = withCovers(shot, manifest.shots[slug]);
    delete manifest.skipped[slug];
    const schemes = shot.dark ? "light and dark" : "one colour scheme";
    console.log(
      shot.archived
        ? `shot  ${slug}: archived copy of ${shot.url} from ${shot.archived.slice(0, 4)}, ${schemes}`
        : `shot  ${slug}: ${shot.url}, ${schemes}`
    );
  } catch (error) {
    if (manifest.shots[slug]) {
      console.warn(`keep  ${slug}: ${message(error)}, kept its old photo`);
    } else {
      manifest.skipped[slug] = message(error);
      console.warn(`fail  ${slug}: ${message(error)}`);
    }
  } finally {
    await browser.close().catch(() => undefined);
  }
}

async function main() {
  const only = new Set(process.argv.slice(2));
  const ventures = (await getProjects()).filter(isVenture);
  const unknown = [...only].filter((s) => !ventures.some((p) => p.slug === s));
  if (unknown.length > 0) {
    throw new Error(`Not a venture: ${unknown.join(", ")}`);
  }

  const manifest = readManifest();
  const keepAlive = setInterval(() => undefined, KEEP_ALIVE_MS);
  try {
    for (const project of ventures) {
      if (only.size === 0 || only.has(project.slug)) {
        await shootVenture(project, manifest);
        saveManifest(manifest);
      }
    }
  } finally {
    clearInterval(keepAlive);
  }
  console.log(
    `${Object.keys(manifest.shots).length} photos, ${Object.keys(manifest.skipped).length} sites without one. Look at the new photos before committing.`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
