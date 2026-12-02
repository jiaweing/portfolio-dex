// Screenshots of the same pages on two sites (PR build and live) for comparison.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const [base, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const PAGES = [
  ["home", "/", 3000],
  ["blog", "/blog", 3000],
  ["blog-post", "/blog/bto-timeline-guide-for-2026", 3000],
  ["contributions", "/contributions", 3000],
  ["guestbook", "/guestbook", 3000],
  ["books", "/books", 3000],
  ["projects", "/projects", 3000],
  ["components", "/components", 3000],
  ["setup", "/setup", 3000],
  ["wrapped-2025", "/2025", 4000],
  ["component-signature-pad", "/components/signature-pad", 3000],
  ["wrapped-2026", "/2026", 5000],
  ["room", "/2026#room", 15_000],
];
const browser = await chromium.launch({
  args: [
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});
for (const [name, route, wait] of PAGES) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    colorScheme: "dark",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  try {
    await page.goto(base + route, {
      waitUntil: "networkidle",
      timeout: 60_000,
    });
    await page.waitForTimeout(wait);
    await page.screenshot({
      path: `${out}/${name}.png`,
      fullPage: name !== "room",
    });
    console.log(
      `${name}: ok${errors.length ? ` errors: ${errors.join(" | ")}` : ""}`
    );
  } catch (e) {
    console.log(`${name}: FAILED ${String(e).slice(0, 200)}`);
  }
  await page.close();
}
await browser.close();
