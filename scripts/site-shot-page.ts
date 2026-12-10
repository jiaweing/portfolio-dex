import type { Page } from "puppeteer";
import sharp from "sharp";

/* Page clean-up and checks for scripts/capture-site-shots.ts: clear the
   banners and pop-ups that cover a landing page, and tell a usable photo from
   a blank or unstyled one. */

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

/** Clears what covers a landing page so the photo shows the page itself */
export async function clearOverlays(page: Page) {
  await page.keyboard.press("Escape").catch(() => undefined);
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

// Mean brightness, from 0 to 1, below which the top of a page reads as dark
const DARK_BRIGHTNESS = 0.4;

/** Whether the top of the page reads as dark, from its pixels, so a site
    with only a dark look, or one that ignores the dark scheme, keeps a
    single photo */
export async function looksDark(page: Page): Promise<boolean> {
  const shot = await page.screenshot({ type: "png" });
  const { channels } = await sharp(shot).resize(64, 40).greyscale().stats();
  return channels[0].mean / 255 < DARK_BRIGHTNESS;
}
