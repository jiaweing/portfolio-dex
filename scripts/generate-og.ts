import { type ChildProcess, spawn } from "child_process";
import fs from "fs";
import path from "path";
import puppeteer, { type Browser, type Page } from "puppeteer";
import { getBlogPosts, getPages, getProjects } from "@/lib/content";
import { ogImageName } from "@/lib/metadata";
import { currentSeason } from "@/lib/seasons";
import { WRAPPED_BAR_KEY } from "@/lib/wrapped-bar";

const PORT = 3456;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || `http://localhost:${PORT}`;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Saved by components/open-source-toast.tsx once a visitor has seen its note
const OPEN_SOURCE_TOAST_KEY = "has-seen-open-source-toast";
/** Entry animations and late pictures get this long before the shot */
const SETTLE_MS = 1500;

/** How far the page's clock moves to reach the nearest day with no season
    (lib/seasons.ts); 0 on a plain day */
function offSeasonShiftMs() {
  for (let days = 0; ; days++) {
    for (const step of [-days, days]) {
      const day = new Date();
      day.setDate(day.getDate() + step);
      if (!currentSeason(day)) {
        return step * 86_400_000;
      }
    }
  }
}

/* A card is shared for months, so it shows the plain page: no snow, hats or
   garlands, no Wrapped bar and no open source note. The site picks its
   season from the browser's clock, so the clock is moved to a day with no
   season, and both notices are marked as closed. Each page also starts with
   empty storage, so no card shows what an earlier page left behind. */
async function showPlainPages(page: Page) {
  await page.evaluateOnNewDocument(
    (shiftMs: number, closedKeys: string[]) => {
      const RealDate = Date;
      const now = () => RealDate.now() + shiftMs;
      window.Date = new Proxy(RealDate, {
        construct: (target, args) =>
          Reflect.construct(target, args.length ? args : [now()]),
        get: (target, key) => (key === "now" ? now : Reflect.get(target, key)),
      });
      localStorage.clear();
      for (const key of closedKeys) {
        localStorage.setItem(key, "true");
      }
    },
    offSeasonShiftMs(),
    [WRAPPED_BAR_KEY, OPEN_SOURCE_TOAST_KEY]
  );
}

/** True once the logo is in the header. It is one of the late parts of the
    page (components/deferred-extras.tsx); components/site-mark.tsx names it. */
const hasLogo = () =>
  Array.from(document.querySelectorAll("svg > title")).some(
    (title) => title.textContent === "Jia Wei Ng"
  );

/** Waits for the logo, the fonts and the pictures on screen, then for the
    page to stop moving */
async function settle(page: Page) {
  const logo = await page
    .waitForFunction(hasLogo, { timeout: 15_000 })
    .catch(() => null);
  if (!logo) {
    console.warn("The header logo did not show up.");
  }
  await page.evaluate(async () => {
    const onScreen = (img: HTMLImageElement) => {
      const box = img.getBoundingClientRect();
      return box.height > 0 && box.bottom > 0 && box.top < window.innerHeight;
    };
    const pictures = Array.from(document.images)
      .filter(onScreen)
      .map((img) => img.decode().catch(() => undefined));
    await Promise.race([
      Promise.all([document.fonts.ready, ...pictures]),
      new Promise((resolve) => setTimeout(resolve, 10_000)),
    ]);
  });
  await wait(SETTLE_MS);
}

async function isServerRunning(url: string): Promise<boolean> {
  try {
    const res = await fetch(url);
    return res.ok || res.status < 500;
  } catch (e) {
    return false;
  }
}

async function startServer(): Promise<ChildProcess> {
  console.log(
    `Starting local reproduction server for OG generation on port ${PORT}...`
  );
  const server = spawn("bun", ["start", "--", "-p", String(PORT)], {
    stdio: "inherit",
    shell: true,
    env: {
      ...process.env,
      NODE_ENV: "production",
      PORT: String(PORT),
      OG_BUILD_INCLUDE_UNPUBLISHED: "true",
    },
  });

  // Wait for server to be ready
  let attempts = 0;
  while (attempts < 60) {
    if (await isServerRunning(BASE_URL)) {
      console.log("Server is ready!");
      return server;
    }
    await wait(1000);
    attempts++;
  }

  throw new Error("Server failed to start in time.");
}

