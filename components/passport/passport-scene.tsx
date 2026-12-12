"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  type BookHandle,
  type BookPlace,
  InteractiveBook,
} from "@/components/ui/interactive-book";
import { cn } from "@/lib/utils";
import { PASSPORT_FONTS } from "./fonts";

/* The stage the passport lies on: only the book, on the page itself. The
   book is the only control: press the cover to open it, press a page to
   turn it, and the arrow keys and Escape work while it is open. On the
   first spread it turns a quarter by itself, so the landscape identity
   page reads the right way up. */

/** A page's height over its width, a passport's own proportions */
const ASPECT = 125 / 88;

/** The tallest a page may be. Shut on a wide screen near the top of the
    page, the cover fits the rest of it so it shows on the first screen;
    further down the page it takes the same room as the open book. Open,
    the stage scrolls to the top and the spread takes the screen. Phones are
    narrow enough that the width sets the size. */
function usePageHeight(
  stage: React.RefObject<HTMLDivElement | null>,
  open: boolean
) {
  const [room, setRoom] = useState<{ shut: number; open: number }>();
  // Measured before paint, so the book never shows at a size and then moves
  useLayoutEffect(() => {
    const measure = () => {
      const top =
        (stage.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
      const screen = window.innerHeight;
      const wide = window.innerWidth >= WIDE;
      const open = clamp(screen - 210, 360, 640);
      const onFirstScreen = top < screen * 0.6;
      const shut =
        wide && onFirstScreen
          ? clamp(Math.round(screen - top - 110), 340, 640)
          : open;
      setRoom((was) =>
        was?.shut === shut && was.open === open ? was : { shut, open }
      );
    };
    measure();
    window.addEventListener("resize", measure);
    // Banners and fonts that arrive late push the stage down, so the page
    // is measured again whenever it changes size
    const watch = new ResizeObserver(measure);
    watch.observe(document.body);
    return () => {
      window.removeEventListener("resize", measure);
      watch.disconnect();
    };
  }, [stage]);
  if (!room) {
    return undefined;
  }
  return open ? room.open : Math.min(room.shut, room.open);
}

/** The bearer spread, the notice and the identity page (counted from 0).
    They are printed landscape, so the book turns a quarter while they are
    the pages in view. */
const BEARER = 1;

/** How far the turned book shrinks so it keeps to the room it had: a
    spread stood on end must keep to the page height, and a lone page laid
    on its side to the stage width. Layout sizes, untouched by the turn. */
function turnScale(stage: HTMLElement, twoUp: boolean) {
  const page = stage.querySelector<HTMLElement>(".pp-land-page");
  if (!page?.offsetWidth) {
    return 1;
  }
  const { offsetWidth: width, offsetHeight: height } = page;
  if (twoUp) {
    return Math.min(1, height / (width * 2));
  }
  const room = stage.clientWidth - 24;
  return Math.min(1, room / height);
}

/** How long the quarter turn takes, and how long it waits for the cover */
const TURN_MS = 700;
const TURN_WAIT_MS = 550;
const TURN_EASE = "cubic-bezier(0.4, 0, 0.2, 1)";
/** Steps the turn is cut into; the size is worked out afresh at each one */
const TURN_STEPS = 16;
/** The least gap kept between the turning book and the screen's edge */
const SCREEN_GAP = 8;

/** The largest the book may be, turned by `angle` degrees, for the whole of
    it to stay on the screen. The book turns about its middle, so what
    counts is the room from its middle to the nearest edge each way. */
function fitAt(
  angle: number,
  book: { width: number; height: number },
  room: { x: number; y: number }
) {
  const turn = (angle * Math.PI) / 180;
  const cos = Math.abs(Math.cos(turn));
  const sin = Math.abs(Math.sin(turn));
  const wide = book.width * cos + book.height * sin;
  const tall = book.width * sin + book.height * cos;
  return Math.min((2 * room.x) / wide, (2 * room.y) / tall);
}

/** The book's own size, untouched by the turn, and the room around its
    middle on the screen. Open with two pages showing, it is a spread. */
function measureBook(el: HTMLElement, twoUp: boolean) {
  const page = el.querySelector<HTMLElement>('[data-book-face="end"]');
  if (!page?.offsetWidth) {
    return null;
  }
  const book = {
    width: page.offsetWidth * (twoUp ? 2 : 1),
    height: page.offsetHeight,
  };
  const box = el.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const room = {
    x: Math.min(x, window.innerWidth - x) - SCREEN_GAP,
    y: Math.min(y, window.innerHeight - y) - SCREEN_GAP,
  };
  return room.x > 0 && room.y > 0 ? { book, room } : null;
}

type Pose = { angle: number; scale: number };

/** Plays the quarter turn between two poses. The book shrinks as far as it
    must at every step, so its corners, swinging out wider than either end,
    never run off the screen and get cut. Opening, the pages grow while the
    book turns, so the steps are worked out again each time they change. */
function playTurn(
  el: HTMLElement,
  twoUp: boolean,
  from: Pose,
  to: () => Pose,
  wait: number
) {
  const frames = () => {
    const size = measureBook(el, twoUp);
    const end = to();
    const list: Keyframe[] = [];
    for (let step = 0; step <= TURN_STEPS; step++) {
      const t = step / TURN_STEPS;
      const angle = from.angle + (end.angle - from.angle) * t;
      let scale = from.scale + (end.scale - from.scale) * t;
      // The ends are where the book rests, kept exactly as they are
      if (size && step > 0 && step < TURN_STEPS) {
        scale = Math.min(scale, fitAt(angle, size.book, size.room));
      }
      list.push({ rotate: `${angle}deg`, scale: `${scale}` });
    }
    return list;
  };
  const turn = el.animate(frames(), {
    duration: TURN_MS,
    delay: wait,
    easing: TURN_EASE,
    fill: "backwards",
  });
  const page = el.querySelector('[data-book-face="end"]');
  if (page && typeof ResizeObserver !== "undefined") {
    const watch = new ResizeObserver(() => {
      (turn.effect as KeyframeEffect | null)?.setKeyframes(frames());
    });
    watch.observe(page);
    const stop = () => watch.disconnect();
    turn.finished.then(stop, stop);
  }
  return turn;
}

/** Where the book is right now, partway through a turn or at rest */
function poseNow(el: HTMLElement): Pose {
  const style = getComputedStyle(el);
  const angle = Number.parseFloat(style.rotate) || 0;
  const scale = Number.parseFloat(style.scale);
  return { angle, scale: Number.isFinite(scale) ? scale : 1 };
}

/** From here up the shut cover is fitted to the first screen */
const WIDE = 900;

const clamp = (n: number, low: number, high: number) =>
  Math.max(low, Math.min(high, n));

export function PassportScene({
  header,
  cover,
  pages,
  end,
  id,
  inWindow = false,
}: {
  /** The section's heading; the home page keeps it for screen readers */
  header: ReactNode;
  cover: ReactNode;
  pages: ReactNode[];
  end: ReactNode;
  /** The anchor the section answers to, such as "passport" on the home page */
  id?: string;
  /** In a window of its own: it opens by itself once the window is in,
      and the page behind it never scrolls */
  inWindow?: boolean;
}) {
  const book = useRef<BookHandle>(null);
  const [place, setPlace] = useState<BookPlace>({
    open: false,
    atEnd: false,
    shown: [],
  });
  const stage = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const onTurn = useCallback((next: BookPlace) => setPlace(next), []);

  // In its window the book swings open once the window has faded in
  useEffect(() => {
    if (!inWindow) {
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wait = window.setTimeout(
      () => book.current?.showPage(0),
      reduce.matches ? 0 : 380
    );
    return () => window.clearTimeout(wait);
  }, [inWindow]);

  // Opening the book brings the whole of it into view
  useEffect(() => {
    if (place.open && !wasOpen.current && !inWindow) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
      stage.current?.scrollIntoView({
        behavior: reduce.matches ? "auto" : "smooth",
        block: "start",
      });
    }
    wasOpen.current = place.open;
  }, [place.open, inWindow]);
  const pageHeight = usePageHeight(stage, place.open);

  // On the bearer spread the book lies turned, its spine along the top
  const turned =
    place.open &&
    place.shown.length > 0 &&
    place.shown.every((page) => page <= BEARER);
  const twoUp = place.shown.length > 1;
  const [scale, setScale] = useState(1);
  // How small the turned book rests: within its room, and on the screen
  const restScale = useCallback(
    (el: HTMLElement) => {
      const at = turnScale(el, twoUp);
      const bookEl = el.querySelector<HTMLElement>(".pp-stage-book");
      const size = bookEl && measureBook(bookEl, twoUp);
      return size ? Math.min(at, fitAt(90, size.book, size.room)) : at;
    },
    [twoUp]
  );
  useLayoutEffect(() => {
    const el = stage.current;
    if (!(turned && el)) {
      return;
    }
    const measure = () => setScale(restScale(el));
    measure();
    window.addEventListener("resize", measure);
    // The pages grow as the book opens, so it is measured again as they do
    const watch = new ResizeObserver(measure);
    const page = el.querySelector('[data-book-face="end"]');
    if (page) {
      watch.observe(page);
    }
    return () => {
      window.removeEventListener("resize", measure);
      watch.disconnect();
    };
  }, [turned, restScale]);

  // The turn itself, played as the book goes on to or off the bearer spread
  const turning = useRef<Animation | null>(null);
  const rest = useRef<Pose>({ angle: 0, scale: 1 });
  useLayoutEffect(() => {
    const el = stage.current;
    const bookEl = el?.querySelector<HTMLElement>(".pp-stage-book");
    if (!(el && bookEl)) {
      return;
    }
    const target = (): Pose =>
      turned ? { angle: 90, scale: restScale(el) } : { angle: 0, scale: 1 };
    const to = target();
    // Halfway through a turn it carries on from where it has got to
    const busy = turning.current?.playState === "running";
    const from = busy ? poseNow(bookEl) : rest.current;
    turning.current?.cancel();
    turning.current = null;
    rest.current = to;
    if (from.angle === to.angle && from.scale === to.scale) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    // Onto the spread it waits for the cover to swing open first
    const wait = turned && !busy ? TURN_WAIT_MS : 0;
    turning.current = playTurn(bookEl, twoUp, from, target, wait);
    // restScale follows twoUp, which only changes with the turn itself
    // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  }, [turned]);

  return (
    <section
      aria-label="Passport"
      className={cn("pp-book", PASSPORT_FONTS)}
      id={id}
    >
      {header}
      <div
        className={cn("pp-stage", place.open && "pp-stage-open")}
        data-turned={turned ? "" : undefined}
        ref={stage}
        style={{ "--pp-turn": scale } as React.CSSProperties}
      >
        <InteractiveBook
          aspect={ASPECT}
          className="pp-stage-book"
          controls={false}
          cover={cover}
          coverClassName="pp-cover-face"
          end={end}
          label="Jia Wei's passport"
          maxPageHeight={pageHeight}
          maxPageWidth={460}
          onTurn={onTurn}
          pageClassName="pp-paper"
          pages={pages}
          ref={book}
        />
        {/* The cover is pressed with a pointer. Keyboards get this button,
            which only shows while it has focus; open, the arrow keys turn. */}
        {place.open ? null : (
          <button
            className="pp-open-key"
            onClick={() => book.current?.showPage(0)}
            type="button"
          >
            Open the passport
          </button>
        )}
      </div>
    </section>
  );
}
