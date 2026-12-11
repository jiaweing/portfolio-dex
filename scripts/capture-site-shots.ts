import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import puppeteer, { type Browser } from "puppeteer";
import { isVenture } from "@/components/projects/project-list";
import { getProjects, type Project } from "@/lib/content";
import {
  SITE_SHOT_SIZE,
  SITE_SHOT_VIEWPORT,
  type SiteShot,
  type SiteShotManifest,
  type SiteShotScheme,
  siteShotPath,
} from "@/lib/site-shots";
import {
  clearOverlays,
  photoProblem,
  photosApart,
  untilCalm,
} from "./site-shot-page";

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
   the project's icon in the frame. Puppeteer uses its own Chrome, or the one in
   PUPPETEER_EXECUTABLE_PATH. */

const ROOT = process.cwd();
const MANIFEST = path.join(ROOT, "data", "site-shots.json");
const WEBP_QUALITY = 80;
const LOAD_TIMEOUT_MS = 45_000;
// The Wayback Machine is slow, and its pages pull every asset through it
const ARCHIVE_TIMEOUT_MS = 120_000;
// Time for fonts, entrance animations and lazy images after load. The page
// is then watched until it comes to rest (untilCalm).
const SETTLE_MS = 2500;
// Time for a banner or pop-up to finish closing once dismissed
const OVERLAY_SETTLE_MS = 800;
// A project's year is when it launched or last mattered, so its site can be
// a little older. A copy from long before is of the domain's earlier owner.
const ARCHIVE_YEARS_BEFORE = 2;
const ARCHIVE_LOOKUP_TRIES = 3;
// Archived copies tried, newest first, before a site goes without a photo
const ARCHIVE_COPIES_TRIED = 8;
// Photos of one page closer than this (see photosApart) show the same
// colours. A light and a dark scheme come out several times further apart;
// a hero or a game lobby that moved between two photos stays well under.
const SAME_COLOURS = 0.2;
// Where a toggle built on next-themes, and most hand-made ones, keep the
// visitor's choice
const STORED_THEME_KEY = "theme";
const NOT_MODIFIED = 304;
// Some sites turn away a browser that says it is headless
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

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

const WWW = /^www\./;
const HAS_SCHEME = /^https?:\/\//;
const YEAR = /^\d{4}$/;
const WAYBACK_TIME = /^\d{14}$/;
// Bun can quit mid-run once the browser's socket is all that is left to wait
// on, so a timer holds the run open until it is done
const KEEP_ALIVE_MS = 10_000;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const bareHost = (hostname: string) => hostname.replace(WWW, "");
const today = () => new Date().toISOString().slice(0, 10);
const message = (error: unknown) =>
  (error instanceof Error ? error.message : String(error)).split("\n")[0];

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

interface PhotoOptions {
  timeout: number;
  /** Guards against a dead domain that forwards to somebody else's page */
  sameHostAs?: URL;
  scheme: SiteShotScheme;
  /** Also ask for the scheme through the theme the site's own toggle
      stores, for a site that does not follow the system setting */
  viaToggle?: boolean;
  /** The words the page's other photo shows, to rest on the same ones */
  sameWordsAs?: string;
}

/** Opens an address in one colour scheme and saves a photo of the top of
    the page. Returns where the page landed and the words in the photo. */