/** Where the list of saved cards goes (lib/og-cards.ts reads it) */
const CARD_LIST = path.join(process.cwd(), "data", "og-cards.json");

/** A 1200 x 630 tab that shows the plain page in dark */
async function cardPage(browser: Browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630 });
  // Dark on every machine, like the cards before these and the drawn card
  // (app/api/og/route.tsx). Left alone, the look follows the machine.
  await page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: "dark" },
  ]);
  await showPlainPages(page);
  return page;
}

/** Words of the side menu (components/WheelSidebarNav.tsx) that sit on the
    page's text, pictures or tiles. Empty when the menu keeps clear, as it
    must on a card. */
function navOverlaps() {
  const nav = document.querySelector('nav[aria-label="Main"]');
  if (!nav || getComputedStyle(nav).display === "none") {
    return [];
  }
  const seen = (el: Element | null) => {
    let opacity = 1;
    for (let e = el; e; e = e.parentElement) {
      const style = getComputedStyle(e);
      if (style.display === "none" || style.visibility === "hidden") {
        return 0;
      }
      opacity *= Number.parseFloat(style.opacity);
    }
    return opacity;
  };
  const onScreen = (b: DOMRect) =>
    b.width > 0 &&
    b.height > 0 &&
    b.bottom > 0 &&
    b.right > 0 &&
    b.top < window.innerHeight &&
    b.left < window.innerWidth;
  const textBoxes = (root: Node, minOpacity: number) => {
    const found: { text: string; box: DOMRect }[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.textContent?.trim();
      const inNav = root !== nav && nav.contains(node);
      if (!text || inNav || seen(node.parentElement) < minOpacity) {
        continue;
      }
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const box of Array.from(range.getClientRects())) {
        if (onScreen(box)) {
          found.push({ text, box });
        }
      }
    }
    return found;
  };
  const CLEAR = /^(transparent|rgba\(.*,\s*0\)|.*\/\s*0\))$/;
  const words = textBoxes(nav, 0.15);
  if (words.length === 0) {
    return [];
  }
  // The page: its text, its pictures and its tiles (boxes with a colour or
  // picture behind them that are narrower than the window)
  const page = textBoxes(document.body, 0.05).map((t) => t.box);
  for (const el of Array.from(document.body.querySelectorAll("*"))) {
    if (nav.contains(el) || el.contains(nav) || seen(el) < 0.05) {
      continue;
    }
    const box = el.getBoundingClientRect();
    if (!onScreen(box)) {
      continue;
    }
    const style = getComputedStyle(el);
    // Fixed layers nobody can click are the backdrop, not the page: the fade
    // behind the menu (.site-left-fade) and the full screen canvas
    if (style.position === "fixed" && style.pointerEvents === "none") {
      continue;
    }
    const picture = ["IMG", "VIDEO", "CANVAS", "svg"].includes(el.tagName);
    const tile =
      box.width < window.innerWidth * 0.9 &&
      (style.backgroundImage !== "none" || !CLEAR.test(style.backgroundColor));
    if (picture || tile) {
      page.push(box);
    }
  }
  const meet = (a: DOMRect, b: DOMRect) =>
    a.left < b.right &&
    b.left < a.right &&
    a.top < b.bottom &&
    b.top < a.bottom;
  return words
    .filter((word) => page.some((box) => meet(word.box, box)))
    .map((word) => word.text);
}

/** Saves one route's card. An error page is not a card: the old file stays. */
async function shoot(page: Page, route: string, filePath: string) {
  const url = `${BASE_URL}${route}`;
  for (const waitUntil of ["networkidle2", "domcontentloaded"] as const) {
    try {
      const response = await page.goto(url, { waitUntil, timeout: 60_000 });
      if (!response?.ok()) {
        console.error(`Skipping ${route}: HTTP ${response?.status()}`);
        return { result: "failed", navOver: [] };
      }
      await settle(page);
      const navOver = await page.evaluate(navOverlaps);
      await page.screenshot({ path: filePath });
      return { result: "saved", navOver };
    } catch (e) {
      if (waitUntil === "domcontentloaded") {
        console.error(`Failed to screenshot ${route}:`, e);
      } else {
        console.warn(`Retrying ${route} with looser wait strategy...`);
      }
    }
  }
  return { result: "failed", navOver: [] };
}

