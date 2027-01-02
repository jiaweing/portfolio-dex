// The sliding tabs of the site, moved with real touches and checked by where
// things are on the screen. drawer-check.mjs next to it runs these.

import { atRest, desktop } from "./drawer-tabs-rest.mjs";
import { check, drag, H, open, pause, shot, tap } from "./drawer-touch.mjs";

const W = 390;

// `at` is which tabs on the page, counted from the top. `own` is something in
// the content that keeps its own moves to the side.
const PLACES = [
  { name: "projects", path: "/projects", at: 0 },
  { name: "docs", path: "/ui/drawer", at: 0 },
  { name: "command", path: "/ui/drawer", at: 1, own: "code", ownOnly: true },
  { name: "about", path: "/about", at: 0 },
  { name: "setup", path: "/setup", at: 0 },
  { name: "blog", path: "/blog", at: 0 },
];

const PATHS = new Set(PLACES.map((place) => place.path));

/** Where the tabs, their mark and their panes are, as the visitor sees them */
const look = (page, at) =>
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
      return { x: b.left + b.width / 2, y: b.top + b.height / 2, left: b.left, top: b.top, bottom: b.bottom, width: b.width, height: b.height };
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
      full: el.textContent.trim().length + el.querySelectorAll("img, button, svg").length,
      ...box(el),
    }));
    return {
      tabs: tabs.map(box),
      names: tabs.map((el) => el.dataset.tab),
      active: tabs.findIndex((el) => el.matches('[aria-selected="true"], [aria-pressed="true"]')),
      fill: getComputedStyle(tabs.find((el) => el.matches('[aria-selected="true"], [aria-pressed="true"]')) ?? bar).backgroundColor,
      mark: shown(mark) ? { ...box(mark), fill: getComputedStyle(mark).backgroundColor } : null,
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
async function rest(page, at) {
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
const spot = (page, at) =>
  page.evaluate(
    ([index, height]) => {
      const frame = document.querySelectorAll('[data-slot="slide-frame"]')[index];
      const box = frame.getBoundingClientRect();
      const free = (x, y) => {
        let el = document.elementFromPoint(x, y);
        if (!(el && frame.contains(el))) {
          return false;
        }
        for (; el !== frame; el = el.parentElement) {
          const style = getComputedStyle(el);
          const moves = el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(style.overflowX);
          if (moves || !/^(auto|manipulation)$/.test(style.touchAction) || el.matches("input, canvas, iframe")) {
            return false;
          }
        }
        return true;
      };
      for (let y = Math.max(box.top, 70) + 8; y < Math.min(box.bottom, height - 90); y += 6) {
        if ([60, 200, 330].every((x) => free(x, y))) {
          return y;
        }
      }
      return null;
    },
    [at, H]
  );

/** The same, for a step that cannot do without it */
async function firm(page, at) {
  const y = await spot(page, at);
  if (y === null) {
    throw new Error("No place for the finger");
  }
  return y;
}

/** Brings the tabs to the upper part of the screen */
async function bring(page, at) {
  await page.evaluate((index) => {
    const bar = document.querySelectorAll('[data-slot="tab-mark"]')[index].parentElement;
    scrollBy({ behavior: "instant", top: bar.getBoundingClientRect().top - 150 });
  }, at);
  await pause(500);
}

/** A finger that stays down until `up`. */
function finger({ cdp }, y) {
  const send = (type, points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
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
const film = (page, at, ms = 900) =>
  page.evaluate(
    ([index, time]) => {
      const mark = document.querySelectorAll('[data-slot="tab-mark"]')[index];
      const frame = document.querySelectorAll('[data-slot="slide-frame"]')[index];
      window.__film = [];
      const end = performance.now() + time;
      const see = () => {
        const m = mark.getBoundingClientRect();
        window.__film.push({
          x: new DOMMatrix(getComputedStyle(frame.firstElementChild).transform).e,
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
const filmed = (page) => page.evaluate(() => window.__film);

const near = (a, b, by = 3) => Math.abs(a - b) <= by;
const round = (value) => Math.round(value * 10) / 10;
const clean = (now) => now.left.length === 0;
const press = async (tools, at, index) => {
  // A visitor moves a bar that scrolls until the tab is on the screen
  await tools.page.evaluate(
    ([bar, tab]) => {
      const row = document.querySelectorAll('[data-slot="tab-mark"]')[bar].parentElement;
      const box = row.querySelectorAll("[data-tab]")[tab].getBoundingClientRect();
      if (box.left < 0 || box.right > innerWidth) {
        row.scrollBy({ behavior: "instant", left: box.left + box.width / 2 - innerWidth / 2 });
      }
    },
    [at, index]
  );
  await pause(100);
  const now = await look(tools.page, at);
  await tap(tools, now.tabs[index]);
};

/** Opens a tab by its button and waits for it */
async function pick(tools, at, index) {
  await press(tools, at, index);
  return rest(tools.page, at);
}

async function halfway(tools, { name, at }) {
  const { page } = tools;
  const before = await look(page, at);
  const y = await spot(page, at);
  check(`${name}: a place for the finger`, y !== null, y);
  if (y === null) {
    return;
  }
  const one = finger(tools, y);
  await one.down(335);
  await one.go(335 - 8 - before.frame.width * 0.45, 900);
  await pause(250);
  const now = await look(page, at);
  const share = -movedBy(now.track) / before.frame.width;
  const [from, to] = [before.tabs[0], before.tabs[1]];
  const wanted = { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share };
  check(`${name}: the content stops halfway with the finger`, share > 0.35 && share < 0.5, `${Math.round(share * 100)}% of the way`);
  // A bar that scrolls moves with the finger too, so the mark is held against the tabs as they are now
  const moved = { x: now.tabs[0].x - from.x, y: now.tabs[0].y - from.y };
  check(
    `${name}: the mark is as far between the two tabs`,
    now.mark && near(now.mark.x, wanted.x + moved.x) && near(now.mark.y, wanted.y + moved.y),
    now.mark && `mark ${round(now.mark.x)}, ${round(now.mark.y)}; tabs ${round(now.tabs[0].x)}, ${round(now.tabs[0].y)} and ${round(now.tabs[1].x)}, ${round(now.tabs[1].y)}`
  );
  check(`${name}: the mark has the fill of the active tab`, now.mark?.fill === before.fill, `${now.mark?.fill}, at rest ${before.fill}`);
  const [here, beside] = [0, 1].map((i) => now.panes.find((el) => el.tab === now.names[i]));
  check(
    `${name}: both contents are on the screen, one next to the other`,
    here && beside && near(beside.left - here.left, before.frame.width) && here.left < 0 && beside.left < W,
    now.panes.map((el) => `${el.tab} from ${Math.round(el.left)}`).join(", ")
  );
  check(`${name}: the next one has its content, out of reach`, beside?.full > 0 && beside.inert, `${beside?.full} of text and parts, inert ${beside?.inert}`);
  await shot(page, `tabs-${name}-halfway`);
  await one.go(335 - 8 - before.frame.width * 0.25, 500);
  await pause(200);
  await one.up();
  const after = await rest(page, at);
  check(`${name}: a short slow pull springs back`, after.active === 0 && clean(after), `tab ${after.active}, left over: ${after.left}`);
  check(`${name}: at rest it is as it was`, near(after.frame.height, before.frame.height, 1) && near(after.panes[0].left, before.panes[0].left, 1), `${round(before.frame.height)} and ${round(after.frame.height)} tall`);
}

/** How far a track is moved, out of its style */
const movedBy = (style) => Number.parseFloat(/translateX\((-?[\d.]+)px/.exec(style)?.[1] ?? "0");

async function ends(tools, { name, at }) {
  const { page } = tools;
  const last = (await look(page, at)).tabs.length - 1;
  for (const [what, index, from, to] of [
    ["first", 0, 60, 300],
    ["last", last, 330, 90],
  ]) {
    const before = await pick(tools, at, index);
    const y = await spot(page, at);
    if (y === null) {
      check(`${name}: a place for the finger at the ${what} tab`, false);
      continue;
    }
    const one = finger(tools, y);
    await one.down(from);
    await one.go(to, 500);
    await pause(200);
    const now = await look(page, at);
    const x = movedBy(now.track);
    await one.up();
    const after = await rest(page, at);
    check(
      `${name}: the ${what} tab gives way and comes back`,
      Math.abs(x) > 30 && Math.abs(x) < 90 && now.panes.length === 1 && after.active === index && clean(after),
      `moved ${Math.round(x)}px, mark ${round(now.mark?.width)} of ${round(before.tabs[index].width)} wide, then tab ${after.active} with ${after.left.join(", ") || "nothing"} left over`
    );
  }
}

async function slides(tools, place) {
  const { name, at, ownOnly } = place;
  const { page } = tools;
  await bring(page, at);
  const start = await look(page, at);
  check(`${name}: tabs are there, still and clean`, start && start.active === 0 && clean(start), start && `${start.names.join(", ")}; left over: ${start.left}`);
  if (!start) {
    return;
  }
  await shot(page, `tabs-${name}`);

  if (name === "blog") {
    const over = await page.locator('[data-pane="list"]').evaluate((pane) => {
      const edge = pane.getBoundingClientRect().right;
      return Math.max(...[...pane.querySelectorAll("article")].map((row) => row.getBoundingClientRect().right - edge));
    });
    check("blog: every row ends at the edge of the list", over < 1, `${Math.round(over)} px past it`);
  }

  if (!ownOnly) {
    await halfway(tools, place);
    let y = await firm(page, at);
    const speed = await drag(tools, { x: 320, y }, { x: 110, y: y + 6 }, 160);
    let now = await rest(page, at);
    check(`${name}: a flick opens the next tab`, now.active === 1 && clean(now), `tab ${now.active}, left over: ${now.left}; ${speed}`);
    await shot(page, `tabs-${name}-next`);
    await bring(page, at);
    y = await spot(page, at);
    if (y === null) {
      console.log(`${name}: all of the second tab has its own moves`);
      now = await pick(tools, at, 0);
    } else {
      await drag(tools, { x: 80, y }, { x: 300, y: y + 6 }, 160);
      now = await rest(page, at);
    }
    check(`${name}: and a flick back the one before`, now.active === 0 && clean(now), `tab ${now.active}, left over: ${now.left}`);
    await ends(tools, place);
    await bring(page, at);
  }

  const away = Math.min(2, start.tabs.length - 1);
  await pick(tools, at, 0);
  const before = await look(page, at);
  await film(page, at);
  await press(tools, at, away);
  await pause(950);
  const seen = await filmed(page);
  const now = await rest(page, at);
  const between = seen.filter(({ x }) => Math.abs(x) > 4 && Math.abs(x) < before.frame.width - 4).length;
  const marks = new Set(seen.filter(({ mark }) => mark).map(({ mark }) => `${Math.round(mark[0])} ${Math.round(mark[1])}`)).size;
  check(`${name}: a tap ${away} tabs further slides`, now.active === away && between > 2 && marks > 2 && clean(now), `${between} places of the content and ${marks} of the mark on the way, then tab ${now.active}, left over: ${now.left}`);
  await pick(tools, at, 0);

  if (!ownOnly) {
    await scrolled(tools, place);
  }
}

async function scrolled(tools, { name, at }) {
  const { page } = tools;
  const before = await look(page, at);
  let y = await firm(page, at);
  // Down the page, with the finger starting on the content
  const from = Math.min(H - 110, Math.max(y, Math.min(before.frame.bottom, H) - 60));
  const under = (spotY) =>
    page.evaluate((fingerY) => {
      const el = document.elementFromPoint(200, fingerY);
      return el && `${el.outerHTML.slice(0, 160)} in ${el.closest("[data-slot], section, nav")?.outerHTML.slice(0, 120)}`;
    }, spotY);
  const met = await under(from);
  await drag(tools, { x: 200, y: from }, { x: 190, y: from - 330 }, 350);
  await pause(1300);
  let now = await look(page, at);
  if (now.scroll <= before.scroll + 60) {
    console.log(`${name}: from ${from} the finger met ${met}`);
    const other = await under(450);
    await drag(tools, { x: 200, y: 450 }, { x: 190, y: 150 }, 350);
    await pause(1300);
    console.log(`${name}: from 450 it scrolls to ${(await look(page, at)).scroll}, on ${other}`);
  }
  const room = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  check(`${name}: a finger up the content scrolls the page`, now.active === 0 && (now.scroll > before.scroll + 60 || room - before.scroll < 60), `${before.scroll} to ${now.scroll}, tab ${now.active}`);
  await page.evaluate(
    ([index]) => {
      const frame = document.querySelectorAll('[data-slot="slide-frame"]')[index];
      scrollBy({ behavior: "instant", top: frame.getBoundingClientRect().top + Math.min(600, frame.offsetHeight / 2) });
    },
    [at]
  );
  await pause(600);
  const deep = await look(page, at);
  y = await spot(page, at);
  if (y === null) {
    check(`${name}: a place for the finger further down`, false);
    return;
  }
  await drag(tools, { x: 320, y }, { x: 110, y: y + 4 }, 160);
  now = await rest(page, at);
  const top = now.panes[0].top;
  check(
    `${name}: from a scrolled page the next content starts on top, under its tabs`,
    now.active === 1 && top >= 0 && top < H * 0.6 && now.bar.top >= 0 && now.bar.bottom <= top + 1,
    `content at ${Math.round(deep.panes[0].top)} before, at ${Math.round(top)} after; tabs at ${Math.round(now.bar.top)}`
  );
  await shot(page, `tabs-${name}-from-scrolled`);
}

/** What moves to the side by itself keeps doing that */
async function keeps(tools, name, at, target) {
  const { page } = tools;
  await target.scrollIntoViewIfNeeded();
  await pause(400);
  const box = await target.boundingBox();
  const left = () =>
    target.evaluate((el) => {
      let box = el;
      while (box && !(box.scrollWidth > box.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(box).overflowX))) {
        box = box.parentElement;
      }
      return box ? box.scrollLeft : null;
    });
  const before = await left();
  if (before === null) {
    console.log(`${name}: fits its box, so it has nothing to scroll`);
    return;
  }
  const active = (await look(page, at)).active;
  const y = box.y + box.height / 2;
  await drag(tools, { x: 300, y }, { x: 120, y: y + 3 }, 350);
  await pause(900);
  const now = await look(page, at);
  check(`${name}: a line that scrolls to the side still does`, (await left()) > before + 20 && now.active === active && clean(now), `${before} to ${await left()}, tab ${now.active}`);
}

/** The card stack turns its own cards under a finger */
async function stack(tools) {
  const { page } = tools;
  await bring(page, 0);
  await pick(tools, 0, 1);
  const swiper = page.locator(".swiper:visible").first();
  if ((await swiper.count()) === 0) {
    check("projects: the card stack is there", false);
    return;
  }
  const box = await swiper.boundingBox();
  const card = () => page.evaluate(() => [...document.querySelectorAll(".swiper")].find((el) => el.offsetWidth)?.swiper?.activeIndex);
  const before = await card();
  const y = Math.min(box.y + box.height / 2, H - 120);
  await drag(tools, { x: 290, y }, { x: 90, y: y + 4 }, 260);
  await pause(1000);
  const now = await rest(page, 0);
  check("projects: a finger on the stack turns a card, not the tab", now.active === 1 && (await card()) !== before, `card ${before} to ${await card()}, tab ${now.active}`);
  await shot(page, "tabs-projects-stack");
}

/** All the sliding tabs on a phone */
export async function tabs() {
  for (const place of PLACES) {
    const tools = await open(place.path);
    try {
      await slides(tools, place);
      if (place.own) {
        const line = tools.page.locator('[data-slot="slide-frame"]').nth(place.at).locator(place.own).first();
        await keeps(tools, place.name, place.at, line);
      }
      if (place.name === "projects") {
        await stack(tools);
      }
    } catch (error) {
      check(`${place.name}: ran to the end`, false, error.stack);
    }
    await tools.context.close();
  }
  await atRest(PATHS, "phone");
}

/** For a visitor who asked for less motion, and on a wide screen: no slide */
async function jumps(what, options, turn) {
  for (const { name, path, at } of PLACES) {
    const tools = await open(path, options);
    const { page } = tools;
    await bring(page, at);
    await film(page, at, 1100);
    const done = await turn(tools, name, at);
    if (done) {
      await pause(1100);
      const seen = await filmed(page);
      const now = await look(page, at);
      check(`${what} ${name}: opens the tab at once`, now.active === 1 && clean(now) && seen.every(({ x, mark }) => x === 0 && !mark), `tab ${now.active}, ${seen.filter(({ x }) => x !== 0).length} of ${seen.length} frames moved, left over: ${now.left}`);
    }
    await tools.context.close();
  }
}

export const calmTabs = () =>
  jumps("calm", { reducedMotion: "reduce" }, async (tools, name, at) => {
    if (name === "command") {
      await press(tools, at, 1);
      return true;
    }
    const y = await firm(tools.page, at);
    await drag(tools, { x: 320, y }, { x: 110, y: y + 4 }, 160);
    return true;
  });

export async function wideTabs() {
  await jumps("desktop", desktop, async ({ page }, name, at) => {
    const now = await look(page, at);
    await page.mouse.click(now.tabs[1].x, now.tabs[1].y);
    await pause(500);
    await shot(page, `tabs-desktop-${name}`);
    return true;
  });
  await atRest(PATHS, "desktop");
}
