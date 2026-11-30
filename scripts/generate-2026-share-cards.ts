import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer";
import {
  ALL_CARDS,
  CARD_DIR,
  cardImagePath,
  type Ink,
  isMainCard,
  type ShareCard,
  sharePath,
} from "@/components/wrapped-2026/share/share-config";

/* Draws the share cards for /2026 into public/2026/og: a 1200 x 630 card for
   link previews and posts, and a 1080 x 1920 story for each chapter. They
   are printed in the page's own art: cream paper, warm ink, the seven spot
   inks, the sunburst and hard offset shadows.

   bun scripts/generate-2026-share-cards.ts [slug ...]   (from the repo root)

   Puppeteer uses its own Chrome, or the one in PUPPETEER_EXECUTABLE_PATH. */

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, "public");
const FONTS = path.join(ROOT, "components", "wrapped-2026", "share", "fonts");

const font = (file: string) =>
  `url(data:font/woff;base64,${fs.readFileSync(path.join(FONTS, file)).toString("base64")}) format("woff")`;

const esc = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const STYLE = `
@font-face { font-family: "Dela Gothic One"; src: ${font("dela-gothic-one-latin-400-normal.woff")}; }
@font-face { font-family: "Bricolage Grotesque"; font-weight: 500; src: ${font("bricolage-grotesque-latin-500-normal.woff")}; }
@font-face { font-family: "Bricolage Grotesque"; font-weight: 800; src: ${font("bricolage-grotesque-latin-800-normal.woff")}; }
@font-face { font-family: "Gochi Hand"; src: ${font("gochi-hand-latin-400-normal.woff")}; }

:root {
  --amber: oklch(0.831 0.139 72);
  --pink: oklch(0.699 0.226 351.9);
  --magenta: oklch(0.674 0.289 320.6);
  --indigo: oklch(0.649 0.189 276);
  --cyan: oklch(0.878 0.138 202.9);
  --green: oklch(0.896 0.184 152.9);
  --lime: oklch(0.938 0.2 122.8);
  --ink: oklch(0.2 0.02 62);
  --paper: oklch(0.955 0.032 88);
  --paper-3: oklch(0.985 0.016 90);
  --dim: oklch(0.43 0.03 62);
  --foil: linear-gradient(90deg in oklch, var(--amber) 0%, var(--pink) 14%, var(--magenta) 29%, var(--indigo) 43%, var(--cyan) 57%, var(--green) 71%, var(--lime) 86%, var(--amber) 100%);
  --rays-stops:
    var(--amber) 0deg 5.4deg, transparent 5.4deg 12.857deg,
    var(--pink) 12.857deg 18.257deg, transparent 18.257deg 25.714deg,
    var(--magenta) 25.714deg 31.114deg, transparent 31.114deg 38.571deg,
    var(--indigo) 38.571deg 43.971deg, transparent 43.971deg 51.428deg,
    var(--cyan) 51.428deg 56.828deg, transparent 56.828deg 64.285deg,
    var(--green) 64.285deg 69.685deg, transparent 69.685deg 77.142deg,
    var(--lime) 77.142deg 82.542deg, transparent 82.542deg 90deg;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: var(--paper); }
body {
  position: relative;
  overflow: hidden;
  color: var(--ink);
  font-family: "Bricolage Grotesque", sans-serif;
  font-weight: 500;
  -webkit-font-smoothing: antialiased;
}
.rays { position: absolute; overflow: hidden; }
.rays::before {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-conic-gradient(from var(--from, 0deg) at var(--at), var(--rays-stops));
}
.pills { display: flex; gap: 14px; align-items: center; }
.pill {
  display: inline-flex;
  align-items: center;
  padding: 0.42em 0.85em 0.36em;
  font-family: "Dela Gothic One", sans-serif;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  line-height: 1;
  white-space: nowrap;
  background: var(--accent);
  border: 3px solid var(--ink);
  border-radius: 999px;
  box-shadow: 4px 4px 0 var(--ink);
}
.pill--foil { background: var(--foil); }
.title {
  font-family: "Dela Gothic One", sans-serif;
  line-height: 0.95;
  text-transform: uppercase;
  white-space: nowrap;
  text-shadow: 0.07em 0.07em 0 var(--accent);
}
.title span { display: block; }
.lede { font-weight: 500; line-height: 1.3; }
.hand { font-family: "Gochi Hand", cursive; line-height: 1.1; }
.scrap { padding: 0.08em 0.4em 0.14em; background: var(--paper); border-radius: 6px; box-shadow: 3px 3px 0 color-mix(in oklch, var(--ink) 18%, transparent); }
.chips { display: flex; flex-wrap: wrap; gap: 12px; }
.chip {
  display: inline-flex;
  gap: 0.5em;
  align-items: center;
  padding: 0.38em 0.75em;
  font-weight: 800;
  line-height: 1.1;
  white-space: nowrap;
  background: var(--paper-3);
  border: 3px solid var(--ink);
  border-radius: 12px;
  box-shadow: 4px 4px 0 var(--ink);
}
.chip i {
  flex: none;
  width: 0.62em;
  height: 0.62em;
  background: var(--dot);
  border: 2px solid var(--ink);
  border-radius: 50%;
}
.card {
  position: relative;
  background: var(--paper-3);
  border: 4px solid var(--ink);
  border-radius: 22px;
  box-shadow: 12px 12px 0 var(--ink);
}
.kicker {
  font-family: "Dela Gothic One", sans-serif;
  color: var(--dim);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  line-height: 1;
  white-space: nowrap;
}
.big {
  font-family: "Dela Gothic One", sans-serif;
  line-height: 1;
  white-space: nowrap;
  text-shadow: 0.05em 0.05em 0 var(--accent);
}
.rule { border-top: 3px dashed var(--ink); }
.sticker {
  position: absolute;
  display: grid;
  place-content: center;
  text-align: center;
  background: var(--accent);
  border: 4px solid var(--ink);
  border-radius: 50%;
  box-shadow: 6px 6px 0 var(--ink);
}
.sticker b { font-family: "Dela Gothic One", sans-serif; font-weight: 400; line-height: 1; white-space: nowrap; }
.sticker span { white-space: nowrap; }
.sticker span { font-family: "Gochi Hand", cursive; line-height: 1; }
.mark {
  display: inline-block;
  padding: 0.3em 0.55em 0.24em;
  font-family: "Dela Gothic One", sans-serif;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  line-height: 1;
  background: var(--mark);
  border: 3px solid var(--ink);
  border-radius: 6px;
}
.foot {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--ink);
  color: var(--paper);
}
.foot::before {
  content: "";
  position: absolute;
  inset: -8px 0 auto;
  height: 8px;
  background: var(--foil);
}
.foot b { font-weight: 800; }
.foot em { font-family: "Dela Gothic One", sans-serif; font-style: normal; color: var(--lime); letter-spacing: 0.06em; text-transform: uppercase; }
.url {
  display: inline-block;
  padding: 0.35em 0.9em 0.4em;
  font-weight: 800;
  color: var(--paper);
  background: var(--ink);
  border-radius: 999px;
  box-shadow: 8px 8px 0 var(--accent);
}
`;

