/**
 * Scrapes public follower counts from social profiles and appends to data/social-growth.ts.
 * A count that cannot be read keeps its old value. data/social-last-read.json holds the
 * date of the last real read per site, and the run shows a warning when that is days ago.
 * Run via: bun scripts/scrape-social-stats.ts
 * Called daily by .github/workflows/update-social-stats.yml
 */

import {
  appendFileSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteerExtra from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";

puppeteerExtra.use(StealthPlugin());

const HANDLES = {
  youtube: process.env.YOUTUBE_HANDLE || "jiaweihq",
  twitch: process.env.TWITCH_HANDLE || "jiaweihq",
  tiktok: process.env.TIKTOK_HANDLE || "jiaweihq",
  instagram: process.env.INSTAGRAM_HANDLE || "jiaweihq",
  threads: process.env.THREADS_HANDLE || "jiaweihq",
  x: process.env.X_HANDLE || "jiaweihq",
};

type Browser = Awaited<ReturnType<typeof puppeteerExtra.launch>>;
type BrowserPage = Awaited<ReturnType<Browser["newPage"]>>;

// What a site showed instead of the count, for the warning on the run
const shownInstead = new Map<string, string>();

// Opens `url` in a new tab, waits `settleMs` for the page to fill in, then
// reads the count with `read`. Any failure is logged and counts as null.
async function scrapeCount(
  browser: Browser,
  name: string,
  url: string,
  {
    waitUntil = "domcontentloaded",
    timeout = 30_000,
    settleMs = 0,
  }: {
    waitUntil?: "domcontentloaded" | "networkidle2";
    timeout?: number;
    settleMs?: number;
  },
  read: (page: BrowserPage) => Promise<number | null>
): Promise<number | null> {
  const page = await browser.newPage();
  try {
    await page.goto(url, { waitUntil, timeout });
    if (settleMs) {
      await new Promise((r) => setTimeout(r, settleMs));
    }
    const count = await read(page);
    if (count === null) {
      // Says whether the site showed a sign-in page, an error or a new layout
      const seen = await page.evaluate(() =>
        `${document.title} | ${document.body?.innerText ?? ""}`
          .replace(/\s+/g, " ")
          .slice(0, 200)
      );
      console.warn(`[${name}] no count at ${page.url()}: ${seen}`);
      shownInstead.set(name.toLowerCase(), seen);
    }
    return count;
  } catch (e) {
    console.warn(`${name} scrape failed:`, e);
    return null;
  } finally {
    await page.close();
  }
}

function scrapeYouTube(browser: Browser, handle: string) {
  // The channel page shows the bare number only; the about page still says
  // "189 subscribers" in the data of the channel's own about panel.
  return scrapeCount(
    browser,
    "YouTube",
    `https://www.youtube.com/@${handle}/about?hl=en`,
    { waitUntil: "networkidle2", timeout: 45_000, settleMs: 4000 },
    async (page) => {
      const text = await page.evaluate((handle) => {
        // The data as it was sent: the page's own copy links back to itself
        const data = [...document.scripts]
          .map((script) => script.textContent ?? "")
          .find((code) => code.startsWith("var ytInitialData = "))
          ?.slice("var ytInitialData = ".length)
          .replace(/;\s*$/, "");
        const stack: unknown[] = [JSON.parse(data ?? "null")];
        while (stack.length) {
          const node = stack.pop();
          if (!node || typeof node !== "object") {
            continue;
          }
          const about = (node as any).aboutChannelViewModel;
          const url = String(about?.canonicalChannelUrl ?? "").toLowerCase();
          if (url.endsWith(`/@${handle.toLowerCase()}`)) {
            return String(about.subscriberCountText ?? "");
          }
          stack.push(...Object.values(node));
        }
        return null;
      }, handle);
      console.log("[YouTube] subscriber text:", text);
      if (text && /^no subscribers/i.test(text)) {
        return 0;
      }
      const match = text?.match(/^([\d,.]+[KMB]?)\s+subscriber/i);
      return match ? parseCount(match[1]) : null;
    }
  );
}

function scrapeTwitch(browser: Browser, handle: string) {
  // The about page surfaces the follower count in the stats panel
  return scrapeCount(
    browser,
    "Twitch",
    `https://www.twitch.tv/${handle}/about`,
    { settleMs: 6000 },
    async (page) => {
      const text = await page.evaluate(() => {
        // Search the full page text for a "N followers" pattern
        const bodyText = document.body.innerText;
        const match = bodyText.match(/([\d,.]+[KkMm]?)\s*[Ff]ollowers/);
        return match?.[1] ?? null;
      });
      return text ? parseCount(text) : null;
    }
  );
}

function scrapeTikTokProfile(browser: Browser, handle: string) {
  return scrapeCount(
    browser,
    "TikTok",
    `https://www.tiktok.com/@${handle}`,
    { settleMs: 4000 },
    async (page) => {
      const result = await page.evaluate(() => {
        const pageText = document.body.innerText;
        if (
          /couldn.?t find this account/i.test(`${document.title}\n${pageText}`)
        ) {
          return { unavailable: true, text: null };
        }
        const el = document.querySelector('[data-e2e="followers-count"]');
        return { unavailable: false, text: el?.textContent?.trim() ?? null };
      });
      if (result.unavailable) return 0;
      return result.text ? parseCount(result.text) : null;
    }
  );
}

// The page TikTok offers to other websites for embedding, without signing in
function scrapeTikTokEmbed(browser: Browser, handle: string) {
  return scrapeCount(
    browser,
    "TikTok embed",
    `https://www.tiktok.com/embed/@${handle}`,
    { settleMs: 2000 },
    (page) =>
      page.evaluate((handle) => {
        const code = [...document.scripts]
          .map((script) => script.textContent ?? "")
          .join("\n");
        for (const [, name, count] of code.matchAll(
          /"uniqueId":"([^"]+)"[^{}]*?"followerCount":(\d+)/g
        )) {
          if (name.toLowerCase() === handle.toLowerCase()) {
            return Number(count);
          }
        }
        return null;
      }, handle)
  );
}

