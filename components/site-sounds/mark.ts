/* Decides which cue a control gets, and writes it on the control as the
   data-cuelume attribute that cuelume reads. It runs as a press, a key or
   focus arrives, ahead of cuelume's own listeners, so every link, button,
   field and option on the site sounds without being marked by hand.

   A control marked by hand keeps its cue. Anything inside an element with
   data-site-sounds="off" is left alone: the 3D room has sounds of its own,
   the side wheel changes page, which makes no sound, and the search button
   plays its own from code. */

const OFF = '[data-site-sounds="off"]';
/** On a control this file marked, with the mark it gave */
const AUTO = "data-cue-auto";
const EMPHASIS = "data-cuelume-emphasis";

const KINDS = ["tap", "type", "select", "toggle", "open", "close"] as const;
type Kind = (typeof KINDS)[number];

export interface Mark {
  kind: Kind;
  /** A lighter cue, for things done often or of little weight */
  subtle?: boolean;
}

const MARKED = KINDS.map((kind) => `[data-cuelume-${kind}]`).join();

const CONTROLS = [
  "a[href]",
  "button",
  "summary",
  "select",
  "input",
  "textarea",
  '[contenteditable]:not([contenteditable="false"])',
  '[role="button"]',
  '[role="tab"]',
  '[role="radio"]',
  '[role="option"]',
  '[role="menuitem"]',
  '[role="menuitemradio"]',
  '[role="menuitemcheckbox"]',
  '[role="switch"]',
  '[role="checkbox"]',
].join();

const TEXT_INPUTS = new Set(["", "text", "search", "email", "url", "tel"]);
const SELECT_ROLES = new Set(["tab", "radio", "option", "menuitem"]);
const TOGGLE_ROLES = new Set(["switch", "checkbox", "menuitemcheckbox"]);

// Addresses that are files and feeds, not pages of the site
const NOT_A_PAGE = /^\/(api|r|_next|\.well-known)\/|\.[a-z][a-z0-9]{1,4}$/i;

export interface Here {
  origin: string;
  pathname: string;
  search: string;
}

const QUIET_TAP: Mark = { kind: "tap", subtle: true };

/** A link to another page of the site is silent: page changes make no
    sound. Any other link is a light tap. `aside` is a click that opens the
    link somewhere else. */
export function linkMark(
  link: { href: string; target: string; download: boolean },
  here: Here,
  aside = false
): Mark | null {
  let url: URL;
  try {
    url = new URL(link.href, here.origin);
  } catch {
    return QUIET_TAP;
  }
  const leaves =
    aside ||
    link.download ||
    (link.target !== "" && link.target !== "_self") ||
    url.origin !== here.origin;
  const samePage = url.pathname === here.pathname && url.search === here.search;
  if (leaves || samePage || NOT_A_PAGE.test(url.pathname)) {
    return QUIET_TAP;
  }
  return null;
}

function fieldMark(el: Element): Mark | null {
  if (el.tagName !== "INPUT") {
    return { kind: "type" };
  }
  const type = (el.getAttribute("type") ?? "").toLowerCase();
  if (type === "checkbox") {
    return { kind: "toggle" };
  }
  if (type === "radio") {
    return { kind: "select" };
  }
  return TEXT_INPUTS.has(type) ? { kind: "type" } : null;
}

/** The cue for one control, or null for none */
export function markFor(el: Element, here: Here, aside = false): Mark | null {
  if (el.matches(":disabled") || el.getAttribute("aria-disabled") === "true") {
    return null;
  }
  const tag = el.tagName;
  if (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    (el as HTMLElement).isContentEditable
  ) {
    return fieldMark(el);
  }
  // A control that opens a panel is heard when the panel moves (panels.ts)
  if (el.hasAttribute("aria-expanded") || el.hasAttribute("aria-haspopup")) {
    return null;
  }
  const role = el.getAttribute("role") ?? "";
  if (TOGGLE_ROLES.has(role) || el.hasAttribute("aria-pressed")) {
    return { kind: "toggle" };
  }
  if (tag === "SELECT" || SELECT_ROLES.has(role) || role === "menuitemradio") {
    return { kind: "select" };
  }
  if (tag === "SUMMARY") {
    const open = (el.parentElement as HTMLDetailsElement | null)?.open;
    return { kind: open ? "close" : "open", subtle: true };
  }
  if (tag === "A") {
    const link = el as HTMLAnchorElement;
    return linkMark(
      {
        href: link.href,
        target: link.target,
        download: link.hasAttribute("download"),
      },
      here,
      aside
    );
  }
  return { kind: "tap" };
}

function clear(el: Element) {
  const [kind, weight] = (el.getAttribute(AUTO) ?? "").split(" ");
  if (!kind) {
    return;
  }
  el.removeAttribute(`data-cuelume-${kind}`);
  if (weight) {
    el.removeAttribute(EMPHASIS);
  }
  el.removeAttribute(AUTO);
}

function write(el: Element, mark: Mark | null) {
  // A weight set by hand stays; one this file set is this file's to change
  const ownWeight =
    el.hasAttribute(EMPHASIS) && !(el.getAttribute(AUTO) ?? "").includes(" ");
  const subtle = Boolean(mark?.subtle) && !ownWeight;
  const kind = mark?.kind;
  const want = kind ? `${kind}${subtle ? " subtle" : ""}` : null;
  if (el.getAttribute(AUTO) === want) {
    return;
  }
  clear(el);
  if (!(kind && want)) {
    return;
  }
  el.setAttribute(`data-cuelume-${kind}`, "");
  if (subtle) {
    el.setAttribute(EMPHASIS, "subtle");
  }
  el.setAttribute(AUTO, want);
}

interface Keys {
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
}

/** Marks the control under `target`. With `fresh`, a control this file has
    marked before is looked at again, since a link or a switch can change. */
export function stamp(
  target: EventTarget | null,
  keys: Keys | null,
  fresh: boolean
) {
  if (!(target instanceof Element)) {
    return;
  }
  const el = target.closest(CONTROLS);
  if (!el) {
    return;
  }
  if (el.closest(OFF)) {
    clear(el);
    return;
  }
  const marked = target.closest(MARKED);
  if (marked && !marked.hasAttribute(AUTO)) {
    return;
  }
  if (!fresh && el.hasAttribute(AUTO)) {
    return;
  }
  const aside = Boolean(
    keys && (keys.ctrlKey || keys.metaKey || keys.shiftKey)
  );
  write(el, markFor(el, window.location, aside));
}

/** The cue a click on `target` plays through cuelume, if any */
export function cueUnder(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) {
    return null;
  }
  const marked = target.closest(MARKED);
  if (!marked || marked.closest(OFF)) {
    return null;
  }
  for (const kind of KINDS) {
    const value = marked.getAttribute(`data-cuelume-${kind}`);
    // A field sounds on its keys, not on the click that puts the caret in
    if (value !== null && kind !== "type") {
      return value || kind;
    }
  }
  return null;
}