const inkVar = (ink: Ink) => `var(--${ink})`;
/** The chip dots walk the inks, starting after the card's own */
const DOTS: Ink[] = ["lime", "pink", "cyan", "amber"];

const pretty = (card: ShareCard) => `jiaweing.com${sharePath(card)}`;

function chips(card: ShareCard) {
  return card.chips
    .map(
      (c, i) =>
        `<span class="chip" style="--dot:${inkVar(DOTS[i % DOTS.length] ?? "lime")}"><i></i>${esc(`${c.value} ${c.label}`)}</span>`
    )
    .join("");
}

function sticker(card: ShareCard, size: number, place: string) {
  if (!card.sticker) {
    return "";
  }
  return `<div class="sticker" style="width:${size}px;height:${size}px;${place}">
    <b data-fit="${Math.round(size * 0.74)}" style="font-size:${size * 0.27}px">${esc(card.sticker.value)}</b>
    <span style="font-size:${size * 0.15}px">${esc(card.sticker.label)}</span>
  </div>`;
}

function statCard(card: ShareCard, s: number, fit: number) {
  if (card.notes) {
    return `<div class="card" style="padding:${24 * s}px ${30 * s}px ${26 * s}px">
      ${card.notes
        .map(
          (n, i) => `<div style="margin-top:${i ? 16 * s : 0}px">
            <span class="mark" style="--mark:${inkVar(n.ink)};font-size:${15 * s}px">${esc(n.head)}</span>
            <p style="margin-top:${7 * s}px;font-size:${19 * s}px;font-weight:500;line-height:1.22">${esc(n.text)}</p>
          </div>`
        )
        .join("")}
    </div>`;
  }
  return `<div class="card" style="padding:${30 * s}px ${36 * s}px ${30 * s}px">
    <p class="kicker" data-fit="${card.sticker ? fit - 90 * s : fit}" style="font-size:${17 * s}px">${esc(card.bigLabel)}</p>
    <p class="big" data-fit="${fit}" style="margin-top:${16 * s}px;font-size:${110 * s}px">${esc(card.big)}</p>
    <div class="rule" style="margin-top:${18 * s}px"></div>
    <p style="margin-top:${14 * s}px;font-size:${22 * s}px;font-weight:500;line-height:1.25">${esc(card.bigFoot)}</p>
  </div>`;
}

