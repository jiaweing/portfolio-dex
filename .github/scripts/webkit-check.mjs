// Opens one page many times in WebKit, the engine Safari uses, and fails when
// the visitor would see an error screen. Each load is a fresh visitor. The
// loads take turns: one leaves the page alone, one scrolls from the start
// (which loads the page's extras at once), and one also gets its scripts late
// and out of order.
//
// Run by .github/workflows/webkit-check.yml, which installs playwright next to
// a copy of this file. The site's error reports are kept here, not sent.

import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { webkit } from "playwright";

const URL_TO_OPEN = process.env.PAGE_URL;
const RUNS = Math.min(Math.max(Number(process.env.RUNS) || 30, 1), 200);
const OUT = "reports";
const WAYS = ["left alone", "scrolled", "scrolled, late scripts"];
const ERROR_SCREEN = /(This page|The site) hit a problem/;

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

async function load(browser, run) {
  const way = WAYS[run % WAYS.length];
  const result = { run, way, errors: [], reports: [], scripts: [] };
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  try {
    const page = await context.newPage();
    page.on("pageerror", (error) =>
      result.errors.push(error.stack || String(error))
    );
    page.on("console", (message) => {
      if (message.type() === "error") {
        result.errors.push(message.text());
      }
    });
    page.on("response", (response) => {
      if (response.request().resourceType() === "script") {
        result.scripts.push(`${response.status()} ${response.url()}`);
      }
    });
    await page.route("**/api/client-errors", (route) => {
      result.reports.push(route.request().postData());
      return route.fulfill({ status: 204 });
    });
    if (way === WAYS[2]) {
      await page.route("**/_next/static/**/*.js", async (route) => {
        await pause(Math.random() * 1500);
        await route.continue().catch(() => undefined);
      });
    }

    const answer = await page.goto(URL_TO_OPEN, { waitUntil: "commit" });
    result.status = answer?.status();
    // The extras load in three quiet moments after the page has loaded
    for (let i = 0; i < 40; i++) {
      if (way !== WAYS[0]) {
        await page.mouse.wheel(0, 300);
      }
      await pause(250);
    }
    const text = await page.locator("body").innerText();
    result.title = await page.title();
    result.broken = ERROR_SCREEN.test(text);
    if (result.broken) {
      await page.screenshot({ path: `${OUT}/run-${run}.png` });
    }
  } catch (error) {
    result.failed = String(error);
  } finally {
    await context.close();
  }
  result.ok =
    !(result.failed || result.broken) &&
    result.status === 200 &&
    ![...result.errors, ...result.reports].some((text) =>
      /is not a function/.test(text ?? "")
    );
  return result;
}

mkdirSync(OUT, { recursive: true });
const browser = await webkit.launch();
const version = browser.version();
const results = [];
for (let run = 0; run < RUNS; run++) {
  const result = await load(browser, run);
  results.push(result);
  console.log(`${result.ok ? "ok  " : "FAIL"} ${run} ${result.way}`);
  if (!result.ok) {
    console.log(JSON.stringify({ ...result, scripts: undefined }, null, 2));
  }
}
await browser.close();
writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2));

const bad = results.filter((result) => !result.ok);
const summary = [
  `## WebKit ${version}: ${bad.length} of ${RUNS} loads failed`,
  "",
  URL_TO_OPEN,
  "",
  "| Visitor | Loads | Failed |",
  "| --- | --- | --- |",
  ...WAYS.map((way) => {
    const mine = results.filter((result) => result.way === way);
    return `| ${way} | ${mine.length} | ${mine.filter((r) => !r.ok).length} |`;
  }),
].join("\n");
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
}
process.exitCode = bad.length ? 1 : 0;
