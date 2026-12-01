import fs from "node:fs";
import path from "node:path";
import puppeteer, { type Browser } from "puppeteer";
import { isVenture } from "@/components/projects/project-list";
import { getProjects, type Project } from "@/lib/content";
import {
  SITE_SHOT_SIZE,
  SITE_SHOT_VIEWPORT,
  type SiteShot,
  type SiteShotManifest,
  siteShotPath,
} from "@/lib/site-shots";
import { clearOverlays, photoProblem } from "./site-shot-page";

/* Photographs the landing page of every venture for the photo cards on the
   home page. Each photo goes to public/content/projects/<slug>/site.webp and
   data/site-shots.json records which projects have one.

   bun run shots:sites              every venture that has a site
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

/** Opens an address and saves a photo of the top of the page. `sameHostAs`
    guards against a dead domain that forwards to somebody else's page. */
async function photograph(
  browser: Browser,
  href: string,
  file: string,
  { timeout, sameHostAs }: { timeout: number; sameHostAs?: URL }
) {
  const page = await browser.newPage();
  try {
    await page.setUserAgent(USER_AGENT);
    await page.setViewport({ ...SITE_SHOT_VIEWPORT, deviceScaleFactor: 1 });
    await page.emulateMediaFeatures([
      { name: "prefers-color-scheme", value: "light" },
      { name: "prefers-reduced-motion", value: "reduce" },
    ]);
    const response = await page.goto(href, {
      waitUntil: "networkidle2",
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
    await wait(SETTLE_MS);
    await clearOverlays(page);
    await wait(OVERLAY_SETTLE_MS);
    const problem = await photoProblem(page);
    if (problem) {
      throw new Error(problem);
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
    return landed.href;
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

/** Photographs a project's landing page: the live site, else its archived
    copy. Throws with both reasons when neither can be photographed. */
async function capture(
  browser: Browser,
  project: Project,
  url: URL
): Promise<SiteShot> {
  const src = siteShotPath(project.slug);
  const file = path.join(ROOT, "public", src);
  let liveError: string;
  try {
    const landed = await photograph(browser, url.href, file, {
      timeout: LOAD_TIMEOUT_MS,
      sameHostAs: url,
    });
    return { src, url: landed, capturedAt: today() };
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
      await photograph(browser, copy.href, file, {
        timeout: ARCHIVE_TIMEOUT_MS,
      });
      return {
        src,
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