function title(card: ShareCard, size: number, fit: number) {
  return `<h1 class="title" data-fit="${fit}" style="font-size:${size}px">${card.lines
    .map((l) => `<span>${esc(l)}</span>`)
    .join("")}</h1>`;
}

/* Sizes in px of the main card's pieces, one set per format: "2026", the
   "Wrapped" plate under it and the note in the margin, then the stat card
   with its label, the big number and the stamp under it */
const MAIN_WIDE = {
  yearTop: 22,
  year: 150,
  plateTop: 16,
  platePad: "10px 26px 4px",
  plateBorder: 4,
  plateRadius: 18,
  plateShadow: 10,
  word: 78,
  noteTop: 30,
  note: 34,

  cardPad: "28px 30px 30px",
  label: 17,
  bigTop: 16,
  big: 100,
  stampTop: 18,
  stampPad: "8px 18px 4px",
  stamp: 30,
  stampBorder: 3,
  stampRadius: 10,
  stampShadow: 4,
};

type MainSizes = typeof MAIN_WIDE;

const MAIN_STORY: MainSizes = {
  yearTop: 44,
  year: 230,
  plateTop: 22,
  platePad: "14px 36px 6px",
  plateBorder: 5,
  plateRadius: 24,
  plateShadow: 14,
  word: 118,
  noteTop: 44,
  note: 50,

  cardPad: "44px 48px 48px",
  label: 26,
  bigTop: 22,
  big: 170,
  stampTop: 24,
  stampPad: "12px 26px 6px",
  stamp: 44,
  stampBorder: 4,
  stampRadius: 14,
  stampShadow: 6,
};

/** The main card's "2026 Wrapped" lockup and the note under it */
function lockup(card: ShareCard, z: MainSizes) {
  return `<h1 class="title" style="margin-top:${z.yearTop}px;font-size:${z.year}px;line-height:0.9">2026</h1>
    <div style="display:inline-block;margin-top:${z.plateTop}px;padding:${z.platePad};background:var(--lime);border:${z.plateBorder}px solid var(--ink);border-radius:${z.plateRadius}px;box-shadow:${z.plateShadow}px ${z.plateShadow}px 0 var(--ink);rotate:-1.5deg">
      <span class="title" style="font-size:${z.word}px;text-shadow:none">Wrapped</span>
    </div>
    <p class="hand" style="margin-top:${z.noteTop}px;font-size:${z.note}px;rotate:-1.5deg">${esc(card.note)}</p>`;
}

/** The main card's stat card: the big number with its stamp */
function mainStat(card: ShareCard, z: MainSizes) {
  return `<div class="card" style="padding:${z.cardPad};text-align:center">
    <p class="kicker" style="font-size:${z.label}px">${esc(card.bigLabel)}</p>
    <p class="big" style="margin-top:${z.bigTop}px;font-size:${z.big}px">${esc(card.big)}</p>
    <p style="display:inline-block;margin-top:${z.stampTop}px;padding:${z.stampPad};font-family:'Dela Gothic One';font-size:${z.stamp}px;background:var(--pink);border:${z.stampBorder}px solid var(--ink);border-radius:${z.stampRadius}px;box-shadow:${z.stampShadow}px ${z.stampShadow}px 0 var(--ink)">${esc(card.bigFoot)}</p>
  </div>`;
}

/* ---------- 1200 x 630 ---------- */

function wide(card: ShareCard) {
  const isMain = isMainCard(card);
  const pills = isMain
    ? `<span class="pill pill--foil" style="font-size:17px">Jia Wei Ng</span>`
    : `<span class="pill pill--foil" style="font-size:15px">Jia Wei Ng · 2026 Wrapped</span>
       <span class="pill" style="font-size:15px">${esc(card.chapter)}</span>`;

  const left = isMain
    ? `<div style="position:absolute;left:56px;top:46px;width:600px">
        <div class="pills">${pills}</div>
        ${lockup(card, MAIN_WIDE)}
        <p class="lede" style="margin-top:10px;font-size:22px;max-width:540px">${esc(card.lede)}</p>
      </div>`
    : `<div style="position:absolute;left:56px;top:46px;width:560px">
        <div class="pills">${pills}</div>
        <div style="margin-top:28px">${title(card, 84, 600)}</div>
        <p class="lede" style="margin-top:20px;font-size:25px;max-width:540px">${esc(card.lede)}</p>
        ${card.chips.length ? `<div class="chips" style="margin-top:24px;font-size:17px;max-width:560px">${chips(card)}</div>` : ""}
        ${card.notes ? `<p class="hand" style="margin-top:34px;font-size:34px;rotate:-3deg;display:inline-block">${esc(card.note)}</p>` : ""}
      </div>`;

  const right = isMain
    ? `<div style="position:absolute;right:62px;top:62px;width:400px;rotate:2deg">
        ${mainStat(card, MAIN_WIDE)}
      </div>
      <div class="chips" style="position:absolute;right:56px;top:372px;width:380px;flex-direction:column;align-items:flex-end;font-size:19px">${chips(card)}</div>`
    : `<div style="position:absolute;right:66px;top:${card.notes ? 50 : 128}px;width:${card.notes ? 460 : 420}px;rotate:${card.notes ? 1.5 : -2.5}deg">
        ${statCard(card, 1, 340)}
        ${sticker(card, 136, "top:-76px;right:-46px;rotate:9deg")}
      </div>
      ${card.notes ? "" : `<p class="hand scrap" style="position:absolute;right:96px;top:440px;font-size:30px;rotate:-4deg">${esc(card.note)}</p>`}`;

  return `<body style="width:1200px;height:630px;--accent:${inkVar(card.ink)}">
    <div class="rays" style="left:620px;top:0;right:0;bottom:76px;--at:88% 44%;--from:4deg"></div>
    ${left}
    ${right}
    <div class="foot" style="height:76px;padding:0 54px">
      <b style="font-size:29px">${esc(pretty(card))}</b>
      <em style="font-size:27px">2026 Wrapped</em>
    </div>
  </body>`;
}

