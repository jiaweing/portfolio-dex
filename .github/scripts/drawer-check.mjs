// Moves the site's phone drawers with real touches and takes pictures. Run by
// .github/workflows/drawer-check.yml, which installs playwright next to a copy
// of this file. PART picks what to look at and the theme, such as long-dark.

import { appendFileSync, writeFileSync } from "node:fs";
import {
  appears,
  browser,
  CARD,
  check,
  drag,
  H,
  inside,
  isFull,
  isHalf,
  look,
  middle,
  middleOf,
  open,
  PART,
  pause,
  results,
  say,
  settle,
  shot,
  THEME,
  tap,
} from "./drawer-touch.mjs";

const STRICT = process.env.STRICT !== "false";
const POST = "/blog/credit-card-strategy-in-2026-singapore";

/** Half, full, scrolling, half, closed: the same for every long drawer */
async function wholeTrip(tools, name, begin) {
  const { page } = tools;
  await begin();
  let at = await appears(page);
  check(`${name}: opens at about half`, isHalf(at) && inside(at), say(at));
  check(`${name}: starts at its first line`, at?.scroll === 0, at?.scroll);
  await shot(page, `${name}-half`);
  if (!at) {
    return;
  }

  await tap(tools, at.handle);
  at = await settle(page);
  check(`${name}: a tap on the handle makes it full`, isFull(at), say(at));
  await pause(600);
  await tap(tools, at.handle);
  at = await settle(page);
  check(`${name}: another tap makes it half`, isHalf(at), say(at));
  await pause(600);

  const x = 195;
  let finger = await drag(tools, { x, y: 740 }, { x, y: 390 }, 700);
  at = await settle(page);
  check(`${name}: a pull up makes it full`, isFull(at), `${say(at)}; ${finger}`);
  check(`${name}: the pull did not scroll it`, at?.scroll === 0, at?.scroll);
  check(`${name}: its end is on the screen`, inside(at), say(at));
  await shot(page, `${name}-full`);
  await pause(600);

  const room = at?.room ?? 0;
  if (room > 60) {
    finger = await drag(tools, { x, y: 700 }, { x, y: 350 }, 500);
    await pause(700);
    at = await settle(page);
    check(
      `${name}: at full height the content scrolls`,
      isFull(at) && at.scroll > 40,
      `${say(at)}; ${finger}`
    );
    const before = at?.scroll ?? 0;
    finger = await drag(tools, { x, y: 400 }, { x, y: 440 }, 300, 100);
    at = await settle(page);
    check(
      `${name}: pulling down inside the list scrolls back, not the drawer`,
      isFull(at) && at.scroll < before,
      `${before} to ${say(at)}; ${finger}`
    );
    for (let i = 0; i < 8 && (await look(page))?.scroll > 0; i++) {
      await drag(tools, { x, y: 300 }, { x, y: 700 }, 250);
      await pause(900);
    }
    at = await settle(page);
    check(
      `${name}: scrolling to the top leaves it full`,
      isFull(at) && at.scroll === 0,
      say(at)
    );
  }
  finger = await drag(tools, { x, y: 300 }, { x, y: 620 }, 600);
  at = await settle(page);
  check(
    `${name}: a pull down at the top makes it half`,
    isHalf(at),
    `${say(at)}; ${finger}`
  );
  await pause(600);
  finger = await drag(tools, { x, y: 560 }, { x, y: 790 }, 450);
  await pause(900);
  at = await settle(page);
  check(`${name}: another pull closes it`, at === null, `${say(at)}; ${finger}`);
}

async function closesSlowly(tools, name, begin) {
  await begin();
  let at = await appears(tools.page);
  const finger = await drag(
    tools,
    { x: 195, y: at.handle.y },
    { x: 195, y: at.handle.y + 190 },
    1500,
    200
  );
  await pause(900);
  at = await settle(tools.page);
  check(
    `${name}: a slow pull closes it too`,
    at === null,
    `${say(at)}; ${finger}`
  );
}

