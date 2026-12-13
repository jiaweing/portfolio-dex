/* A page brought back by Back or Forward from the browser's back-forward
   cache comes back exactly as it was left: the same DOM and the same
   JavaScript, with no load and no storage events for what changed while it
   was away. A setting changed on another page in the meantime (the theme,
   the style, sounds, the seasonal effect) would show its old value. The
   parts that keep such a setting read it again with this. */

/** Calls `onRestore` each time the page comes back from the back-forward
    cache. Returns the function that stops listening. */
export function onPageRestore(onRestore: () => void): () => void {
  const onShow = (e: PageTransitionEvent) => {
    if (e.persisted) {
      onRestore();
    }
  };
  window.addEventListener("pageshow", onShow);
  return () => window.removeEventListener("pageshow", onShow);
}