async function photograph(
  browser: Browser,
  href: string,
  file: string,
  { timeout, sameHostAs, scheme, viaToggle, sameWordsAs }: PhotoOptions
) {
  const page = await browser.newPage();
  try {
    await page.setUserAgent(USER_AGENT);
    await page.setViewport({ ...SITE_SHOT_VIEWPORT, deviceScaleFactor: 1 });
    await page.emulateMediaFeatures([
      { name: "prefers-color-scheme", value: scheme },
      { name: "prefers-reduced-motion", value: "reduce" },
    ]);
    if (viaToggle) {
      await page.evaluateOnNewDocument(
        (key, theme) => {
          try {
            localStorage.setItem(key, theme);
          } catch {
            // Storage is closed to this page: it keeps its own colours
          }
        },
        STORED_THEME_KEY,
        scheme
      );
    }
    const response = await page.goto(href, {
      waitUntil: "networkidle2",
      timeout,
    });
    // The second photo of a page can be answered from the browser's cache
    if (!(response?.ok() || response?.status() === NOT_MODIFIED)) {
      throw new Error(`answered ${response?.status() ?? "nothing"}`);
    }
    const landed = new URL(page.url());
    if (
      sameHostAs &&
      bareHost(landed.hostname) !== bareHost(sameHostAs.hostname)
    ) {
      throw new Error(`redirects to ${landed.hostname}`);
    }
    await wait(SETTLE_MS);
    await clearOverlays(page);
    await wait(OVERLAY_SETTLE_MS);
    const problem = await photoProblem(page);
    if (problem) {
      throw new Error(problem);
    }
    // Last, so the photo is taken the moment the page holds still
    const { isCalm, words } = await untilCalm(page, sameWordsAs);
    if (!isCalm) {
      console.warn(`      ${href} never came to rest (${scheme})`);
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    await page.screenshot({
      path: file as `${string}.webp`,
      type: "webp",
      quality: WEBP_QUALITY,
      clip: {
        x: 0,
        y: 0,
        ...SITE_SHOT_VIEWPORT,
        scale: SITE_SHOT_SIZE.width / SITE_SHOT_VIEWPORT.width,
      },
    });
    return { landed: landed.href, words };
  } finally {
    await page.close();
  }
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

const publicFile = (src: string) => path.join(ROOT, "public", src);

/** Photographs an address in its light and its dark colours, to the given
    files. Returns where the page landed and whether the dark photo differs
    from the light one. Throws when the light photo cannot be taken. */
async function photographPair(
  browser: Browser,
  href: string,
  files: Record<SiteShotScheme, string>,
  options: Omit<PhotoOptions, "scheme">
) {
  const { landed, words } = await photograph(browser, href, files.light, {
    ...options,
    scheme: "light",
  });
  try {
    await photograph(browser, href, files.dark, {
      ...options,
      scheme: "dark",
      sameWordsAs: words,
    });
  } catch (error) {
    console.warn(`      no dark photo: ${message(error)}`);
    return { landed, hasDark: false };
  }
  const apart = await photosApart(browser, files.light, files.dark);
  console.log(`      light and dark photos are ${apart.toFixed(3)} apart`);
  return { landed, hasDark: apart > SAME_COLOURS };
}

/** Photographs an address in both colour schemes into the project's
    folder, and says where the page landed and whether it has dark colours
    of its own. A site that ignores the system setting is asked once more
    through its own toggle; the photos of that second try are kept only when
    they do come out in two schemes. */
async function photographSchemes(
  browser: Browser,
  slug: string,
  href: string,
  options: Omit<PhotoOptions, "scheme" | "viaToggle"> & { askToggle: boolean }
) {
  const { askToggle, ...photo } = options;
  const files = {
    light: publicFile(siteShotPath(slug, "light")),
    dark: publicFile(siteShotPath(slug, "dark")),
  };
  const first = await photographPair(browser, href, files, photo);
  if (first.hasDark) {
    return first;
  }
  if (askToggle) {
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "site-shots-"));
    const tries = {
      light: path.join(scratch, "light.webp"),
      dark: path.join(scratch, "dark.webp"),
    };
    try {
      const second = await photographPair(browser, href, tries, {
        ...photo,
        viaToggle: true,
      });
      if (second.hasDark) {
        fs.copyFileSync(tries.light, files.light);
        fs.copyFileSync(tries.dark, files.dark);
        return second;
      }
    } catch (error) {
      console.warn(`      asking the site's toggle failed: ${message(error)}`);
    } finally {
      fs.rmSync(scratch, { recursive: true, force: true });
    }
  }
  fs.rmSync(files.dark, { force: true });
  return { landed: first.landed, hasDark: false };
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
  const dark = (hasDark: boolean) =>
    hasDark ? { dark: siteShotPath(slug, "dark") } : {};
  let liveError: string;
  try {
    const { landed, hasDark } = await photographSchemes(
      browser,
      slug,
      url.href,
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
      const { hasDark } = await photographSchemes(browser, slug, copy.href, {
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

const sorted = <T>(record: Record<string, T>) =>
  Object.fromEntries(
    Object.entries(record).sort(([a], [b]) => a.localeCompare(b))
  );

/** Saves the manifest, so a run that stops part way keeps what it took */
function saveManifest(manifest: SiteShotManifest) {
  fs.writeFileSync(
    MANIFEST,
    `${JSON.stringify({ shots: sorted(manifest.shots), skipped: sorted(manifest.skipped) }, null, 2)}\n`
  );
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
    manifest.shots[slug] = shot;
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

  const manifest: SiteShotManifest = JSON.parse(
    fs.readFileSync(MANIFEST, "utf8")
  );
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