async function long() {
  const tools = await open("/projects");
  const { page } = tools;
  const project = page.locator('a[href^="/projects/"]:visible').first();
  await wholeTrip(tools, "project", () => tap(tools, project));
  check("project: the address went back", page.url().endsWith("/projects"), page.url());
  await pause(800);
  await closesSlowly(tools, "project", () => tap(tools, project));
  await pause(800);
  check("project: one step back only", page.url().endsWith("/projects"), page.url());

  await tap(tools, project);
  await settle(page);
  const picture = page.locator(`${CARD} [aria-haspopup="dialog"]:has(img):visible, ${CARD} button:has(img):visible`).first();
  if (await picture.count()) {
    await tap(tools, picture);
    await pause(1200);
    await shot(page, "project-picture");
    const viewer = await page.evaluate(() => {
      const box = document
        .querySelector("[data-ramka-content]")
        ?.getBoundingClientRect();
      return box ? [box.top, box.left, box.width, box.height].join() : "none";
    });
    check("project: its pictures open over the whole screen", viewer === `0,0,390,${H}`, viewer);
    await page.keyboard.press("Escape");
    await pause(900);
    const at = await settle(page);
    check("project: closing the picture keeps the drawer", isHalf(at) || isFull(at), say(at));
  } else {
    console.log("no picture to open in this project");
  }
  await tools.context.close();

  const post = await open(POST);
  const contents = post.page.getByRole("button", { name: "Table of contents" });
  await wholeTrip(post, "contents", async () => tap(post, await middleOf(contents)));
  await post.context.close();
}

async function form() {
  const tools = await open("/ui/guestbook");
  const { page } = tools;
  const sign = page.getByRole("button", { name: "Sign the guestbook" }).first();
  const begin = () => tap(tools, sign);
  await begin();
  let at = await appears(page);
  check("form: opens at about half", isHalf(at), say(at));
  check("form: its button is on the screen at half", at?.footer?.bottom <= at?.bottom && inside(at), `button ${JSON.stringify(at?.footer)}, ${say(at)}`);
  await shot(page, "form-half");

  const pad = page.locator(`${CARD} [data-vaul-no-drag]`).first();
  const ink = await middleOf(pad);
  await drag(tools, { x: ink.x - 60, y: ink.y - 15 }, { x: ink.x + 60, y: ink.y + 25 }, 400);
  let now = await settle(page);
  check("form: drawing does not move the drawer", now?.top === at?.top, `${at?.top} to ${now?.top}`);

  await tap(tools, at.handle);
  at = await settle(page);
  check("form: its button is on the screen at full", isFull(at) && at.footer.bottom <= at.bottom && inside(at), `button ${JSON.stringify(at?.footer)}, ${say(at)}`);
  await shot(page, "form-full");
  await pause(600);
  await tap(tools, at.handle);
  await settle(page);
  await pause(600);

  const field = page.locator(`${CARD} input`).first();
  await tap(tools, field);
  at = await settle(page);
  check("form: typing in a field makes it full", isFull(at) && at.focus === "INPUT", `${say(at)}, focus ${at?.focus}`);
  await page.keyboard.type("A visitor");
  await shot(page, "form-focused");

  // No real keyboard shows in a test browser. This makes the part of the
  // screen that can be seen as small as an open keyboard leaves it.
  await page.evaluate(() => {
    const seen = window.visualViewport;
    Object.defineProperty(seen, "height", { configurable: true, get: () => 510 });
    seen.dispatchEvent(new Event("resize"));
  });
  at = await settle(page);
  check("form: stays above a keyboard (made up, 334px)", at && at.bottom <= 510 && at.top > 0 && at.footer.bottom <= at.bottom, `${say(at)}, button ${JSON.stringify(at?.footer)}`);
  await page.evaluate(() => {
    delete window.visualViewport.height;
    window.visualViewport.dispatchEvent(new Event("resize"));
  });
  at = await settle(page);
  check("form: comes back down after it", inside(at), say(at));
  await tools.context.close();

  const search = await open("/");
  await wholeTrip(search, "search", async () =>
    tap(search, await middleOf(search.page.getByRole("button", { name: /^Search/ }).first()))
  );
  await tap(search, await middleOf(search.page.getByRole("button", { name: /^Search/ }).first()));
  at = await settle(search.page);
  await tap(search, await middleOf(search.page.locator(`${CARD} input`).first()));
  at = await settle(search.page);
  check("search: typing makes it full", isFull(at), say(at));
  await search.page.keyboard.type("blog");
  await settle(search.page);
  await shot(search.page, "search-typing");
  await search.context.close();
}

