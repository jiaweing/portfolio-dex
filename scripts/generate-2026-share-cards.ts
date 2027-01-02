import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer";
import type {
  Ink,
  ShareCard,
} from "@/components/wrapped-2026/share/share-config";
import type { CardFormat } from "@/components/wrapped-2026/share/share-formats";
import type { CalendarDay } from "@/lib/wrapped-2026-contributions";
import { followersOn, SOCIAL_2026 } from "@/lib/wrapped-2026-social";
import { STYLE } from "./share-cards-style";

/* Draws the share cards for /2026 into public/2026/og, four per card: a
   1200 x 630 card for link previews and posts, a 1080 x 1080 square and a
   1080 x 1350 portrait for feeds, and a 1080 x 1920 story. The square and
   portrait are posters that lead with the card's brag in the third person
   ("Jia Wei spent $172.5K on AI in 2026"), so whoever posts one is telling
   it. They are printed in the page's own art: cream paper, warm ink, the
   seven spot inks, the sunburst and hard offset shadows.

   bun scripts/generate-2026-share-cards.ts [slug ...] [format ...]
   (from the repo root)

   With no arguments it first saves the GitHub calendars of the year again
   (data/contributions-2026*.json) with their sum (data/wrapped-2026-totals.json)
   and then draws every card in every format. Commit it all: the page, the meta
   tags and the share texts read those files, so they say what the cards say.
   With arguments it draws only those cards, from the files as they are, so one
   redrawn card never disagrees with the rest.

   Puppeteer uses its own Chrome, or the one in PUPPETEER_EXECUTABLE_PATH. */

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, "public");
/** Card slugs and formats, in any order: "bill square portrait" */
const ARGS = process.argv.slice(2);

/* ---------- The calendars ---------- */

const API_URL =
  process.env.GITHUB_CONTRIBUTIONS_API_URL ||
  "https://github-contributions-api.jogruber.de";
const DAYS_IN_2026 = 365;

const sum = (days: CalendarDay[]) => days.reduce((n, d) => n + d.count, 0);

/** An account's 2026 from the API, refused if it looks cut short */
async function fetchCalendar(account: string, saved: CalendarDay[]) {
  const res = await fetch(`${API_URL}/v4/${account}?y=2026`);
  if (!res.ok) {
    throw new Error(`Contributions API responded ${res.status} for ${account}`);
  }
  const { contributions } = (await res.json()) as {
    contributions: CalendarDay[];
  };
  const days = contributions
    .filter((d) => d.date.startsWith("2026"))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (days.length !== DAYS_IN_2026 || sum(days) < sum(saved)) {
    throw new Error(
      `${account}: ${days.length} days and ${sum(days)} contributions, less than the ${sum(saved)} already saved`
    );
  }
  return days;
}

const readDays = (file: string) =>
  JSON.parse(fs.readFileSync(file, "utf8")) as CalendarDay[];

const writeDays = (file: string, days: CalendarDay[]) => {
  const rows = days.map(
    (d) => `  { "date": "${d.date}", "count": ${d.count}, "level": ${d.level} }`
  );
  fs.writeFileSync(file, `[\n${rows.join(",\n")}\n]\n`);
};

/** Saves both calendars again and the sums that go with them, or nothing */
async function refreshCalendars() {
  const mainFile = path.join(ROOT, "data/contributions-2026.json");
  const hqFile = path.join(ROOT, "data/contributions-2026-amajorhq.json");
  const main = await fetchCalendar("jiaweing", readDays(mainFile));
  const hq = await fetchCalendar("amajorhq", readDays(hqFile));
  writeDays(mainFile, main);
  // The second account has few active days, so only those are kept
  writeDays(
    hqFile,
    hq.filter((d) => d.count > 0)
  );
  const totals = {
    contributions: sum(main) + sum(hq),
    followers: followersOn(SOCIAL_2026.at(-1)),
  };
  fs.writeFileSync(
    path.join(ROOT, "data/wrapped-2026-totals.json"),
    `${JSON.stringify(totals, null, 2)}\n`
  );
  console.log(`Saved ${totals.contributions} contributions`);
}

if (ARGS.length === 0) {
  await refreshCalendars();
}

// The cards print the saved sums, so they are only read in now
const { ALL_CARDS, CARD_DIR, isMainCard } = await import(
  "@/components/wrapped-2026/share/share-config"
);
const { cardImagePath, cardThumbPath, FORMATS } = await import(
  "@/components/wrapped-2026/share/share-formats"
);
const { sharePath } = await import(
  "@/components/wrapped-2026/share/share-links"
);

/* ---------- The pieces of a card ---------- */

const esc = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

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

/* ---------- 1080 x 1080 and 1080 x 1350 ---------- */

