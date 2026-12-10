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
  useLayoutEffect(() => {
    const el = stage.current;
    if (!(turned && el)) {
      return;
    }
    const measure = () => setScale(turnScale(el, twoUp));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [turned, twoUp]);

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