async function main() {
  console.log("Starting OG generation...");

  let serverProcess: ChildProcess | null = null;
  const isRunning = await isServerRunning(BASE_URL);

  if (isRunning) {
    console.log("Using existing server instance.");
    console.warn(
      "Existing server may not include unpublished posts unless OG_BUILD_INCLUDE_UNPUBLISHED=true is set."
    );
  } else {
    serverProcess = await startServer();
  }

  try {
    // 1. Gather paths
    console.log("Fetching routes...");
    const pages = await getPages();
    const projects = await getProjects();
    const blogPosts = await getBlogPosts({ includeAll: true });

    const routes = [
      "/",
      "/2025",
      "/2026",
      "/blog",
      "/projects",
      "/oss",
      "/books",
      "/setup",
      "/analytics",
      ...pages.map((p) => `/${p.slug}`),
      ...projects.map((p) => `/projects/${p.slug}`),
      ...blogPosts.map((p) => `/blog/${p.slug}`),
    ];

    console.log(`Found ${routes.length} routes.`);

    // --only /setup,/projects remakes just those pages and the pages under
    // them, for a change that moves only part of the site
    const onlyFlag = process.argv.indexOf("--only");
    const only =
      onlyFlag === -1
        ? []
        : (process.argv[onlyFlag + 1] ?? "").split(",").filter(Boolean);
    if (onlyFlag !== -1 && only.length === 0) {
      throw new Error("--only needs routes, such as --only /setup,/projects");
    }
    const picked =
      only.length === 0
        ? routes
        : routes.filter((route) =>
            only.some(
              (start) => route === start || route.startsWith(`${start}/`)
            )
          );
    if (only.length > 0) {
      console.log(`Only ${only.join(", ")}: ${picked.length} routes.`);
    }

    const ogDir = path.join(process.cwd(), "public", "og");
    if (!fs.existsSync(ogDir)) {
      fs.mkdirSync(ogDir, { recursive: true });
    }

    const skipExisting =
      process.argv.includes("--skip-existing") ||
      process.argv.includes("--skip");
    if (skipExisting) console.log("Skipping routes with existing OG images.");
    const todo = skipExisting
      ? picked.filter(
          (route) =>
            !fs.existsSync(path.join(ogDir, `${ogImageName(route)}.png`))
        )
      : picked;

    // 2. Screenshot, --jobs N pages at a time (default 1). Each job has its
    // own browser, so no page waits in a background tab.
    const jobsFlag = process.argv.indexOf("--jobs");
    const jobs =
      jobsFlag === -1
        ? 1
        : Math.max(
            1,
            Number.parseInt(process.argv[jobsFlag + 1] ?? "", 10) || 1
          );
    console.log(`Shooting ${todo.length} routes, ${jobs} at a time.`);

    const failed: string[] = [];
    const navOver: string[] = [];
    let next = 0;
    let done = 0;
    const job = async () => {
      const browser = await puppeteer.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });
      const page = await cardPage(browser);
      while (next < todo.length) {
        const route = todo[next++];
        const filePath = path.join(ogDir, `${ogImageName(route)}.png`);
        const shot = await shoot(page, route, filePath);
        done++;
        console.log(`[${done}/${todo.length}] ${route}: ${shot.result}`);
        if (shot.result === "failed") {
          failed.push(route);
        }
        if (shot.navOver.length > 0) {
          navOver.push(`${route} (${shot.navOver.join(", ")})`);
        }
      }
      await browser.close();
    };
    await Promise.all(Array.from({ length: jobs }, job));

    // 3. The list of saved cards the site reads (lib/og-cards.ts)
    const saved = fs
      .readdirSync(ogDir)
      .filter((file) => file.endsWith(".png"))
      .map((file) => file.slice(0, -".png".length))
      .sort();
    fs.writeFileSync(CARD_LIST, `${JSON.stringify(saved, null, 2)}\n`);
    console.log(`OG generation complete. ${saved.length} cards in public/og.`);
    if (navOver.length > 0) {
      console.error(
        `The side menu sits on the page in ${navOver.length} cards:`,
        navOver
      );
    }
    if (failed.length > 0) {
      console.error(`No new image for ${failed.length} routes:`, failed);
    }
  } catch (error) {
    console.error("Error generating OG images:", error);
    process.exit(1);
  } finally {
    if (serverProcess) {
      console.log("Stopping local server...");
      serverProcess.kill();
      // Force exit if needed
      process.exit(0);
    }
  }
}

main();
