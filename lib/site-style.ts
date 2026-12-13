/* The site's style, Wrapped or Classic: a data-style attribute on <html>,
   remembered in localStorage. Light and dark are separate and sit on top.
   The head script sets it before paint so a page never flashes the other
   style; the toggle changes it after.

   Wrapped also prints the site chrome (header buttons, search, footer, the
   phone bar, toasts). Those sheets, in components/u26-chrome/styles, read a
   class on <body>, which is on for every page in Wrapped. /2026 follows the
   style too: Y2K by default, and its own Classic print when a visitor picks
   Classic (components/wrapped-2026/u26/classic.css). */

export const SITE_STYLES = ["wrapped", "classic"] as const;
export type SiteStyle = (typeof SITE_STYLES)[number];

export const DEFAULT_STYLE: SiteStyle = "wrapped";
/** What a visitor reads on the toggle and in search */
export const STYLE_NAMES: Record<SiteStyle, string> = {
  wrapped: "Y2K",
  classic: "Classic",
};
export const STYLE_KEY = "site-style";
/** Sent when the style changes, so other parts of the page can follow */
export const STYLE_EVENT = "site-style-change";

/** On <body> while the chrome is printed */
export const CHROME_CLASS = "u26-chrome";
/** On <body> while /2026 is open (it blocks dragging there) */
export const PRINT_PAGE_CLASS = "u26-page";
/** Sent when the printed chrome goes on or off */
export const CHROME_EVENT = "site-chrome-change";

export const isSiteStyle = (value: unknown): value is SiteStyle =>
  (SITE_STYLES as readonly unknown[]).includes(value);

/** The script in <head>: the saved style, or Wrapped */
export const STYLE_SCRIPT = `try{var s=localStorage.getItem(${JSON.stringify(STYLE_KEY)});document.documentElement.dataset.style=s===${JSON.stringify("classic")}?s:${JSON.stringify(DEFAULT_STYLE)}}catch(e){document.documentElement.dataset.style=${JSON.stringify(DEFAULT_STYLE)}}`;

/** On <body> while the Christmas print is on (components/u26-chrome/u26-xmas.css) */
export const XMAS_CLASS = "u26-xmas";

/** The script at the top of <body>. It puts the body classes on before the
    first paint: the printed chrome, the /2026 page mark and the Christmas
    print. Adding any of them later restyles every element on the page, which
    costs about half a second on a phone. The parts that own each class
    (PrintChrome, U26Chrome) keep it right after that; this only gives them
    the right start. The page rule is isWrapped2026Path() in nav-items.ts.
    The Christmas rule is isFestive() with the christmas season in
    lib/seasons.ts: December up to the 30th, and ?xmas=0 turns it off. */
export const CHROME_SCRIPT = `(function(){var b=document.body.classList,p=document.documentElement.dataset.style!==${JSON.stringify("classic")},t=new Date(),x=null;try{x=new URLSearchParams(location.search).get("xmas")}catch(e){}b.toggle(${JSON.stringify(CHROME_CLASS)},p);b.toggle(${JSON.stringify(PRINT_PAGE_CLASS)},location.pathname==="/2026"||location.pathname.indexOf("/2026/")===0);b.toggle(${JSON.stringify(XMAS_CLASS)},p&&t.getMonth()===11&&t.getDate()<=30&&["0","off","false"].indexOf(x)<0)})()`;

export function readSiteStyle(): SiteStyle {
  const value = document.documentElement.dataset.style;
  return isSiteStyle(value) ? value : DEFAULT_STYLE;
}

export const isChromePrinted = () =>
  document.body.classList.contains(CHROME_CLASS);

/** Puts the chrome class on or off to match the style */
export function syncChrome() {
  const body = document.body;
  const printed = readSiteStyle() === "wrapped";
  if (printed !== body.classList.contains(CHROME_CLASS)) {
    body.classList.toggle(CHROME_CLASS, printed);
  }
  window.dispatchEvent(new CustomEvent(CHROME_EVENT, { detail: printed }));
}

/** For a page back from the back-forward cache: the style saved now, which
    another page may have changed since this one was left. Puts it on and
    tells the toggles when it differs; storage that refuses keeps the
    page's own. */
export function restoreSiteStyle() {
  let saved: string | null;
  try {
    saved = localStorage.getItem(STYLE_KEY);
  } catch {
    return;
  }
  const style: SiteStyle = saved === "classic" ? "classic" : DEFAULT_STYLE;
  if (style === readSiteStyle()) {
    return;
  }
  document.documentElement.dataset.style = style;
  syncChrome();
  window.dispatchEvent(new CustomEvent(STYLE_EVENT, { detail: style }));
}

export function applySiteStyle(style: SiteStyle) {
  document.documentElement.dataset.style = style;
  try {
    localStorage.setItem(STYLE_KEY, style);
  } catch {
    // Storage refused: the choice lasts for this page only
  }
  syncChrome();
  window.dispatchEvent(new CustomEvent(STYLE_EVENT, { detail: style }));
}
