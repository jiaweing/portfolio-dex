/* Tabs that slide on a phone. The content and the mark on the active tab
   follow the finger, and a tap slides the same way. Places are measured, so
   tabs may have any width, and their bar may scroll to the side, wrap into
   rows or stand upright. At rest nothing is left on the page: no transform,
   no clip, no second pane.

   Markup (components/ui/tab-slide.tsx has the parts):
     bar    position: relative. Holds the tabs, each with data-tab="<tab>",
            and the mark as a direct child. While things move the bar has
            data-sliding: show the mark then, and take the active tab's own
            background away. The tabs' text goes from one colour to the other
            by itself.
     frame  Given to attach(). On phones: touch-action: pan-y pinch-zoom, and
            negative side margins with equal padding, so a pane leaves at the
            edge of the screen or card. scroll-margin-top: what stays on
            screen above the content after a change from a scrolled page.
     track  The frame's only child.
     panes  Children of the track with data-pane="<tab>". Only the open one
            is on the page, and while it moves the one beside it. */

import { scrollsDown, scrollsSideways, watchFinger } from "./tab-slide-touch";

const MS = 320;
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
/** From this speed a finger that lets go turns the page, in px per ms. */
const FLICK = 0.3;
/** At the first and last tab the content moves this much less. */
const GIVE = 4;

interface Place {
  height: number;
  left: number;
  top: number;
  width: number;
}

/** What the bar shows: where the mark is, and how active each tab looks (0 to 1) */
interface Look {
  lit: Map<string, number>;
  mark: Place | null;
}

export interface TabSlideParts {
  /** Puts this tab's pane on the page beside the open one; null takes it off. */
  beside: (tab: string | null) => void;
  /** False from tablet width up: a tab then opens at once. */
  enabled: () => boolean;
  mark: () => HTMLElement | null;
  /** Opens `next` and keeps the pane of `old`, both before it returns. */
  open: (next: string, old: string | null) => void;
  tab: () => string;
  tabs: () => readonly string[];
}

const mix = (from: number, to: number, share: number) =>
  from + (to - from) * share;
const px = (value: number) => `${value}px`;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const between = (from: Place, to: Place, share: number): Place => ({
  height: mix(from.height, to.height, share),
  left: mix(from.left, to.left, share),
  top: mix(from.top, to.top, share),
  width: mix(from.width, to.width, share),
});

const placed = ({ height, left, top, width }: Place) => ({
  height: px(height),
  left: px(left),
  top: px(top),
  width: px(width),
});

/** Where `el` is inside `bar`, without a tilt the element may have */
function placeIn(bar: HTMLElement, el: HTMLElement): Place {
  const box = bar.getBoundingClientRect();
  const at = el.getBoundingClientRect();
  // A tilt makes the measured box larger, around the same middle
  const real = (seen: number, own: number) =>
    Math.abs(seen - own) > 1 ? own : seen;
  const height = real(at.height, el.offsetHeight);
  const width = real(at.width, el.offsetWidth);
  return {
    height,
    left:
      at.left +
      (at.width - width) / 2 -
      box.left -
      bar.clientLeft +
      bar.scrollLeft,
    top: at.top + (at.height - height) / 2 - box.top - bar.clientTop,
    width,
  };
}

