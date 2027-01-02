// Real touches, and where a drawer is, for drawer-check.mjs next to it.
//
// The finger is paced by the clock, not by how fast the browser answers, and
// its real speed is written down: a slow answer would otherwise turn a flick
// into a slow pull.

import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const SITE = process.env.SITE || "https://jiaweing.com";
export const [PART, THEME] = (process.env.PART || "long-light").split("-");
export const CARD = '[data-slot="drawer-content"]';
export const H = 844;

mkdirSync("out", { recursive: true });
export const pause = (ms) => new Promise((done) => setTimeout(done, ms));
export const results = [];

export function check(name, ok, detail = "") {
  results.push({ name, ok: Boolean(ok), detail: String(detail) });
  console.log(`${ok ? "ok  " : "FAIL"} ${name} ${detail}`);
}

// Letters are smoothed in grey, as on a phone. With colour this browser picks
// one or the other for a page, and two pictures of the same page differ.
export const browser = await chromium.launch({ args: ["--disable-lcd-text"] });

export async function open(path, options = {}) {
  const context = await browser.newContext({
    viewport: { width: 390, height: H },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    colorScheme: THEME,
    serviceWorkers: "block",
    ...options,
  });
  await context.addInitScript((theme) => {
    localStorage.setItem("theme", theme);
    // Its toast lies over the content, where a finger starts
    localStorage.setItem("has-seen-open-source-toast", "true");
  }, THEME);
  const page = await context.newPage();
  page.on("pageerror", (error) => console.log("page error:", error.message));
  await page.goto(new URL(path, SITE).href, { waitUntil: "load" });
  await pause(2500);
  const cdp = await context.newCDPSession(page);
  return { page, cdp, context };
}

export const shot = (page, name) =>
  page.screenshot({ path: `out/${name}-${THEME}.png` });

/** One finger from a to b. Returns its real time and speed. */
export async function drag({ cdp }, a, b, ms = 450, hold = 0) {
  const send = (type, points) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
  const sent = [];
  const began = performance.now();
  sent.push(send("touchStart", [{ x: a.x, y: a.y, id: 1 }]));
  const steps = Math.max(Math.round(ms / 16), 4);
  for (let i = 1; i <= steps; i++) {
    await pause(Math.max(began + (ms * i) / steps - performance.now(), 0));
    const part = i / steps;
    sent.push(
      send("touchMove", [
        { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part, id: 1 },
      ])
    );
  }
  await pause(hold);
  sent.push(send("touchEnd", []));
  const time = performance.now() - began;
  await Promise.all(sent);
  const distance = Math.hypot(b.x - a.x, b.y - a.y);
  return `${Math.round(distance)}px in ${Math.round(time)}ms, ${(distance / time).toFixed(2)}px/ms`;
}

/** A finger that goes down and up in one place */
export async function tap(tools, target) {
  const box = target.x === undefined ? await middle(target) : target;
  await tools.cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x, y: box.y, id: 1 }],
  });
  await pause(60);
  await tools.cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
}

export async function middle(locator) {
  await locator.waitFor({ state: "visible", timeout: 15_000 });
  await locator.scrollIntoViewIfNeeded();
  await pause(300);
  const box = await locator.boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Where the top drawer is, as the visitor sees it */
export function look(page) {
  return page.evaluate((selector) => {
    const card = [...document.querySelectorAll(selector)].at(-1);
    if (!card || card.dataset.state === "closed") {
      return null;
    }
    const style = getComputedStyle(card);
    const box = card.getBoundingClientRect();
    const cut = /inset\(([^)]*?)(?: round.*)?\)/.exec(style.clipPath);
    const sides = cut ? cut[1].split(" ").map(Number.parseFloat) : [0];
    const hidden = sides[2] ?? sides[0] ?? 0;
    const scrollers = [card, ...card.querySelectorAll("*")].filter((el) => {
      const flow = getComputedStyle(el).overflowY;
      return (
        (flow === "auto" || flow === "scroll") &&
        el.scrollHeight > el.clientHeight + 1 &&
        el.clientHeight > 60
      );
    });
    const place = (el) => {
      if (!el) {
        return null;
      }
      const at = el.getBoundingClientRect();
      return {
        top: Math.round(at.top),
        bottom: Math.round(at.bottom),
        x: at.left + at.width / 2,
        y: at.top + at.height / 2,
      };
    };
    return {
      top: Math.round(box.top),
      bottom: Math.round(box.bottom - hidden),
      left: Math.round(box.left),
      right: Math.round(box.right),
      tall: card.hasAttribute("data-tall"),
      sheet: card.hasAttribute("data-sheet"),
      scroll: Math.round(scrollers[0]?.scrollTop ?? 0),
      room: Math.round(
        scrollers[0] ? scrollers[0].scrollHeight - scrollers[0].clientHeight : 0
      ),
      transition: style.transitionProperty,
      handle: place(card.querySelector('[data-slot="drawer-handle"]')),
      footer: place(card.querySelector('[data-slot="drawer-footer"]')),
      focus: document.activeElement?.tagName,
      address: location.pathname,
    };
  }, CARD);
}

/** Waits for a drawer. Search loads its own on the first tap. */
export async function appears(page) {
  await page
    .locator(CARD)
    .last()
    .waitFor({ state: "visible", timeout: 6000 })
    .catch(() => console.log("no drawer came"));
  await pause(400);
  return settle(page);
}

/** Waits until the drawer stands still, then says where it is */
export async function settle(page) {
  let last = "";
  let same = 0;
  let now = null;
  for (let i = 0; i < 40 && same < 3; i++) {
    await pause(100);
    now = await look(page);
    const text = JSON.stringify(now);
    same = text === last ? same + 1 : 0;
    last = text;
  }
  return now;
}

export const isHalf = (at) => at && at.top > H * 0.42 && at.top < H * 0.58;
export const isFull = (at) => at && at.top > H * 0.02 && at.top < H * 0.1;
export const inside = (at) => at && at.bottom <= H && at.bottom > H * 0.9;
export const say = (at) =>
  at
    ? `top ${at.top} (${Math.round((1 - at.top / H) * 100)}% of the screen), bottom ${at.bottom}, scrolled ${at.scroll}`
    : "closed";

// A fixed button needs no scrolling to be reached
export async function middleOf(locator) {
  await locator.waitFor({ state: "visible", timeout: 15_000 });
  const box = await locator.boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}
