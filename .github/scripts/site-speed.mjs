// Measures the live site the way PageSpeed Insights does: Lighthouse's own
// mid-range phone (slow 4G, a 4 times slower processor), several cold loads of
// each page, the middle one reported. Then it presses a few buttons
// and reports the slowest answer, keeps pictures of the pages, and times each
// server route a few times from this runner.
//
// Run by .github/workflows/site-speed.yml, which installs lighthouse and
// puppeteer-core next to a copy of this file. Reads only; changes nothing.

import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import lighthouse, { startFlow } from "lighthouse";
import puppeteer from "puppeteer-core";

const SITE = (process.env.SITE_URL || "https://jiaweing.com").replace(
  /\/+$/,
  ""
);
const RUNS = Number(process.env.RUNS || 3);
const ROUTE_RUNS = 4;
const OUT = "reports";

// The controls at the top of every page: search, which opens and closes, and
// the theme, which repaints the whole page.
const CONTROLS = [
  '[aria-label^="Search ("]',
  "Escape",
  '[aria-label^="Current theme"]',
];

// The pages a visitor opens, and what a tap test presses on each. What is not
// on the page, or not shown on a phone, is skipped and named in the log.
const PAGES = [
  {
    name: "Home",
    url: `${SITE}/`,
    taps: [...CONTROLS, '[aria-label^="View photo"]', "Escape"],
  },
  {
    name: "Blog post",
    url: `${SITE}/blog/best-ai-coding-plans-year-end-2026`,
    taps: [...CONTROLS, '[aria-label="Copy page"]', "Escape"],
  },
  {
    name: "Blog",
    url: `${SITE}/blog`,
    taps: [
      ...CONTROLS,
      '[aria-label="Filter by AI"]',
      '[aria-label="Calendar view"]',
    ],
  },
  {
    name: "UI",
    url: `${SITE}/ui`,
    taps: [...CONTROLS, '[aria-label="Copy command"]'],
  },
  {
    name: "Wrapped",
    url: `${SITE}/2026`,
    taps: [...CONTROLS, "text/Open the crate", '[aria-label="Show 2027"]'],
  },
  {
    name: "Projects",
    url: `${SITE}/projects`,
    taps: [...CONTROLS, '[role="tab"]:nth-of-type(2)'],
  },
].filter(({ name }) => !process.env.PAGE || name === process.env.PAGE);

// Read-only routes.
const ROUTES = [
  `${SITE}/`,
  `${SITE}/blog`,
  `${SITE}/ui`,
  `${SITE}/2026`,
  `${SITE}/projects`,
  `${SITE}/api/blog/views`,
  `${SITE}/api/site-stats`,
  `${SITE}/api/room-stats`,
  `${SITE}/api/youtube/live`,
  `${SITE}/api/guestbook`,
  `${SITE}/api/content/blog`,
  `${SITE}/api/content/search`,
  `${SITE}/feed.xml`,
].filter(() => !process.env.PAGE || process.env.PAGE === "Home");

const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const kb = (bytes) => `${Math.round((bytes ?? 0) / 1024)} KB`;
const seconds = (ms) =>
  ms === undefined ? "-" : `${(ms / 1000).toFixed(2)} s`;

const lines = [];
const print = (line = "") => {
  lines.push(line);
  console.log(line);
};

const launch = () =>
  puppeteer.launch({
    executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
    args: ["--no-sandbox"],
  });