async function scrapeTikTok(browser: Browser, handle: string) {
  return (
    (await scrapeTikTokProfile(browser, handle)) ??
    (await scrapeTikTokEmbed(browser, handle))
  );
}

async function scrapeInstagram(browser: Browser, handle: string) {
  const read = (page: BrowserPage) =>
    page.evaluate(() => {
      const texts = [...document.querySelectorAll("meta")].map(
        (m) => m.getAttribute("content") ?? ""
      );
      texts.push(document.body?.innerText ?? "");
      for (const text of texts) {
        const match = text.match(/([\d,.]+[KkMm]?)\s*followers/i);
        if (match) {
          return match[1];
        }
      }
      return null;
    });
  // The profile page, then the version Instagram offers for embedding
  for (const path of ["", "embed/"]) {
    const count = await scrapeCount(
      browser,
      path ? "Instagram embed" : "Instagram",
      `https://www.instagram.com/${handle}/${path}`,
      { settleMs: 5000 },
      async (page) => {
        const text = await read(page);
        return text ? parseCount(text) : null;
      }
    );
    if (count !== null) {
      return count;
    }
  }
  return null;
}

function scrapeThreads(browser: Browser, handle: string) {
  return scrapeCount(
    browser,
    "Threads",
    `https://www.threads.net/@${handle}`,
    { settleMs: 5000 },
    async (page) => {
      const text = await page.evaluate(() => {
        // Meta tags are populated before the login gate renders
        for (const m of document.querySelectorAll("meta")) {
          const content = m.getAttribute("content") ?? "";
          const match = content.match(/([\d,.KkMm]+)\s*[Ff]ollowers/);
          if (match) return match[1];
        }
        // DOM fallback: span adjacent to a "followers" label
        for (const span of document.querySelectorAll("span")) {
          if (/followers/i.test(span.textContent ?? "")) {
            const prev = span.previousElementSibling;
            if (prev) return prev.textContent?.trim() ?? null;
          }
        }
        return null;
      });
      return text ? parseCount(text) : null;
    }
  );
}

