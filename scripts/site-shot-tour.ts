import fs from "node:fs";
import path from "node:path";
import type { Browser, Page } from "puppeteer";
import {
  SITE_SHOT_SIZE,
  SITE_SHOT_VIEWPORT,
  type SitePage,
  tourFile,
} from "@/lib/site-shots";
import { looksDark } from "./site-shot-page";

/* The tour for scripts/capture-site-shots.ts: after a live site's landing
   page is photographed, its other public pages (the ones its header and
   footer link to) and its sign-in and sign-up screens are photographed too,
   for the gallery on the project's own page. Signed-out screens only: the
   tour never signs in. */

/** Most pages photographed per project, beside the landing page */
export const MAX_TOUR_PAGES = 6;
const MAX_AUTH_PAGES = 2;
// Most addresses opened per tour, so a site full of look-alike pages ends
const MAX_TOUR_TRIES = 14;
// Deeper addresses are single posts or docs pages, not the site's sections
const MAX_PATH_DEPTH = 3;

// Addresses tried for a sign-in or sign-up screen when no link names one
const AUTH_PATHS = ["/login", "/sign-in", "/signin", "/signup", "/sign-up"];

// Link words of a sign-in, sign-up or open-the-app button. These may point
// to the app's own subdomain, such as app.example.com
const AUTH_LINK =
  /^(log ?in|sign ?in|sign ?up|get started|register|create (an )?account|open (the )?app|launch app|go to app|dashboard|try (it )?(for )?free|start (for )?free)\b/i;

// Pages that add nothing to a gallery
const DULL_PATH =
  /\/(privacy|terms|tos|legal|cookie|imprint|impressum|security|status|sitemap|rss|feed|cdn-cgi|returns|refund|shipping|disclaimer)[^/]*(\/|$)|\.(pdf|zip|png|jpe?g|gif|svg|webp|xml|json|txt|dmg|exe|msi)$/i;

// Pages behind a shop or a form that only show an empty state signed out
const DULL_STEP = /\/(cart|checkout|search|account|orders?|order-[^/]*)(\/|$)/i;

// A language or currency folder, such as /en or /en-usd: the same page again
const LOCALE =
  /^\/(en|fr|de|es|it|ja|zh|ko|pt|nl|ru|id|ms|th|vi)(-[a-z]{2,4})?(?=\/|$)/i;

// Pages this alike in their words are one page, such as a landing page
// with prices in another currency
const SAME_WORDS = 0.8;

/** A page found on the landing page that the tour may photograph */
export interface TourLink {
  href: string;
  label: string;
  /** Its words name a sign-in, sign-up or open-the-app button */
  auth: boolean;
}

/** What one open page reads like, to tell a new page from the landing page
    served again under another address */
export function fingerprint(page: Page): Promise<string> {
  return page.evaluate(() =>
    (document.body?.innerText ?? "").replace(/\s+/g, " ").trim().slice(0, 1500)
  );
}

/** The links on an open landing page worth a look: its header and nav
    first, then the rest of the page, then its footer */
export function tourLinks(page: Page): Promise<TourLink[]> {
  return page.evaluate((authSource) => {
    const auth = new RegExp(authSource, "i");
    const rank = (a: Element) => {
      if (a.closest("header, nav")) {
        return 0;
      }
      return a.closest("footer") ? 2 : 1;
    };
    return [...document.querySelectorAll<HTMLAnchorElement>("a[href]")]
      .map((a, order) => {
        const label = (a.innerText || a.getAttribute("aria-label") || "")
          .replace(/\s+/g, " ")
          .trim();
        return {
          href: a.href,
          label,
          auth: auth.test(label),
          rank: rank(a),
          order,
        };
      })
      .sort((a, b) => a.rank - b.rank || a.order - b.order)
      .map(({ href, label, auth: isAuth }) => ({ href, label, auth: isAuth }));
  }, AUTH_LINK.source);
}

/** Whether the open page is a sign-in or sign-up screen: a password box,
    a sign-in-with button, or an email box on a page named for signing in.
    An email box alone is a contact or newsletter form. */
function isAuthScreen(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    if (document.querySelector("input[type=password]")) {
      return true;
    }
    const words = document.body?.innerText ?? "";
    if (
      /continue with (google|github|apple|discord|steam)|(sign|log) ?in with/i.test(
        words
      )
    ) {
      return true;
    }
    const email = document.querySelector(
      "input[type=email], input[autocomplete*=username], input[name*=email i]"
    );
    const named =
      /log ?in|sign ?in|sign ?up|register|auth|create (an )?account/i;
    const heading = document.querySelector("h1, h2")?.textContent ?? "";
    return (
      Boolean(email) && (named.test(location.pathname) || named.test(heading))
    );
  });
}

const wordsOf = (print: string) =>
  new Set(print.toLowerCase().match(/[a-z]{3,}/g) ?? []);

/** Whether two pages share most of their words */
function alike(a: Set<string>, b: Set<string>) {
  if (a.size === 0 || b.size === 0) {
    return a.size === b.size;
  }
  let shared = 0;
  for (const word of a) {
    if (b.has(word)) {
      shared++;
    }
  }
  return shared / Math.max(a.size, b.size) >= SAME_WORDS;
}

const bare = (host: string) => host.replace(/^www\./, "");
// example.com for app.example.com: enough for the hosts these sites use
const baseDomain = (host: string) => bare(host).split(".").slice(-2).join(".");
const pageKey = (url: URL) =>
  `${bare(url.hostname)}${url.pathname.replace(LOCALE, "").replace(/\/+$/, "") || "/"}`;

