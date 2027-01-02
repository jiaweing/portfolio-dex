// Reads where the sliding tabs are and puts a finger on them. Used by
// drawer-tabs.mjs.

import { H, pause, tap } from "./drawer-touch.mjs";

/** Where the tabs, their mark and their panes are, as the visitor sees them */
export const look = (page, at) =>
  page.evaluate((index) => {
    const mark = document.querySelectorAll('[data-slot="tab-mark"]')[index];
    const frame = document.querySelectorAll('[data-slot="slide-frame"]')[index];
    if (!(mark && frame)) {
      return null;
    }
    const bar = mark.parentElement;
    const track = frame.firstElementChild;
    const box = (el) => {
      const b = el.getBoundingClientRect();
      return {
        x: b.left + b.width / 2,
        y: b.top + b.height / 2,
        left: b.left,
        top: b.top,
        bottom: b.bottom,
        width: b.width,
        height: b.height,
      };
    };
    const shown = (el) => {
      const style = getComputedStyle(el);
      return style.display !== "none" && style.visibility !== "hidden";
    };
    const tabs = [...bar.querySelectorAll("[data-tab]")];
    const panes = [...track.children].filter(shown).map((el) => ({
      tab: el.dataset.pane,
      inert: el.inert,
      placed: el.style.position,
      full:
        el.textContent.trim().length +
        el.querySelectorAll("img, button, svg").length,
      ...box(el),
    }));
    return {
      tabs: tabs.map(box),
      names: tabs.map((el) => el.dataset.tab),
      active: tabs.findIndex((el) =>
        el.matches('[aria-selected="true"], [aria-pressed="true"]')
      ),
      fill: getComputedStyle(
        tabs.find((el) =>
          el.matches('[aria-selected="true"], [aria-pressed="true"]')
        ) ?? bar
      ).backgroundColor,
      mark: shown(mark)
        ? { ...box(mark), fill: getComputedStyle(mark).backgroundColor }
        : null,
      bar: box(bar),
      frame: box(frame),
      panes,
      track: track.getAttribute("style") ?? "",
      left: [
        bar.dataset.sliding !== undefined && "data-sliding",
        frame.style.overflow && "overflow",
        frame.style.height && "height",
        track.style.transform && "transform",
        track.style.position && "position",
        mark.style.left && "mark place",
        shown(mark) && "mark",
        tabs.some((el) => el.style.color) && "tab colour",
        panes.length !== 1 && `${panes.length} panes`,
        panes.some((el) => el.inert || el.placed) && "parked pane",
        track.getAnimations().length > 0 && "animation",
      ].filter(Boolean),
      scroll: Math.round(scrollY),
    };
  }, at);

/** Waits until nothing slides */
export async function rest(page, at) {
  let now = await look(page, at);
  for (let i = 0; i < 30 && now?.left.length; i++) {
    await pause(100);
    now = await look(page, at);
  }
  await pause(120);
  return look(page, at);
}

/** A height on the content where a finger at both sides meets nothing that
    moves to the side by itself */
export const spot = (page, at) =>
  page.evaluate(
    ([index, height]) => {
      const frame = document.querySelectorAll('[data-slot="slide-frame"]')[
        index
      ];
      const box = frame.getBoundingClientRect();
      const free = (x, y) => {
        let el = document.elementFromPoint(x, y);
        if (!(el && frame.contains(el))) {
          return false;
        }
        for (; el !== frame; el = el.parentElement) {
          const style = getComputedStyle(el);
          const moves =
            el.scrollWidth > el.clientWidth + 1 &&
            /auto|scroll/.test(style.overflowX);
          if (
            moves ||
            !/^(auto|manipulation)$/.test(style.touchAction) ||
            el.matches("input, canvas, iframe")
          ) {
            return false;
          }
        }
        return true;
      };
      for (
        let y = Math.max(box.top, 70) + 8;
        y < Math.min(box.bottom, height - 90);
        y += 6
      ) {
        if ([60, 200, 330].every((x) => free(x, y))) {
          return y;
        }
      }
      return null;
    },
    [at, H]
  );

/** The same, for a step that cannot do without it */
export async function firm(page, at) {
  const y = await spot(page, at);
  if (y === null) {
    throw new Error("No place for the finger");
  }
  return y;
}

/** Brings the tabs to the upper part of the screen */
export async function bring(page, at) {
  await page.evaluate((index) => {
    const bar = document.querySelectorAll('[data-slot="tab-mark"]')[index]
      .parentElement;
    scrollBy({
      behavior: "instant",
      top: bar.getBoundingClientRect().top - 150,
    });
  }, at);
  await pause(500);
}

/** A finger that stays down until `up`. */
export function finger({ cdp }, y) {
  const send = (type, points) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
  let x = 0;
  return {
    async down(from) {
      x = from;
      await send("touchStart", [{ x, y, id: 1 }]);
    },
    async go(to, ms) {
      const from = x;
      const steps = Math.max(Math.round(ms / 16), 2);
      for (let i = 1; i <= steps; i++) {
        x = from + ((to - from) * i) / steps;
        await Promise.all([send("touchMove", [{ x, y, id: 1 }]), pause(16)]);
      }
    },
    up: () => send("touchEnd", []),
  };
}

/** Writes down where the content and the mark are in each frame for a while */
export const film = (page, at, ms = 900) =>
  page.evaluate(
    ([index, time]) => {
      const mark = document.querySelectorAll('[data-slot="tab-mark"]')[index];
      const frame = document.querySelectorAll('[data-slot="slide-frame"]')[
        index
      ];
      window.__film = [];
      const end = performance.now() + time;
      const see = () => {
        const m = mark.getBoundingClientRect();
        window.__film.push({
          x: new DOMMatrix(getComputedStyle(frame.firstElementChild).transform)
            .e,
          mark: m.width ? [m.left + m.width / 2, m.top + m.height / 2] : null,
        });
        if (performance.now() < end) {
          requestAnimationFrame(see);
        }
      };
      see();
    },
    [at, ms]
  );
export const filmed = (page) => page.evaluate(() => window.__film);

export const near = (a, b, by = 3) => Math.abs(a - b) <= by;
export const round = (value) => Math.round(value * 10) / 10;
export const clean = (now) => now.left.length === 0;
export const press = async (tools, at, index) => {
  // A visitor moves a bar that scrolls until the tab is on the screen
  await tools.page.evaluate(
    ([bar, tab]) => {
      const row = document.querySelectorAll('[data-slot="tab-mark"]')[bar]
        .parentElement;
      const box = row
        .querySelectorAll("[data-tab]")
        [tab].getBoundingClientRect();
      if (box.left < 0 || box.right > innerWidth) {
        row.scrollBy({
          behavior: "instant",
          left: box.left + box.width / 2 - innerWidth / 2,
        });
      }
    },
    [at, index]
  );
  await pause(100);
  const now = await look(tools.page, at);
  await tap(tools, now.tabs[index]);
};

/** Opens a tab by its button and waits for it */
export async function pick(tools, at, index) {
  await press(tools, at, index);
  return rest(tools.page, at);
}
