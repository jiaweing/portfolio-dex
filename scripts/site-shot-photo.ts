import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Browser, Page } from "puppeteer";
import {
  SITE_COVER_CLIP,
  SITE_COVER_SIZE,
  SITE_SHOT_SIZE,
  SITE_SHOT_VIEWPORT,
  type SiteShotManifest,
  type SiteShotScheme,
} from "@/lib/site-shots";
import {
  clearOverlays,
  photoProblem,
  photosApart,
  untilCalm,
} from "./site-shot-page";

/* Takes the photos for scripts/capture-site-shots.ts (landing pages) and
   scripts/site-shot-covers.ts (covers and other pages), and reads and saves
   the manifest both write. */

const ROOT = process.cwd();
const MANIFEST = path.join(ROOT, "data", "site-shots.json");
const WEBP_QUALITY = 80;
/** Longest wait for a live page to load */
export const LOAD_TIMEOUT_MS = 45_000;
// Time for fonts, entrance animations and lazy images after load. The page
// is then watched until it comes to rest (untilCalm).
const SETTLE_MS = 2500;
// Time for a banner or pop-up to finish closing once dismissed
const OVERLAY_SETTLE_MS = 800;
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

const WWW = /^www\./;

export const today = () => new Date().toISOString().slice(0, 10);
export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const bareHost = (hostname: string) => hostname.replace(WWW, "");
export const message = (error: unknown) =>
  (error instanceof Error ? error.message : String(error)).split("\n")[0];

const publicFile = (src: string) => path.join(ROOT, "public", src);

/** The wide photo of the top of a page, or the tall one for a cover */
const SHAPES = {
  wide: { clip: SITE_SHOT_VIEWPORT, size: SITE_SHOT_SIZE },
  tall: { clip: SITE_COVER_CLIP, size: SITE_COVER_SIZE },
} as const;

interface PhotoOptions {
  timeout: number;
  /** Wide unless said otherwise */
  shape?: keyof typeof SHAPES;
  /** Guards against a dead domain that forwards to somebody else's page */
  sameHostAs?: URL;
  scheme: SiteShotScheme;
  /** Also ask for the scheme through the theme the site's own toggle
      stores, for a site that does not follow the system setting */
  viaToggle?: boolean;
  /** The words the page's other photo shows, to rest on the same ones */
  sameWordsAs?: string;
}

/** Scrolls past the depth of a tall photo and back, so lazy images and
    sections that appear on scroll are drawn before it is taken */
async function drawBelowFold(page: Page) {
  await page.evaluate((y) => window.scrollTo(0, y), SITE_COVER_CLIP.height);
  await wait(OVERLAY_SETTLE_MS);
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(OVERLAY_SETTLE_MS);
}

/** Opens an address in one colour scheme and saves a photo of the top of
    the page. Returns where the page landed and the words in the photo. */
async function photograph(
  browser: Browser,
  href: string,
  file: string,
  {
    timeout,
    shape = "wide",
    sameHostAs,
    scheme,
    viaToggle,
    sameWordsAs,
  }: PhotoOptions
) {
  const { clip, size } = SHAPES[shape];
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
    if (shape === "tall") {
      await drawBelowFold(page);
    }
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
      captureBeyondViewport: shape === "tall",
      clip: { x: 0, y: 0, ...clip, scale: size.width / clip.width },
    });
    return { landed: landed.href, words };
  } finally {
    await page.close();
  }
}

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

/** Photographs an address in both colour schemes into the given files (paths
    under /public), and says where the page landed and whether it has dark
    colours of its own. A site that ignores the system setting is asked once more
    through its own toggle; the photos of that second try are kept only when
    they do come out in two schemes. */
export async function photographSchemes(
  browser: Browser,
  href: string,
  paths: Record<SiteShotScheme, string>,
  options: Omit<PhotoOptions, "scheme" | "viaToggle"> & { askToggle: boolean }
) {
  const { askToggle, ...photo } = options;
  const files = {
    light: publicFile(paths.light),
    dark: publicFile(paths.dark),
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

const sorted = <T>(record: Record<string, T>) =>
  Object.fromEntries(
    Object.entries(record).sort(([a], [b]) => a.localeCompare(b))
  );

export const readManifest = (): SiteShotManifest =>
  JSON.parse(fs.readFileSync(MANIFEST, "utf8"));

/** Saves the manifest, so a run that stops part way keeps what it took */
export function saveManifest(manifest: SiteShotManifest) {
  fs.writeFileSync(
    MANIFEST,
    `${JSON.stringify({ shots: sorted(manifest.shots), skipped: sorted(manifest.skipped) }, null, 2)}\n`
  );
}
