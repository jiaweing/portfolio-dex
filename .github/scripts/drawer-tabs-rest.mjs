// Whether pages with sliding tabs look at rest as they do on the live site,
// for drawer-tabs.mjs next to it.

import { writeFileSync } from "node:fs";
import { browser, check, open, pause, THEME } from "./drawer-touch.mjs";

const LIVE = "https://jiaweing.com";

export const desktop = {
  viewport: { width: 1440, height: 900 },
  isMobile: false,
  hasTouch: false,
  deviceScaleFactor: 1,
};

/** Holds a change that is not live yet against the live site, before anything
    is touched. On the live site there is nothing to hold it against. */
export async function atRest(paths, what) {
  if (!process.env.SITE || process.env.SITE === LIVE) {
    return;
  }
  const options = what === "desktop" ? desktop : {};
  const paper = await (await browser.newContext()).newPage();
  for (const path of paths) {
    const places = [];
    const pictures = [];
    for (const site of [LIVE, process.env.SITE]) {
      const tools = await open(new URL(path, site).href, {
        ...options,
        reducedMotion: "reduce",
      });
      const { page } = tools;
      await pause(1500);
      places.push(
        await page.evaluate(() =>
          [...document.querySelectorAll("body *")]
            .filter((el) =>
              el.matches(
                "h1, h2, h3, [role='tab'], [aria-pressed], [role='tabpanel'], li, img, code, [data-slot]:not([data-slot='tab-mark'], [data-slot='slide-frame'], [data-slot='tabs-panels'])"
              )
            )
            .map((el) => {
              const b = el.getBoundingClientRect();
              return [
                el.tagName,
                ...[b.left, b.top, b.width, b.height].map(Math.round),
              ].join(" ");
            })
        )
      );
      pictures.push((await page.screenshot()).toString("base64"));
      await tools.context.close();
    }
    const [old, now] = places;
    const moved = old.filter((line, i) => line !== now[i]);
    check(
      `${what} ${path}: everything stands where it did`,
      old.length === now.length && moved.length === 0,
      `${old.length} and ${now.length} parts, ${moved.length} moved${moved.length ? `: ${moved[0]} is now ${now[old.indexOf(moved[0])]}` : ""}`
    );
    const changed = await paper.evaluate(async (both) => {
      const [{ data: a, height }, { data: b }] = await Promise.all(
        both.map(async (data) => {
          const image = new Image();
          image.src = `data:image/png;base64,${data}`;
          await image.decode();
          const canvas = new OffscreenCanvas(image.width, image.height);
          const to = canvas.getContext("2d");
          to.drawImage(image, 0, 0);
          return to.getImageData(0, 0, image.width, image.height);
        })
      );
      let count = 0;
      const width = a.length / 4 / height;
      const where = { left: width, top: height, right: 0, bottom: 0 };
      for (let i = 0; i < a.length; i += 4) {
        if (
          Math.abs(a[i] - b[i]) +
            Math.abs(a[i + 1] - b[i + 1]) +
            Math.abs(a[i + 2] - b[i + 2]) >
          30
        ) {
          count++;
          const x = (i / 4) % width;
          const y = Math.floor(i / 4 / width);
          where.left = Math.min(where.left, x);
          where.right = Math.max(where.right, x);
          where.top = Math.min(where.top, y);
          where.bottom = Math.max(where.bottom, y);
        }
      }
      return { share: (count * 400) / a.length, where };
    }, pictures);
    check(
      `${what} ${path}: looks the same at rest, ${THEME}`,
      changed.share < 1,
      `${changed.share.toFixed(3)}% of the picture differs, in ${JSON.stringify(changed.where)}`
    );
    if (changed.share >= 1) {
      for (const [i, side] of ["live", "now"].entries()) {
        writeFileSync(
          `out/rest-${what}${path.replaceAll("/", "-")}-${side}-${THEME}.png`,
          Buffer.from(pictures[i], "base64")
        );
      }
    }
  }
}