/* ---------- 1080 x 1920 ---------- */

function story(card: ShareCard) {
  const isMain = isMainCard(card);
  const pills = `<span class="pill pill--foil" style="font-size:24px">Jia Wei Ng</span>
    <span class="pill" style="font-size:24px">${esc(isMain ? "A Major year" : card.chapter)}</span>`;

  const head = isMain
    ? lockup(card, MAIN_STORY)
    : `<div style="margin-top:44px">${title(card, 150, 888)}</div>`;

  const card_ = isMain ? mainStat(card, MAIN_STORY) : statCard(card, 1.55, 720);

  return `<body style="width:1080px;height:1920px;--accent:${inkVar(card.ink)}">
    <div class="rays" style="left:0;right:0;bottom:0;height:880px;--at:50% 118%;--from:3deg"></div>
    <div style="position:absolute;left:96px;right:96px;top:200px;bottom:150px;display:flex;flex-direction:column">
      <div class="pills">${pills}</div>
      ${head}
      <p class="lede" style="margin-top:34px;font-size:40px;max-width:${card.sticker ? 760 : 888}px">${esc(card.lede)}</p>
      <div style="position:relative;margin:${card.sticker ? 128 : 84}px 18px 0;rotate:${card.notes ? 1.5 : -2.5}deg">
        ${card_}
        ${sticker(card, 200, "top:-108px;right:-50px;rotate:9deg")}
      </div>
      ${isMain ? "" : `<p class="hand scrap" style="align-self:flex-end;margin:50px 30px 0 0;font-size:46px;rotate:-4deg">${esc(card.note)}</p>`}
      <div class="chips" style="margin-top:${isMain ? 70 : 40}px;justify-content:center;gap:18px;font-size:30px">${chips(card)}</div>
      <div style="margin-top:auto;text-align:center"><span class="url" style="font-size:44px">${esc(pretty(card))}</span></div>
    </div>
  </body>`;
}

/* Shrinks a title or number until its widest line fits its box */
const FIT = `
for (const el of document.querySelectorAll("[data-fit]")) {
  const max = Number(el.dataset.fit);
  let size = parseFloat(getComputedStyle(el).fontSize);
  el.style.width = "max-content";
  while (el.getBoundingClientRect().width > max && size > 8) {
    size -= size > 40 ? 2 : 0.5;
    el.style.fontSize = size + "px";
  }
  el.style.width = "";
}
`;

async function main() {
  const only = process.argv.slice(2);
  const cards = only.length
    ? ALL_CARDS.filter((c) => only.includes(c.slug))
    : ALL_CARDS;
  fs.mkdirSync(path.join(PUBLIC, CARD_DIR), { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
  });
  const page = await browser.newPage();

  for (const card of cards) {
    for (const [format, html, width, height] of [
      ["wide", wide(card), 1200, 630],
      ["story", story(card), 1080, 1920],
    ] as const) {
      await page.setViewport({ width, height, deviceScaleFactor: 1 });
      await page.setContent(
        `<!doctype html><html><head><meta charset="utf-8"><style>${STYLE}</style></head>${html}</html>`,
        { waitUntil: "load" }
      );
      await page.evaluate("document.fonts.ready.then(() => true)");
      await page.evaluate(FIT);
      const file = path.join(PUBLIC, cardImagePath(card, format));
      await page.screenshot({ path: file as `${string}.png`, type: "png" });
      console.log(`${path.relative(ROOT, file)}  ${width} x ${height}`);
    }
  }

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