/** One cold load in a fresh browser: the numbers the table needs. */
async function load(page, run, slug, throttlingMethod = "simulate") {
  const browser = await launch();
  try {
    const result = await lighthouse(
      page.url,
      {
        port: Number(new URL(browser.wsEndpoint()).port),
        logLevel: "error",
        output: "json",
        onlyCategories: ["performance"],
        throttlingMethod,
      },
      undefined
    );
    const { lhr } = result;
    writeFileSync(
      `${OUT}/${slug}-${run}-${throttlingMethod}.json`,
      JSON.stringify(lhr)
    );
    if (lhr.runtimeError) {
      throw new Error(lhr.runtimeError.message);
    }
    const bytes = {};
    for (const item of lhr.audits["resource-summary"]?.details?.items ?? []) {
      bytes[item.resourceType] = item.transferSize;
    }
    const requests = lhr.audits["network-requests"]?.details?.items ?? [];
    if (!Object.keys(bytes).length) {
      for (const request of requests) {
        const type = (request.resourceType ?? "other").toLowerCase();
        bytes[type] = (bytes[type] ?? 0) + request.transferSize;
        bytes.total = (bytes.total ?? 0) + request.transferSize;
      }
    }
    const value = (id) => lhr.audits[id]?.numericValue;
    return {
      bytes,
      cls: value("cumulative-layout-shift") ?? 0,
      fcp: value("first-contentful-paint"),
      lcp: value("largest-contentful-paint"),
      score: Math.round((lhr.categories.performance.score ?? 0) * 100),
      tbt: value("total-blocking-time"),
    };
  } finally {
    await browser.close();
  }
}

/** The first element of a selector that is shown, so can be tapped. */
async function shown(tab, selector) {
  for (const element of await tab.$$(selector)) {
    if (await element.isVisible()) {
      return element;
    }
  }
  return null;
}

/** The answer to each tap, in ms, on the same slowed-down phone. */
async function tap(page, slug) {
  const browser = await launch();
  try {
    const tab = await browser.newPage();
    const flow = await startFlow(tab, { flags: { logLevel: "error" } });
    await flow.navigate(page.url);
    const pressed = [];
    for (const target of page.taps) {
      const element = target === "Escape" ? null : await shown(tab, target);
      if (!(element || target === "Escape")) {
        console.log(`${page.name}: no ${target} shown to press`);
        continue;
      }
      await flow.startTimespan({ name: target });
      if (element) {
        await element.tap();
      } else {
        await tab.keyboard.press("Escape");
      }
      await pause(1500);
      await flow.endTimespan();
      pressed.push(target);
    }
    const { steps } = await flow.createFlowResult();
    writeFileSync(`${OUT}/${slug}-taps.json`, JSON.stringify(steps));
    const answers = steps
      .slice(1)
      .map(({ lhr }) => lhr.audits["interaction-to-next-paint"]?.numericValue);
    for (const [index, target] of pressed.entries()) {
      console.log(`${page.name}, ${target}: ${answers[index] ?? "-"} ms`);
    }
    const known = answers.filter((answer) => answer !== undefined);
    return { inp: known.length ? Math.max(...known) : undefined };
  } finally {
    await browser.close();
  }
}

/**
 * Pictures of a page on a phone and on a computer, dark and light, so a
 * change made for speed can be compared with how the page looked before.
 * Motion is off, so two pictures of the same page are the same.
 */
async function picture(page, slug) {
  const browser = await launch();
  try {
    for (const view of [
      {
        name: "phone",
        width: 390,
        height: 844,
        isMobile: true,
        hasTouch: true,
      },
      { name: "computer", width: 1280, height: 800 },
    ]) {
      for (const theme of ["dark", "light"]) {
        const tab = await browser.newPage();
        await tab.setViewport(view);
        await tab.emulateMediaFeatures([
          { name: "prefers-color-scheme", value: theme },
          { name: "prefers-reduced-motion", value: "reduce" },
        ]);
        await tab.goto(page.url, { waitUntil: "load" });
        // Down the page and back, so what loads on sight has loaded.
        await tab.evaluate(async () => {
          const step = window.innerHeight;
          for (let y = 0; y < document.body.scrollHeight; y += step) {
            window.scrollTo(0, y);
            await new Promise((done) => setTimeout(done, 120));
          }
          window.scrollTo(0, 0);
          await document.fonts.ready;
        });
        await pause(1500);
        const file = `${OUT}/${slug}-${view.name}-${theme}`;
        await tab.screenshot({ path: `${file}.png`, fullPage: true });
        if (view.isMobile && theme === "dark" && page.taps.length) {
          const element = await shown(tab, page.taps[0]);
          if (element) {
            await element.tap();
            await pause(1500);
            await tab.screenshot({ path: `${file}-pressed.png` });
          }
        }
        await tab.close();
      }
    }
  } finally {
    await browser.close();
  }
}