/** The brag: "Jia Wei spent", the number huge, and the rest on a plate */
function brag(
  card: ShareCard,
  z: { lead: number; value: number; tail: number; gap: number }
) {
  const b = card.brag;
  if (!b) {
    return `<div style="margin-top:${z.gap}px">${title(card, z.value * 0.5, 888)}</div>`;
  }
  return `<p class="title" data-fit="888" style="margin-top:${z.gap}px;font-size:${z.lead}px;text-shadow:none">${esc(b.lead)}</p>
    <p class="big" data-fit="900" style="margin-top:${z.gap * 0.25}px;font-size:${z.value}px;text-shadow:0.045em 0.045em 0 var(--accent)">${esc(b.value)}</p>
    <div style="align-self:flex-start;margin-top:${z.gap * 0.5}px;padding:0.2em 0.5em 0.08em;background:var(--accent);border:4px solid var(--ink);border-radius:16px;box-shadow:10px 10px 0 var(--ink);rotate:-1.5deg">
      <p class="title" data-fit="820" style="font-size:${z.tail}px;text-shadow:none">${esc(b.tail)}</p>
    </div>`;
}

/** Under the pills: the brag and the chips, or for the recap its title and
    the patch notes */
function posterBody(card: ShareCard, tall: boolean) {
  if (!card.brag) {
    return `<div style="margin-top:${tall ? 56 : 36}px">${title(card, 130, 888)}</div>
      <div style="position:relative;margin:${tall ? 60 : 36}px 14px 0;rotate:1.5deg">${statCard(card, tall ? 1.42 : 1.16, 760)}</div>`;
  }
  const z = tall
    ? { lead: 72, value: 330, tail: 60, gap: 92 }
    : { lead: 60, value: 280, tail: 50, gap: 48 };
  return `${brag(card, z)}
    <div class="chips" style="margin-top:${tall ? 84 : 56}px;gap:${tall ? 20 : 16}px;font-size:${tall ? 31 : 26}px">${chips(card)}</div>`;
}

/** Along the bottom: the note in the margin, and the sticker beside it */
function posterBase(card: ShareCard, tall: boolean) {
  const size = tall ? 210 : 190;
  const own = card.brag?.sticker ?? card.sticker;
  const stick =
    card.brag && own
      ? `<div style="position:relative;width:${size}px;height:${size}px">${sticker({ ...card, sticker: own }, size, "inset:0;rotate:9deg")}</div>`
      : "";
  return `<div style="position:relative;display:flex;align-items:flex-end;justify-content:space-between;margin-top:auto">
    <p class="hand scrap" style="margin-bottom:12px;font-size:${tall ? 44 : 40}px;rotate:-3deg">${esc(card.note)}</p>
    ${stick}
  </div>`;
}

function poster(card: ShareCard, format: "square" | "portrait") {
  const tall = format === "portrait";
  const { width, height } = FORMATS[format];
  const chapter = isMainCard(card)
    ? ""
    : `<span class="pill" style="font-size:21px">${esc(card.chapter)}</span>`;

  // The sunburst rises from under the footer and fades out upwards, so it
  // never cuts a hard line through the poster
  return `<body style="width:${width}px;height:${height}px;--accent:${inkVar(card.ink)}">
    <div class="rays" style="left:0;right:0;bottom:92px;height:${tall ? 560 : 360}px;--at:50% 125%;--from:2deg;mask-image:linear-gradient(transparent, #000 55%)"></div>
    <div style="position:absolute;left:84px;right:84px;top:${tall ? 96 : 76}px;bottom:142px;display:flex;flex-direction:column">
      <div class="pills"><span class="pill pill--foil" style="font-size:21px">Jia Wei Ng · 2026 Wrapped</span>${chapter}</div>
      ${posterBody(card, tall)}
      ${posterBase(card, tall)}
    </div>
    <div class="foot" style="height:92px;padding:0 64px">
      <b style="font-size:34px">${esc(pretty(card))}</b>
      <em style="font-size:30px">2026 Wrapped</em>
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
  const pickedFormats = ARGS.filter((a): a is CardFormat => a in FORMATS);
  const slugs = ARGS.filter((a) => !(a in FORMATS));
  const only = {
    formats: pickedFormats.length
      ? pickedFormats
      : (Object.keys(FORMATS) as CardFormat[]),
  };
  const cards = slugs.length
    ? ALL_CARDS.filter((c) => slugs.includes(c.slug))
    : ALL_CARDS;
  fs.mkdirSync(path.join(PUBLIC, CARD_DIR), { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  const page = await browser.newPage();

  for (const card of cards) {
    const draw: Record<CardFormat, () => string> = {
      wide: () => wide(card),
      square: () => poster(card, "square"),
      portrait: () => poster(card, "portrait"),
      story: () => story(card),
    };
    for (const format of only.formats) {
      const { width, height } = FORMATS[format];
      const html = draw[format]();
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
      // The square, small, for the card picker in the share menu
      if (format === "square") {
        const thumb = path.join(PUBLIC, cardThumbPath(card));
        await page.screenshot({
          path: thumb as `${string}.webp`,
          type: "webp",
          quality: 82,
          clip: { x: 0, y: 0, width, height, scale: 0.25 },
        });
      }
    }
  }

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