function scrapeXProfile(browser: Browser, handle: string) {
  return scrapeCount(
    browser,
    "X",
    `https://x.com/${handle}`,
    {},
    async (page) => {
      // Wait for the followers link to appear (href ends in /followers or /verified_followers)
      await page
        .waitForSelector(
          `a[href*="/${handle}/verified_followers"], a[href*="/${handle}/followers"]`,
          {
            timeout: 15_000,
          }
        )
        .catch(() => null);
      const text = await page.evaluate((handle) => {
        for (const link of document.querySelectorAll(
          `a[href*="/${handle}/verified_followers"], a[href*="/${handle}/followers"]`
        )) {
          for (const span of link.querySelectorAll("span")) {
            const t = span.textContent?.trim() ?? "";
            if (/^[\d,.KkMm]+$/.test(t)) return t;
          }
        }
        return null;
      }, handle);
      console.log("[X] followers text:", text);
      return text ? parseCount(text) : null;
    }
  );
}

// The timeline X offers to other websites for embedding, without signing in
function scrapeXEmbed(browser: Browser, handle: string) {
  return scrapeCount(
    browser,
    "X embed",
    `https://syndication.twitter.com/srv/timeline-profile/screen-name/${handle}`,
    { settleMs: 2000 },
    (page) =>
      page.evaluate((handle) => {
        const data = document.querySelector("#__NEXT_DATA__");
        const stack: unknown[] = [JSON.parse(data?.textContent ?? "null")];
        while (stack.length) {
          const node = stack.pop() as any;
          if (typeof node !== "object" || node === null) {
            continue;
          }
          if (
            String(node.screen_name).toLowerCase() === handle.toLowerCase() &&
            typeof node.followers_count === "number"
          ) {
            return node.followers_count as number;
          }
          stack.push(...Object.values(node));
        }
        return null;
      }, handle)
  );
}

async function scrapeX(browser: Browser, handle: string) {
  return (
    (await scrapeXProfile(browser, handle)) ??
    (await scrapeXEmbed(browser, handle))
  );
}

function parseCount(raw: string): number | null {
  const s = raw.trim().replace(/,/g, "");
  const match = s.match(/^([\d.]+)([KkMmBb]?)$/);
  if (!match) return null;
  const num = Number.parseFloat(match[1]);
  const suffix = match[2].toUpperCase();
  if (suffix === "K") return Math.round(num * 1000);
  if (suffix === "M") return Math.round(num * 1_000_000);
  if (suffix === "B") return Math.round(num * 1_000_000_000);
  return Math.round(num);
}

