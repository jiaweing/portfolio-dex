/* What the room reads from the page around it: the page's typefaces, and
   whether the site is in its dark look. Shared by the miniature on the page
   and the room that opens over it. No three.js in here. */

/** The page's own faces, for the writing on the room's screens */
export function pageFonts(el: Element) {
  const css = getComputedStyle(el);
  return {
    display: css.getPropertyValue("--font-u26-display").trim() || "sans-serif",
    body: css.getPropertyValue("--font-u26-body").trim() || "sans-serif",
    hand: css.getPropertyValue("--font-u26-hand").trim() || "cursive",
  };
}

/** Load each face at the weight the screens are drawn in. The promises
    never reject: a face that fails to load just falls back. */
export const loadFonts = (fonts: Record<string, string>) =>
  Object.values(fonts).map((family) =>
    document.fonts.load(`700 40px ${family}`).catch(() => undefined)
  );

export const isDark = () => document.documentElement.classList.contains("dark");

/** Follow the site's light and dark switch. Returns the way to stop. */
export function onThemeChange(sync: (dark: boolean) => void) {
  const watch = new MutationObserver(() => sync(isDark()));
  watch.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => watch.disconnect();
}