async function short() {
  const tools = await open(POST);
  const { page } = tools;
  const copy = page.getByRole("button", { name: "Copy page" }).first();
  await tap(tools, copy);
  let at = await settle(page);
  check("menu: keeps its own height", at && !at.tall && at.top > H * 0.45 && inside(at), say(at));
  await shot(page, "menu");
  await drag(tools, { x: 195, y: at.top + 60 }, { x: 195, y: 260 }, 500);
  let now = await settle(page);
  check("menu: cannot be pulled taller", now?.top === at.top, `${at.top} to ${now?.top}`);
  await pause(600);
  const finger = await drag(tools, { x: 195, y: at.top + 40 }, { x: 195, y: at.top + 240 }, 400);
  await pause(900);
  now = await settle(page);
  check("menu: a pull down closes it", now === null, `${say(now)}; ${finger}`);
  await pause(500);
  await closesSlowly(tools, "menu", () => tap(tools, copy));
  await tools.context.close();

  const home = await open("/");
  for (const name of [/eggs|secrets/i, /visitors|stats|live/i]) {
    const button = home.page.locator('[data-site-chrome="controls"]').getByRole("button", { name }).first();
    if (await button.isVisible().catch(() => false)) {
      await tap(home, await middleOf(button));
      at = await settle(home.page);
      check(`panel ${name}: on the screen`, at && inside(at) && at.top > H * 0.42, say(at));
      await shot(home.page, `panel-${String(name).replace(/\W+/g, "-").slice(1, 8)}`);
      await home.page.keyboard.press("Escape");
      await pause(900);
    }
  }
  await home.context.close();
  await demo();
}

/** The component page's own example: a long list and a button under it */
async function demo() {
  const tools = await open("/ui/drawer");
  const { page } = tools;
  const button = page.getByRole("button", { name: "Plan the walk" }).first();
  if ((await button.count()) === 0) {
    check("demo: is on its page", false, "no button");
    return;
  }
  await tap(tools, button);
  const shown = (at) => at && inside(at) && at.footer?.bottom <= at.bottom;
  let at = await appears(page);
  check("demo: its button is on the screen at half", isHalf(at) && shown(at), `button ${JSON.stringify(at?.footer)}, ${say(at)}`);
  await shot(page, "footer-half");
  await drag(tools, { x: 195, y: 600 }, { x: 195, y: 250 }, 700);
  at = await settle(page);
  check("demo: its button is on the screen at full", isFull(at) && shown(at), `button ${JSON.stringify(at?.footer)}, ${say(at)}`);
  await shot(page, "footer-full");
  await tools.context.close();
}

async function swipe() {
  const tools = await open("/projects");
  const { page } = tools;
  const tab = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('[data-slot="tabs-trigger"]')].findIndex(
        (el) => el.getAttribute("aria-selected") === "true"
      )
    );
  await drag(tools, { x: 320, y: 420 }, { x: 90, y: 430 }, 220);
  await pause(1200);
  check("projects: a swipe left opens the next tab", (await tab()) === 1, await tab());
  await shot(page, "swipe-projects");
  await tap(tools, await middleOf(page.locator('[data-slot="tabs-trigger"]').first()));
  await pause(800);
  await drag(tools, { x: 200, y: 700 }, { x: 180, y: 400 }, 300);
  await pause(800);
  check("projects: scrolling does not change the tab", (await tab()) === 0, await tab());
  await page.evaluate(() => window.scrollTo(0, 0));
  await tap(tools, await middleOf(page.locator('[data-slot="tabs-trigger"]').last()));
  await pause(1500);
  await drag(tools, { x: 70, y: 260 }, { x: 320, y: 270 }, 220);
  await pause(1200);
  check("projects: a swipe right opens the tab before", (await tab()) === 1, await tab());
  await tools.context.close();

  const about = await open("/about");
  const north = about.page.locator('[role="tabpanel"]:visible').first();
  const picked = () =>
    about.page.evaluate(
      () => document.querySelector('.ab-north-tab[aria-selected="true"]')?.textContent
    );
  const first = await picked();
  let at = await middle(north);
  await drag(about, { x: 320, y: at.y }, { x: 90, y: at.y + 8 }, 220);
  await pause(700);
  const second = await picked();
  check("about: a swipe left reads the next of the three", first !== second, `${first} to ${second}`);
  await shot(about.page, "swipe-mission");
  await drag(about, { x: 80, y: at.y }, { x: 320, y: at.y + 8 }, 220);
  await pause(700);
  check("about: a swipe right goes back", (await picked()) === first, await picked());

  const top = () =>
    about.page.evaluate(
      () => document.querySelector('.ab-card[data-place="0"] .ab-card-name')?.textContent
    );
  const card = await top();
  at = await middle(about.page.locator('.ab-card[data-place="0"]'));
  await drag(about, { x: 300, y: at.y }, { x: 90, y: at.y + 8 }, 220);
  await pause(900);
  const next = await top();
  check("about: a swipe left shows the next card", card !== next, `${card} to ${next}`);
  await shot(about.page, "swipe-cards");
  await drag(about, { x: 90, y: at.y }, { x: 300, y: at.y + 8 }, 220);
  await pause(900);
  check("about: a swipe right shows the card before", (await top()) === card, await top());
  await about.context.close();
}

