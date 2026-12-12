import fs from "node:fs";
import path from "node:path";
import puppeteer, {
  type Browser,
  type Page,
  type ScreenshotClip,
} from "puppeteer";
import { getProjects, type Project } from "@/lib/content";
import {
  SITE_COVER_CLIP,
  SITE_COVER_SIZE,
  SITE_SHOT_SIZE,
  SITE_SHOT_VIEWPORT,
  type SiteShot,
  type SiteShotManifest,
  shotFile,
  siteShotPath,
} from "@/lib/site-shots";
import { clearOverlays, looksDark, photoProblem } from "./site-shot-page";
import {
  clearTour,
  fingerprint,
  shootTour,
  type TourLink,
  tourLinks,
} from "./site-shot-tour";

/* Photographs the landing page of every project, for the photo cards on the
   home page and the covers on /projects. Each page is shot in its light and
   dark look: a wide photo (site.webp) and a tall cover (cover-site.webp),
   with -dark versions when the site has a dark look of its own. A live
   site's other public pages and its sign-in screens are shot too
   (page-1.webp and on), for the gallery on the project's page. A project
   with no site but a public repo, and no cover of its own, gets its GitHub
   page instead. data/site-shots.json records which projects have photos.

   bun run shots:sites              every project that has a site or repo
   bun run shots:sites ryu supply   only these projects

   Cookie banners and pop-ups are closed first, and a photo that comes out
   blank or without the site's styles is thrown away. A site that is down or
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
// Time for fonts, hero animations and lazy images to settle after load
const SETTLE_MS = 3500;
// Longest wait for the network to go quiet after the page has loaded
const QUIET_MS = 10_000;
// Time for a banner or pop-up to finish closing once dismissed
const OVERLAY_SETTLE_MS = 800;
// A project's year is when it launched or last mattered, so its site can be
// a little older. A copy from long before is of the domain's earlier owner.
const ARCHIVE_YEARS_BEFORE = 2;
const ARCHIVE_LOOKUP_TRIES = 3;
// Archived copies tried, newest first, before a site goes without a photo
const ARCHIVE_COPIES_TRIED = 8;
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

const GITHUB_REPO = /^https?:\/\/(www\.)?github\.com\/[^/]+\/[^/#?]+/;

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

/** An address as a full URL: some are saved without a scheme */
function asUrl(address: string | undefined): URL | null {
  if (!address) {
    return null;
  }
  try {
    return new URL(HAS_SCHEME.test(address) ? address : `https://${address}`);
  } catch {
    return null;
  }
}

/** The page to photograph: the project's own site, else its public repo
    when it has no cover of its own. Null, with the reason, when neither. */
function pageToShoot(project: Project): { url: URL | null; skip?: string } {
  if (NOT_THE_PROJECT[project.slug]) {
    return { url: null, skip: NOT_THE_PROJECT[project.slug] };
  }
  const site = asUrl(project.url);
  if (site && !NOT_A_LANDING_PAGE.includes(bareHost(site.hostname))) {
    return { url: site };
  }
  const repo = [project.github, project.url].find(
    (address) => address && GITHUB_REPO.test(address)
  );
  if (repo && !project.originalCover) {
    return { url: new URL(repo) };
  }
  if (!site) {
    return {
      url: null,
      skip: project.url ? "address is not a URL" : "no site",
    };
  }
  return {
    url: null,
    skip: `${site.hostname} is not the project's own landing page`,
  };
}

/** Opens an address in one colour scheme and checks it is fit to photograph.
    `sameHostAs` guards against a dead domain that forwards to somebody
    else's page. */