export function createTabSlide(parts: TabSlideParts) {
  let frame: HTMLElement | null = null;
  let running: Animation[] = [];
  let lifted = false;
  /** The pane beside the open one while a finger moves it */
  let next: string | null = null;
  /** The text colour of any other tab, and of the active one */
  let ink: { off: string; on: string } | null = null;

  const track = () => frame?.firstElementChild as HTMLElement;
  const width = () => frame?.clientWidth || 1;
  const shareOf = (x: number) => Math.min(1, Math.abs(x) / width());
  const bar = () => parts.mark()?.parentElement ?? null;
  const button = (tab: string) =>
    bar()?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(tab)}"]`) ??
    null;
  const panes = () => [...(track()?.children ?? [])] as HTMLElement[];
  const pane = (tab: string) => panes().find((el) => el.dataset.pane === tab);

  function placeOf(tab: string | undefined) {
    const row = bar();
    const el = tab === undefined ? null : button(tab);
    return row && el ? placeIn(row, el) : null;
  }

  /** The tab on the side the content is moved away from */
  function toward(x: number): string | undefined {
    const tabs = parts.tabs();
    return x ? tabs[tabs.indexOf(parts.tab()) - Math.sign(x)] : undefined;
  }

  /** How the bar looks while the content is moved by `x` */
  function lookAt(x: number): Look {
    const share = shareOf(x);
    const side = toward(x);
    const lit = new Map([[parts.tab(), side === undefined ? 1 : 1 - share]]);
    if (side !== undefined) {
      lit.set(side, share);
    }
    const here = placeOf(parts.tab());
    const there = placeOf(side);
    if (here && there) {
      return { lit, mark: between(here, there, share) };
    }
    if (!(here && x)) {
      return { lit, mark: here };
    }
    // Nothing on that side: the mark is pressed against the end of the bar.
    const less = here.width * share;
    const left = here.left + (x < 0 ? less : 0);
    return { lit, mark: { ...here, left, width: here.width - less } };
  }

  const inkAt = (share: number) =>
    ink ? `color-mix(in srgb, ${ink.on} ${share * 100}%, ${ink.off})` : "";

  function wear({ lit, mark: at }: Look) {
    const mark = parts.mark();
    if (mark && at) {
      Object.assign(mark.style, placed(at));
    }
    for (const tab of parts.tabs()) {
      button(tab)?.style.setProperty("color", inkAt(lit.get(tab) ?? 0));
    }
  }

  function undress() {
    for (const name of ["height", "left", "top", "width"]) {
      parts.mark()?.style.removeProperty(name);
    }
    for (const tab of parts.tabs()) {
      button(tab)?.style.removeProperty("color");
    }
  }

  /** What scrolls the bar to the side, and how far so `place` is in its middle */
  function inView(place: Place | null) {
    const row = bar();
    let box: Element | null = row;
    while (box && !scrollsSideways(box)) {
      box = box.parentElement;
    }
    if (!(row && box && place)) {
      return null;
    }
    const inset =
      box === row
        ? 0
        : row.getBoundingClientRect().left -
          box.getBoundingClientRect().left +
          box.scrollLeft;
    const left = inset + place.left + (place.width - box.clientWidth) / 2;
    const most = box.scrollWidth - box.clientWidth;
    return { box, left: Math.max(0, Math.min(most, left)) };
  }

  /** What scrolls the page, and how far it is when the content starts on top */
  function onTop() {
    const root = document.scrollingElement ?? document.documentElement;
    let box = frame?.parentElement ?? root;
    while (box !== root && box.parentElement && !scrollsDown(box)) {
      box = box.parentElement;
    }
    if (!frame) {
      return { box: root, top: 0 };
    }
    const above = Number.parseFloat(getComputedStyle(frame).scrollMarginTop);
    const edge = box === root ? 0 : box.getBoundingClientRect().top;
    const top =
      frame.getBoundingClientRect().top - edge + box.scrollTop - (above || 0);
    return { box, top: Math.max(0, top) };
  }

  function park(tab: string, x: number, top: number) {
    const el = pane(tab);
    if (el) {
      el.inert = true;
      Object.assign(el.style, {
        left: px(x),
        position: "absolute",
        top: px(top),
        width: "100%",
      });
    }
  }

  /** A pane that stays on the page while it is closed stays out of reach. */
  function unpark(el: HTMLElement) {
    el.inert = el.dataset.pane !== parts.tab();
    for (const name of ["position", "left", "top", "width"]) {
      el.style.removeProperty(name);
    }
  }

  function lift() {
    const row = bar();
    if (!lifted && row) {
      const other = parts.tabs().find((tab) => tab !== parts.tab());
      const on = button(parts.tab());
      const off = other === undefined ? null : button(other);
      ink =
        on && off
          ? { off: getComputedStyle(off).color, on: getComputedStyle(on).color }
          : null;
      row.dataset.sliding = "";
    }
    lifted = true;
    if (frame) {
      frame.style.overflow = "clip";
      track().style.position = "relative";
    }
  }

  /** Stops what moves and gives the tabs their own look back. */
  function drop() {
    const old = running;
    running = [];
    lifted = false;
    next = null;
    for (const animation of old) {
      animation.onfinish = null;
      animation.cancel();
    }
    undress();
    delete bar()?.dataset.sliding;
  }

  /** Ends a slide at once and leaves the page as it was before. */
  function tidy() {
    drop();
    if (!frame) {
      return;
    }
    frame.style.removeProperty("overflow");
    frame.style.removeProperty("height");
    track().style.removeProperty("position");
    track().style.removeProperty("transform");
    for (const el of panes()) {
      unpark(el);
    }
    parts.beside(null);
  }

  /** Opens `tab` with no slide, and gives back the pane a slide closed off. */
  function openAtOnce(tab: string) {
    parts.open(tab, null);
    for (const el of panes()) {
      if (el.inert) {
        unpark(el);
      }
    }
  }

  /** The same for the mark and the text of the tabs */
  function settleBar(from: Look, to: Place | null, timing: EffectTiming) {
    const mark = parts.mark();
    const moves = [
      mark && from.mark && to
        ? mark.animate([placed(from.mark), placed(to)], timing)
        : null,
      ...(ink ? parts.tabs() : []).map((tab) => {
        const colors = [
          { color: inkAt(from.lit.get(tab) ?? 0) },
          { color: inkAt(tab === parts.tab() ? 1 : 0) },
        ];
        return button(tab)?.animate(colors, timing);
      }),
    ];
    return moves.filter((each) => !!each);
  }

  /** Slides from where the content, the bar and the height are to rest. */
  function settle(x: number, from: Look, height: number) {
    if (!frame) {
      return;
    }
    const timing = { duration: MS, easing: EASE };
    const { box } = onTop();
    const scroll = box.scrollTop;
    track().style.removeProperty("transform");
    frame.style.removeProperty("height");
    undress();
    const end = frame.offsetHeight;
    const to = placeOf(parts.tab());
    const main = track().animate(
      [{ transform: `translateX(${px(x)})` }, { transform: "translateX(0)" }],
      timing
    );
    running = [main, ...settleBar(from, to, timing)];
    if (Math.abs(end - height) > 1) {
      running.push(
        frame.animate([{ height: px(height) }, { height: px(end) }], timing)
      );
    }
    // Measured without its height the page was shorter for a moment, which can
    // move it up. It is long again now.
    box.scrollTo({ behavior: "instant", top: scroll });
    const view = inView(to);
    view?.box.scrollTo({ behavior: "smooth", left: view.left });
    main.onfinish = tidy;
  }

  /** Opens `tab`. `x` is how far a finger has already moved the content. */
  function to(tab: string, x = 0) {
    const old = parts.tab();
    const tabs = parts.tabs();
    const at = tabs.indexOf(tab);
    const step = at < 0 ? 0 : Math.sign(at - tabs.indexOf(old));
    if (tab === old) {
      return;
    }
    if (!(step && frame && parts.enabled())) {
      openAtOnce(tab);
      return;
    }
    if (still()) {
      openAtOnce(tab);
      const { box, top } = onTop();
      box.scrollTo({ behavior: "instant", top: Math.min(box.scrollTop, top) });
      return;
    }
    if (!x) {
      tidy();
    }
    const from = lookAt(x);
    const height = frame.offsetHeight;
    const was = frame.getBoundingClientRect().top;
    const { box, top } = onTop();
    const scroll = Math.min(box.scrollTop, top);
    lift();
    // Keeps the page as long as it is while one pane takes the other's place.
    frame.style.height = px(height);
    parts.open(tab, old);
    if (parts.tab() !== tab) {
      // Turned down, such as by a question about unsaved changes.
      settle(x, from, height);
      return;
    }
    next = null;
    // The new pane starts on top. The old one keeps its place on the screen.
    box.scrollTo({ behavior: "instant", top: scroll });
    const opened = pane(tab);
    if (opened) {
      unpark(opened);
    }
    park(old, -step * width(), was - frame.getBoundingClientRect().top);
    settle(step * width() + x, from, height);
  }

  /** What a finger does with the content, from its first move to the side */
  function drag() {
    let moved = 0;
    let base = 0;
    /** The frame's own padding, which a pane's height does not have */
    let pad = 0;
    let scrolled: number | null = null;

    /** Puts the pane on the page that the finger moves in. */
    function bring(way: number) {
      const side = way ? (toward(way) ?? null) : next;
      if (side !== next) {
        next = side;
        parts.beside(side);
      }
      return side;
    }

    /** Puts that pane in its place; returns the height the frame needs for it */
    function place(side: string, way: number) {
      const { box, top } = onTop();
      park(side, -Math.sign(way) * width(), Math.max(0, box.scrollTop - top));
      const el = pane(side);
      return el ? el.offsetTop + el.offsetHeight + pad : 0;
    }

    /** Brings the tab that comes onto a bar that scrolls. */
    function follow(side: string | null, share: number) {
      const view = inView(placeOf(side ?? undefined));
      if (view) {
        scrolled ??= view.box.scrollLeft;
        const left = mix(scrolled, view.left, share);
        view.box.scrollTo({ behavior: "instant", left });
      }
    }

    return {
      begin() {
        moved = 0;
        scrolled = null;
        if (!still()) {
          tidy();
          base = frame?.offsetHeight ?? 0;
          pad = base - (track()?.offsetHeight ?? 0);
          lift();
        }
      },
      enabled: () => parts.enabled(),
      end(speed: number, letGo: boolean) {
        const goal = toward(moved);
        const turns =
          Math.abs(speed) > FLICK
            ? Math.sign(speed) === Math.sign(moved)
            : Math.abs(moved) > width() / 2;
        if (letGo && goal !== undefined && turns) {
          to(goal, still() ? 0 : moved);
        } else if (frame && !still()) {
          settle(moved, lookAt(moved), frame.offsetHeight);
        }
      },
      move(way: number) {
        if (!frame || still()) {
          moved = way;
          return;
        }
        const side = bring(way);
        // At the first and the last tab it gives way a little.
        moved = side ? way : way / GIVE;
        const share = shareOf(moved);
        track().style.transform = `translateX(${px(moved)})`;
        const needs = side && way ? place(side, way) : 0;
        // A longer pane makes room for itself on the way in.
        frame.style.height = px(Math.max(base, mix(base, needs, share)));
        wear(lookAt(moved));
        follow(side, share);
      },
    };
  }

  return {
    /** Gives the slide its frame; returns what takes it away again. */
    attach(el: HTMLElement) {
      frame = el;
      const unwatch = watchFinger(el, drag());
      return () => {
        unwatch();
        // The tabs can stay when their content goes in the middle of a slide.
        drop();
        frame = null;
      };
    },
    /** Scrolls the bar so the active tab is on it, such as after a reload. */
    show() {
      if (!lifted && parts.enabled()) {
        const view = inView(placeOf(parts.tab()));
        view?.box.scrollTo({ behavior: "instant", left: view.left });
      }
    },
    to: (tab: string) => to(tab),
  };
}
