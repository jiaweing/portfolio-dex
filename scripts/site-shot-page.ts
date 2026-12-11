import fs from "node:fs";
import type { Browser, Page } from "puppeteer";

/* Page clean-up and checks for scripts/capture-site-shots.ts: clear the
   banners and pop-ups that cover a landing page, wait for its animations to
   come to rest, tell a usable photo from a blank or unstyled one, and tell
   whether two photos show the same colours. */

// Words on the button that closes a cookie banner, newsletter pop-up or
// similar overlay without signing up for anything
const DISMISS_WORDS =
  /^(reject( all| analytics)?|decline( all)?|deny|necessary only|only necessary|accept( all)?|allow all|agree|got it|ok(ay)?|close|dismiss|no,? thanks|not now|maybe later|i'?ll look around|continue to site|×|✕)$/i;

// Overlays that are still up after their buttons are pressed are hidden when
// they mention one of these
const OVERLAY_WORDS = /cookie|consent|privacy|subscribe|newsletter/i;

// Least visible text a landing page has when it shows anything at all
const MIN_VISIBLE_TEXT = 40;

// What an error page says. A page this short that says one of these is the
// error, not a landing page that mentions one.
const ERROR_WORDS =
  /\b404\b|not found|something('|’)?s not right|went wrong|roadblock|page (is )?unavailable|internal server error|bad gateway|service unavailable/i;
const MAX_ERROR_PAGE_TEXT = 600;

// How often a page is looked at while it comes to rest
const CALM_LOOK_MS = 250;
// Looks in a row that must match before the page counts as at rest
const CALM_LOOKS = 4;
// A page that never comes to rest is photographed after this long anyway
const CALM_TIMEOUT_MS = 15_000;
// Longest a page is watched for the words of its other photo to come round
// again: a little over one turn of a long headline carousel (decosmic.com
// shows 20 headlines, three seconds each)
const SAME_WORDS_TIMEOUT_MS = 70_000;

// Two photos are compared at this size, so film grain, drifting stars and
// the like do not count as a difference
const COMPARE_SIZE = { width: 160, height: 100 } as const;

/** Presses the dismiss button of every floating overlay, such as a cookie
    banner or a newsletter pop-up */
function pressDismissButtons(page: Page) {
  return page.evaluate((dismissSource) => {
    const dismiss = new RegExp(dismissSource, "i");
    const floats = (el: Element) => {
      for (let node: Element | null = el; node; node = node.parentElement) {
        const { position } = getComputedStyle(node);
        if (
          position === "fixed" ||
          position === "sticky" ||
          node.getAttribute("role") === "dialog" ||
          node.tagName === "DIALOG"
        ) {
          return true;
        }
      }
      return false;
    };
    for (const button of document.querySelectorAll<HTMLElement>(
      "button, a, [role=button]"
    )) {
      const label = (
        button.innerText ||
        button.getAttribute("aria-label") ||
        ""
      ).trim();
      if (dismiss.test(label) && floats(button)) {
        button.click();
      }
    }
  }, DISMISS_WORDS.source);
}

/** Hides banners and pop-ups that are still up, leaving the site's header */
function hideLeftoverOverlays(page: Page) {
  return page.evaluate((overlaySource) => {
    const overlay = new RegExp(overlaySource, "i");
    for (const el of document.querySelectorAll<HTMLElement>("body *")) {
      const floating =
        getComputedStyle(el).position === "fixed" ||
        el.getAttribute("role") === "dialog";
      const box = el.getBoundingClientRect();
      // A short bar along the top is the site's own header, which often has
      // a subscribe or privacy link: it stays
      const header = box.top < 5 && box.height < 200;
      const fullScreen = box.height >= window.innerHeight * 0.9;
      if (
        floating &&
        !header &&
        !fullScreen &&
        overlay.test(el.innerText ?? "")
      ) {
        el.style.setProperty("display", "none", "important");
      }
    }
  }, OVERLAY_WORDS.source);
}

/** Whether a dialog or pop-up is open over the page */
function hasOpenDialog(page: Page) {
  return page.evaluate(() =>
    [
      ...document.querySelectorAll(
        "dialog[open], [role=dialog], [role=alertdialog], [aria-modal=true]"
      ),
    ].some((el) => {
      const box = el.getBoundingClientRect();
      return box.width > 0 && box.height > 0;
    })
  );
}

/** Clears what covers a landing page so the photo shows the page itself */
export async function clearOverlays(page: Page) {
  // Escape only when something is open: with nothing to close, it opens the
  // menu of a site that plays like a game, and the photo is of the menu
  if (await hasOpenDialog(page)) {
    await page.keyboard.press("Escape").catch(() => undefined);
  }
  await pressDismissButtons(page);
  await hideLeftoverOverlays(page);
}

/** Why the top of the page would make a poor photo, or null when it is fine:
    nothing on screen, an error page, or the site's styles failed to load
    (the last two are common in Wayback Machine copies) */
export function photoProblem(page: Page): Promise<string | null> {
  return page.evaluate(
    (minText, errorSource, maxErrorText) => {
      const onScreen = (el: Element) => {
        const box = el.getBoundingClientRect();
        return (
          box.width > 0 &&
          box.height > 0 &&
          box.top < window.innerHeight &&
          box.bottom > 0 &&
          getComputedStyle(el).visibility !== "hidden"
        );
      };
      const media = [
        ...document.querySelectorAll("img, svg, canvas, video, picture"),
      ].filter((el) => {
        const box = el.getBoundingClientRect();
        return onScreen(el) && box.width * box.height > 10_000;
      });
      const words = document.body?.innerText ?? "";
      const text = words.replace(/\s+/g, "");
      if (media.length === 0 && text.length < minText) {
        return "shows a blank page";
      }
      if (
        text.length < maxErrorText &&
        new RegExp(errorSource, "i").test(words)
      ) {
        return "shows an error page";
      }
      // Links in the browser's own blue mean the page has no styles
      const defaultBlue = [...document.querySelectorAll("a")].filter(
        (a) => onScreen(a) && getComputedStyle(a).color === "rgb(0, 0, 238)"
      );
      if (defaultBlue.length >= 2) {
        return "loads without its styles";
      }
      return null;
    },
    MIN_VISIBLE_TEXT,
    ERROR_WORDS.source,
    MAX_ERROR_PAGE_TEXT
  );
}

/** What is on the move at the top of a page: the words on screen and how
    many animations are running */
function motionOf(page: Page): Promise<{ words: string; running: number }> {
  return page.evaluate(() => {
    const words: string[] = [];
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    );
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim();
      const box = node.parentElement?.getBoundingClientRect();
      if (
        text &&
        box &&
        box.height > 0 &&
        box.bottom > 0 &&
        box.top < window.innerHeight
      ) {
        words.push(text);
      }
    }
    const running = document
      .getAnimations()
      .filter((animation) => animation.playState === "running").length;
    return { words: words.join(" "), running };
  });
}