async function openPage(
  browser: Browser,
  href: string,
  scheme: "light" | "dark",
  { timeout, sameHostAs }: { timeout: number; sameHostAs?: URL }
) {
  const page = await browser.newPage();
  await page.setUserAgent(USER_AGENT);
  await page.setViewport({ ...SITE_SHOT_VIEWPORT, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: scheme },
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  const response = await page.goto(href, {
    waitUntil: "domcontentloaded",
    timeout,
  });
  if (!response?.ok()) {
    throw new Error(`answered ${response?.status() ?? "nothing"}`);
  }
  const landed = new URL(page.url());
  if (
    sameHostAs &&
    bareHost(landed.hostname) !== bareHost(sameHostAs.hostname)
  ) {
    throw new Error(`redirects to ${landed.hostname}`);
  }
  // One stuck tracker can hold the load event for minutes, so the waits for
  // the rest of the page and for the network to go quiet are capped
  await page
    .waitForFunction(() => document.readyState === "complete", {
      timeout: QUIET_MS,
    })
    .catch(() => undefined);
  await page
    .waitForNetworkIdle({ idleTime: 500, concurrency: 2, timeout: QUIET_MS })
    .catch(() => undefined);
  await wait(SETTLE_MS);
  await clearOverlays(page);
  // Down past the cover's depth and back, so lazy images and scroll-in
  // sections below the fold are drawn before the tall photo
  await page.evaluate((y) => window.scrollTo(0, y), SITE_COVER_CLIP.height);
  await wait(OVERLAY_SETTLE_MS);
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(OVERLAY_SETTLE_MS);
  const problem = await photoProblem(page);
  if (problem) {
    throw new Error(problem);
  }
  return { page, landed };
}

/** Saves the wide photo and the tall cover of an open page */
async function savePhotos(page: Page, slug: string, dark: boolean) {
  const save = (kind: "site" | "cover", clip: ScreenshotClip) => {
    const file = path.join(ROOT, "public", shotFile(slug, kind, dark));
    fs.mkdirSync(path.dirname(file), { recursive: true });
    return page.screenshot({
      path: file as `${string}.webp`,
      type: "webp",
      quality: WEBP_QUALITY,
      captureBeyondViewport: kind === "cover",
      clip,
    });
  };
  await save("site", {
    x: 0,
    y: 0,
    ...SITE_SHOT_VIEWPORT,
    scale: SITE_SHOT_SIZE.width / SITE_SHOT_VIEWPORT.width,
  });
  await save("cover", {
    x: 0,
    y: 0,
    ...SITE_COVER_CLIP,
    scale: SITE_COVER_SIZE.width / SITE_COVER_CLIP.width,
  });
}

/** Photographs an address in its light look, then in its dark look when it
    has one. Returns where it landed and whether a dark look was saved. */
async function photograph(
  browser: Browser,
  href: string,
  slug: string,
  options: { timeout: number; sameHostAs?: URL }
) {
  const light = await openPage(browser, href, "light", options);
  let lightIsDark: boolean;
  let links: TourLink[] = [];
  let print = "";
  try {
    lightIsDark = await looksDark(light.page);
    await savePhotos(light.page, slug, false);
    links = await tourLinks(light.page);
    print = await fingerprint(light.page);
  } finally {
    await light.page.close();
  }
  for (const kind of ["site", "cover"] as const) {
    fs.rmSync(path.join(ROOT, "public", shotFile(slug, kind, true)), {
      force: true,
    });
  }
  // A site that is dark already, or that does not change, keeps one look
  const result = { landed: light.landed, links, print, dark: false };
  if (lightIsDark) {
    return result;
  }
  try {
    const dark = await openPage(browser, href, "dark", options);
    try {
      if (await looksDark(dark.page)) {
        await savePhotos(dark.page, slug, true);
        result.dark = true;
      }
    } finally {
      await dark.page.close();
    }
  } catch {
    // the light photo stands for both
  }
  return result;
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
  const src = siteShotPath(project.slug);
  const repo = GITHUB_REPO.test(url.href) || undefined;
  let liveError: string;
  try {
    const shot = await photograph(browser, url.href, project.slug, {
      timeout: LOAD_TIMEOUT_MS,
      sameHostAs: url,
    });
    const pages = repo
      ? []
      : await shootTour(browser, openPage, {
          root: ROOT,
          slug: project.slug,
          landed: shot.landed,
          links: shot.links,
          landingPrint: shot.print,
          dark: shot.dark,
        });
    return {
      src,
      url: shot.landed.href,
      capturedAt: today(),
      dark: shot.dark,
      cover: true,
      repo,
      pages: pages.length > 0 ? pages : undefined,
    };
  } catch (error) {
    liveError = message(error);
  }
  if (repo) {
    throw new Error(liveError);
  }
  const copies = await archivedCopies(project, url);
  if (copies.length === 0) {
    throw new Error(`${liveError}, and no archived copy`);
  }
  const copyErrors = new Set<string>();
  for (const copy of copies) {
    try {
      const { dark } = await photograph(browser, copy.href, project.slug, {
        timeout: ARCHIVE_TIMEOUT_MS,
      });
      // An archived copy gets no tour: its links lead out of the archive
      clearTour(ROOT, project.slug);
      return {
        src,
        url: url.href,
        capturedAt: today(),
        archived: copy.timestamp,
        dark,
        cover: true,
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

// Chrome can take a minute to start on a busy computer
const LAUNCH_TIMEOUT_MS = 180_000;
let browser: Browser | null = null;

/** The run's one browser, started again when a site crashed it */
async function theBrowser(): Promise<Browser> {
  if (!browser?.connected) {
    await browser?.close().catch(() => undefined);
    browser = await puppeteer.launch({
      headless: true,
      timeout: LAUNCH_TIMEOUT_MS,
      args: ["--no-sandbox"],
    });
  }
  return browser;
}

/** Photographs one project and records the outcome in the manifest */
async function shootProject(project: Project, manifest: SiteShotManifest) {
  const { slug } = project;
  const { url, skip } = pageToShoot(project);
  if (!url) {
    delete manifest.shots[slug];
    delete manifest.skipped[slug];
    if (project.url) {
      manifest.skipped[slug] = skip ?? "";
    }
    console.log(`skip  ${slug}: ${skip}`);
    return;
  }
  try {
    const shot = await capture(await theBrowser(), project, url);
    manifest.shots[slug] = shot;
    delete manifest.skipped[slug];
    console.log(
      shot.archived
        ? `shot  ${slug}: archived copy of ${shot.url} from ${shot.archived.slice(0, 4)}`
        : `shot  ${slug}: ${shot.url}`
    );
  } catch (error) {
    if (manifest.shots[slug]) {
      console.warn(`keep  ${slug}: ${message(error)}, kept its old photo`);
    } else {
      manifest.skipped[slug] = message(error);
      console.warn(`fail  ${slug}: ${message(error)}`);
    }
  }
}

async function main() {
  const only = new Set(process.argv.slice(2));
  const projects = await getProjects();
  const unknown = [...only].filter((s) => !projects.some((p) => p.slug === s));
  if (unknown.length > 0) {
    throw new Error(`Not a project: ${unknown.join(", ")}`);
  }

  const manifest: SiteShotManifest = JSON.parse(
    fs.readFileSync(MANIFEST, "utf8")
  );
  const keepAlive = setInterval(() => undefined, KEEP_ALIVE_MS);
  try {
    for (const project of projects) {
      if (only.size === 0 || only.has(project.slug)) {
        await shootProject(project, manifest);
        saveManifest(manifest);
      }
    }
  } finally {
    clearInterval(keepAlive);
    await browser?.close().catch(() => undefined);
  }
  console.log(
    `${Object.keys(manifest.shots).length} photos, ${Object.keys(manifest.skipped).length} sites without one. Look at the new photos before committing.`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