/** For a visitor who asked for less motion */
async function calm() {
  const tools = await open("/projects", { reducedMotion: "reduce" });
  const project = tools.page.locator('a[href^="/projects/"]:visible').first();
  await tap(tools, project);
  await pause(1500);
  let at = await look(tools.page);
  check("calm: opens at half", isHalf(at), say(at));
  check("calm: does not slide", at?.transition === "none", at?.transition);
  await tap(tools, at.handle);
  await pause(80);
  at = await look(tools.page);
  check("calm: full at once", isFull(at), say(at));
  await pause(700);
  await drag(tools, { x: 195, y: at.handle.y }, { x: 195, y: at.handle.y + 330 }, 600);
  await pause(80);
  at = await look(tools.page);
  check("calm: half at once", isHalf(at), say(at));
  await pause(700);
  await drag(tools, { x: 195, y: at.handle.y }, { x: 195, y: at.handle.y + 250 }, 400);
  await pause(900);
  check("calm: closes", (await settle(tools.page)) === null);
  await tools.context.close();
}

async function wide() {
  const sizes = {
    desktop: { viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
    ipad: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
  };
  for (const [name, size] of Object.entries(sizes)) {
    const press = (tools, target) =>
      size.hasTouch ? target.tap() : target.click();
    for (const [what, path, button] of [
      ["form", "/ui/guestbook", (page) => page.getByRole("button", { name: "Sign the guestbook" }).first()],
      ["project", "/projects", (page) => page.locator('a[href^="/projects/"]:visible').first()],
      ["menu", POST, (page) => page.getByRole("button", { name: "Copy page" }).first()],
      ["search", "/", (page) => page.getByRole("button", { name: /^Search/ }).first()],
      ["contents", POST, (page) => page.getByRole("button", { name: "Table of contents" })],
    ]) {
      if (what === "contents" && name === "desktop") {
        continue;
      }
      const tools = await open(path, size);
      await press(tools, button(tools.page));
      await pause(1500);
      const at = await look(tools.page);
      check(`${name} ${what}: no phone drawer`, !at?.sheet, at ? `side drawer ${at.left} to ${at.right}` : "no drawer");
      await shot(tools.page, `${name}-${what}`);
      await tools.context.close();
    }
  }
}

const parts = { long, form, short, swipe, calm, wide };
try {
  await parts[PART]();
} catch (error) {
  check(`${PART}: ran to the end`, false, error.stack);
}
await browser.close();

const lines = results.map((r) => `| ${r.ok ? "ok" : "**no**"} | ${r.name} | ${r.detail.replace(/\|/g, "/").split("\n")[0]} |`);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `### ${PART}, ${THEME}\n\n| | Check | Seen |\n|---|---|---|\n${lines.join("\n")}\n`
  );
}
writeFileSync("out/report.json", JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.ok).length;
console.log(`${results.length - failed} of ${results.length} held`);
process.exit(failed && STRICT ? 1 : 0);