/** The addresses to try, in order: the site's own sections, then its sign-in
    screens, found by link or by the usual addresses */
export function tourCandidates(landed: URL, links: TourLink[]) {
  const seen = new Set([pageKey(landed)]);
  const sections: TourLink[] = [];
  const auth: TourLink[] = [];
  for (const link of links) {
    let url: URL;
    try {
      url = new URL(link.href);
    } catch {
      continue;
    }
    url.hash = "";
    const sameSite = bare(url.hostname) === bare(landed.hostname);
    const appSite =
      link.auth && baseDomain(url.hostname) === baseDomain(landed.hostname);
    const depth = url.pathname.split("/").filter(Boolean).length;
    if (
      !(url.protocol.startsWith("http") && (sameSite || appSite)) ||
      DULL_PATH.test(url.pathname) ||
      (!link.auth && DULL_STEP.test(url.pathname)) ||
      depth > MAX_PATH_DEPTH ||
      seen.has(pageKey(url))
    ) {
      continue;
    }
    seen.add(pageKey(url));
    (link.auth ? auth : sections).push({ ...link, href: url.href });
  }
  if (auth.length === 0) {
    for (const authPath of AUTH_PATHS) {
      auth.push({
        href: new URL(authPath, landed.origin).href,
        label: "",
        auth: true,
      });
    }
  }
  return { sections, auth };
}

/** Saves the wide photo of an open page */
function saveWide(page: Page, file: string) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return page.screenshot({
    path: file as `${string}.webp`,
    type: "webp",
    quality: 80,
    clip: {
      x: 0,
      y: 0,
      ...SITE_SHOT_VIEWPORT,
      scale: SITE_SHOT_SIZE.width / SITE_SHOT_VIEWPORT.width,
    },
  });
}

type OpenPage = (
  browser: Browser,
  href: string,
  scheme: "light" | "dark",
  options: { timeout: number }
) => Promise<{ page: Page; landed: URL }>;

const TOUR_TIMEOUT_MS = 30_000;

/** Removes the tour photos of a project, before a new tour */
export function clearTour(root: string, slug: string) {
  const dir = path.join(root, "public", "content", "projects", slug);
  if (!fs.existsSync(dir)) {
    return;
  }
  for (const file of fs.readdirSync(dir)) {
    if (/^page-\d+(-dark)?\.webp$/.test(file)) {
      fs.rmSync(path.join(dir, file));
    }
  }
}

/** Photographs the other public pages and the sign-in screens of a live
    site, in light, and in dark when the site has a dark look */
export async function shootTour(
  browser: Browser,
  openPage: OpenPage,
  {
    root,
    slug,
    landed,
    links,
    landingPrint,
    dark,
  }: {
    root: string;
    slug: string;
    landed: URL;
    links: TourLink[];
    landingPrint: string;
    dark: boolean;
  }
): Promise<SitePage[]> {
  clearTour(root, slug);
  const { sections, auth } = tourCandidates(landed, links);
  const seenWords = [wordsOf(landingPrint)];
  const keys = new Set([pageKey(landed)]);
  const pages: SitePage[] = [];
  let authCount = 0;
  const wantAuth = () => authCount < MAX_AUTH_PAGES;
  // Sign-in screens first in line, so a site with many sections still
  // shows how to get in
  const queue = [...auth.slice(0, 3), ...sections];
  for (const link of queue.slice(0, MAX_TOUR_TRIES)) {
    if (pages.length >= MAX_TOUR_PAGES) {
      break;
    }
    if (link.auth && !wantAuth()) {
      continue;
    }
    const index = pages.length + 1;
    let opened: { page: Page; landed: URL };
    try {
      opened = await openPage(browser, link.href, "light", {
        timeout: TOUR_TIMEOUT_MS,
      });
    } catch {
      continue;
    }
    let entry: SitePage | null = null;
    try {
      const key = pageKey(opened.landed);
      const words = wordsOf(await fingerprint(opened.page));
      const authScreen = await isAuthScreen(opened.page);
      const offSite =
        baseDomain(opened.landed.hostname) !== baseDomain(landed.hostname);
      // An address that only serves the landing page again, a link that
      // was not a sign-in screen after all, or a page seen already
      if (
        keys.has(key) ||
        seenWords.some((seen) => alike(seen, words)) ||
        (link.auth && !authScreen && link.label === "") ||
        (offSite && !authScreen)
      ) {
        continue;
      }
      keys.add(key);
      seenWords.push(words);
      const title = await opened.page.title();
      await saveWide(
        opened.page,
        path.join(root, "public", tourFile(slug, index, false))
      );
      entry = {
        src: tourFile(slug, index, false),
        url: opened.landed.href,
        label: link.label || title || opened.landed.pathname,
        auth: authScreen || undefined,
      };
      if (authScreen) {
        authCount++;
      }
    } catch {
      entry = null;
    } finally {
      await opened.page.close();
    }
    if (entry && dark) {
      try {
        const darkPage = await openPage(browser, entry.url, "dark", {
          timeout: TOUR_TIMEOUT_MS,
        });
        try {
          if (await looksDark(darkPage.page)) {
            await saveWide(
              darkPage.page,
              path.join(root, "public", tourFile(slug, index, true))
            );
            entry.dark = true;
          }
        } finally {
          await darkPage.page.close();
        }
      } catch {
        // the light photo stands for both
      }
    }
    if (entry) {
      pages.push(entry);
      console.log(
        `  page ${slug}: ${entry.url}${entry.auth ? " (sign-in)" : ""}`
      );
    }
  }
  return pages;
}