/** Waits until the top of the page is at rest. Says whether it got there,
    and the words on screen at that moment. A fixed wait is not enough: a
    hero whose headline keeps changing (letters that blur out and in, a
    typewriter, a word carousel) is caught mid-change as often as not, and
    asking for reduced motion does not stop animations run from script. At
    rest means the words on screen have stopped changing and no more
    animations run than the page's quietest moment so far, a few looks in a
    row: the hold between two headlines, not the change from one to the next.

    `sameWordsAs` is for the second photo of a page: the wait goes on, for a
    while, until the page rests on the words the first photo shows, so the
    light and the dark photo of a headline carousel show the same headline. */
export async function untilCalm(
  page: Page,
  sameWordsAs?: string
): Promise<{ isCalm: boolean; words: string }> {
  const started = Date.now();
  const anyWordsFrom = sameWordsAs ? started + SAME_WORDS_TIMEOUT_MS : started;
  const deadline = anyWordsFrom + CALM_TIMEOUT_MS;
  let fewest = Number.POSITIVE_INFINITY;
  let last = "";
  let lastWords = "";
  let matches = 0;
  while (Date.now() < deadline) {
    const { words, running } = await motionOf(page);
    fewest = Math.min(fewest, running);
    const look = `${running} ${words}`;
    matches = look === last && running === fewest ? matches + 1 : 1;
    last = look;
    lastWords = words;
    if (
      matches >= CALM_LOOKS &&
      (words === sameWordsAs || Date.now() >= anyWordsFrom)
    ) {
      return { isCalm: true, words };
    }
    await new Promise((r) => setTimeout(r, CALM_LOOK_MS));
  }
  return { isCalm: false, words: lastWords };
}

/** How far apart two saved photos are, from 0 (the same picture) to 1
    (black against white). A site photographed in its light and its dark
    colours comes out far apart; one that has a single colour scheme comes
    out all but the same. */
export async function photosApart(
  browser: Browser,
  first: string,
  second: string
): Promise<number> {
  const urls = [first, second].map(
    (file) =>
      `data:image/webp;base64,${fs.readFileSync(file).toString("base64")}`
  );
  const page = await browser.newPage();
  try {
    return await page.evaluate(
      async (sources, size) => {
        const pixels = async (source: string) => {
          const image = new Image();
          image.src = source;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = size.width;
          canvas.height = size.height;
          const context = canvas.getContext("2d");
          if (!context) {
            throw new Error("no canvas to compare photos on");
          }
          context.drawImage(image, 0, 0, size.width, size.height);
          return context.getImageData(0, 0, size.width, size.height).data;
        };
        const a = await pixels(sources[0]);
        const b = await pixels(sources[1]);
        let total = 0;
        // Red, green and blue of each pixel; every fourth value is alpha
        for (let i = 0; i < a.length; i += 4) {
          total +=
            Math.abs(a[i] - b[i]) +
            Math.abs(a[i + 1] - b[i + 1]) +
            Math.abs(a[i + 2] - b[i + 2]);
        }
        return total / ((a.length / 4) * 3 * 255);
      },
      urls,
      COMPARE_SIZE
    );
  } finally {
    await page.close();
  }
}