mkdirSync(OUT, { recursive: true });

print(`## Site speed, ${new Date().toISOString().slice(0, 16)}Z`);
print();
print(
  `Lighthouse mobile, middle of ${RUNS} cold loads. "Slowed for real" is one more load with the network and the processor held back, instead of worked out from a fast load.`
);
print();
print(
  "| Page | Score | FCP | LCP (range) | LCP, slowed for real | CLS | TBT | Slowest tap (INP) | JS | CSS | Fonts | Images | Total |"
);
print("|---|---|---|---|---|---|---|---|---|---|---|---|---|");
for (const page of PAGES) {
  const runs = [];
  const slug = page.name.toLowerCase().replaceAll(" ", "-");
  for (let run = 1; run <= RUNS; run += 1) {
    try {
      runs.push(await load(page, run, slug));
    } catch (error) {
      console.log(`${page.name}, load ${run}: ${error.message}`);
    }
  }
  if (!runs.length) {
    print(`| ${page.name} | not measured ||||||||||||`);
    continue;
  }
  runs.sort((a, b) => a.lcp - b.lcp);
  const middle = runs[Math.floor((runs.length - 1) / 2)];
  let slowed;
  try {
    slowed = await load(page, 1, slug, "devtools");
  } catch (error) {
    console.log(`${page.name}, slowed for real: ${error.message}`);
  }
  let pressed = {};
  if (page.taps.length) {
    try {
      pressed = await tap(page, slug);
    } catch (error) {
      console.log(`${page.name}, taps: ${error.message}`);
    }
  }
  try {
    await picture(page, slug);
  } catch (error) {
    console.log(`${page.name}, pictures: ${error.message}`);
  }
  const { bytes } = middle;
  print(
    `| ${[
      page.name,
      middle.score,
      seconds(middle.fcp),
      `${seconds(middle.lcp)} (${seconds(runs[0].lcp)} to ${seconds(runs.at(-1).lcp)})`,
      seconds(slowed?.lcp),
      middle.cls.toFixed(3),
      `${Math.round(middle.tbt ?? 0)} ms`,
      pressed.inp === undefined ? "-" : `${Math.round(pressed.inp)} ms`,
      kb(bytes.script),
      kb(bytes.stylesheet),
      kb(bytes.font),
      kb(bytes.image),
      kb(bytes.total),
    ].join(" | ")} |`
  );
}

print();
if (ROUTES.length)
  print(
    `Server answer (time to first byte), ${ROUTE_RUNS} calls each from a GitHub runner, first call apart.`
  );
print();
if (ROUTES.length) print("| Route | Status | First | Middle of the rest |");
if (ROUTES.length) print("|---|---|---|---|");
for (const url of ROUTES) {
  const times = [];
  let status = "-";
  for (let call = 0; call < ROUTE_RUNS; call += 1) {
    const start = performance.now();
    try {
      const response = await fetch(url, { redirect: "manual" });
      times.push(performance.now() - start);
      status = response.status;
      await response.arrayBuffer();
    } catch (error) {
      console.log(`${url}: ${error.message}`);
    }
    await pause(300);
  }
  const [first, ...rest] = times;
  rest.sort((a, b) => a - b);
  const middle = rest[Math.floor((rest.length - 1) / 2)];
  const ms = (time) => (time === undefined ? "-" : `${Math.round(time)} ms`);
  print(
    `| ${url.replace("https://", "")} | ${status} | ${ms(first)} | ${ms(middle)} |`
  );
}

writeFileSync(`${OUT}/summary.md`, `${lines.join("\n")}\n`);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join("\n")}\n`);
}