function getLastSnapshot(
  source: string
): Record<string, number | string> | null {
  const snapshotSection =
    source.match(/socialGrowthData[^[]*\[([\s\S]*)\]/)?.[1] ?? "";
  const blocks = [...snapshotSection.matchAll(/\{([^}]+)\}/g)];
  if (!blocks.length) return null;
  const last = blocks[blocks.length - 1][1];
  const result: Record<string, number | string> = {};
  for (const match of last.matchAll(/(\w+):\s*([^\n,]+)/g)) {
    const val = match[2].trim().replace(/['"]/g, "");
    result[match[1]] = Number.isNaN(Number(val)) ? val : Number(val);
  }
  return result;
}

const STALE_AFTER_DAYS = 3;

// Shows a warning on the GitHub run for every site not read for some days
function warnAboutOldCounts(lastRead: Record<string, string>, today: string) {
  for (const [name, date] of Object.entries(lastRead)) {
    const days = Math.round(
      (Date.parse(today) - Date.parse(date)) / 86_400_000
    );
    if (days < STALE_AFTER_DAYS) {
      continue;
    }
    const shown = shownInstead.get(name);
    const text = `${name}: the count is copied forward, last read on ${date} (${days} days ago).${shown ? ` The page showed: ${shown}` : ""}`;
    console.log(`::warning title=Old social count::${text}`);
    if (process.env.GITHUB_STEP_SUMMARY) {
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, `- ⚠️ ${text}\n`);
    }
  }
}

async function main() {
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const dataPath = join(__dirname, "..", "data", "social-growth.ts");
  const lastReadPath = join(__dirname, "..", "data", "social-last-read.json");
  const source = readFileSync(dataPath, "utf8");
  const lastRead: Record<string, string> = existsSync(lastReadPath)
    ? JSON.parse(readFileSync(lastReadPath, "utf8"))
    : {};

  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const dayOfWeek = now.getUTCDay(); // 0 = Sunday, 6 = Saturday

  if ((dayOfWeek === 0 || dayOfWeek === 6) && !process.env.FORCE_SCRAPE) {
    console.log("Weekend — skipping scrape.");
    return;
  }

  const hasToday = source.includes(`date: "${today}"`);
  if (hasToday && !process.env.FORCE_SCRAPE) {
    console.log("Already have today's data, skipping.");
    return;
  }

  const dayMatches = [...source.matchAll(/day:\s*(\d+)/g)];
  const lastDay = dayMatches.length
    ? Math.max(...dayMatches.map((m) => Number.parseInt(m[1])))
    : 0;
  // A forced run on a day that is already saved replaces that entry
  const nextDay = hasToday ? lastDay : lastDay + 1;

  const userDataDir = mkdtempSync(join(tmpdir(), "portfolio-social-stats-"));
  const browser = await puppeteerExtra.launch({
    headless: true,
    userDataDir,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-blink-features=AutomationControlled",
      "--ignore-certificate-errors",
    ],
  });

  console.log("Scraping social stats...");

  const [youtube, tiktok, instagram, threads, x, twitch] = await Promise.all([
    scrapeYouTube(browser, HANDLES.youtube),
    scrapeTikTok(browser, HANDLES.tiktok),
    scrapeInstagram(browser, HANDLES.instagram),
    scrapeThreads(browser, HANDLES.threads),
    scrapeX(browser, HANDLES.x),
    scrapeTwitch(browser, HANDLES.twitch),
  ]);

  if (process.env.DRY_RUN) {
    // Tests the second source too, also when the profile page has the count
    const embed = await scrapeTikTokEmbed(browser, HANDLES.tiktok);
    console.log("[TikTok embed] followers:", embed);
  }

  await browser.close();

  console.log({ youtube, twitch, tiktok, instagram, threads, x });

  const prev = getLastSnapshot(source);
  const scraped = { youtube, twitch, tiktok, instagram, threads, x };
  const carriedForward = Object.fromEntries(
    Object.entries(scraped).filter(([, value]) => value === null)
  );

  if (prev) {
    console.log("Previous snapshot:", prev);
    console.log(
      "Current deltas:",
      Object.fromEntries(
        Object.entries(scraped).map(([key, value]) => [
          key,
          value === null ? null : value - Number(prev[key] ?? 0),
        ])
      )
    );
  }

  if (Object.keys(carriedForward).length) {
    console.warn("Using previous values for failed scrapes:", carriedForward);
  }

  for (const [name, value] of Object.entries(scraped)) {
    if (value !== null) lastRead[name] = today;
  }
  warnAboutOldCounts(lastRead, today);

  const newEntry = `  {
    day: ${nextDay},
    date: "${today}",
    tiktok: ${tiktok ?? prev?.tiktok ?? 0},
    twitch: ${twitch ?? prev?.twitch ?? 0},
    youtube: ${youtube ?? prev?.youtube ?? 0},
    instagram: ${instagram ?? prev?.instagram ?? 0},
    threads: ${threads ?? prev?.threads ?? 0},
    x: ${x ?? prev?.x ?? 0},
  },`;

  const end = hasToday ? source.lastIndexOf("  {") : source.lastIndexOf("];");
  const updated = `${source.slice(0, end)}${newEntry}\n];\n`;

  if (process.env.DRY_RUN) {
    console.log("DRY_RUN set; not writing data/social-growth.ts.");
    console.log(newEntry);
    return;
  }

  writeFileSync(dataPath, updated, "utf8");
  writeFileSync(lastReadPath, `${JSON.stringify(lastRead, null, 2)}\n`, "utf8");
  console.log(`Added Day ${nextDay} stats.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
