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

/* The stage the passport lies on: the header and the map under the book.
   The book is the only control: press the cover to open it, press a page
   to turn it, and the arrow keys and Escape work while it is open. The map
   lights the pins of the stamps in view. */

/** A page's height over its width, a passport's own proportions */
const ASPECT = 125 / 88;

/** The tallest a page may be. Shut on a wide screen near the top of the
    page, the cover fits under the header so it shows on the first screen;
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

/** From here up the shut cover is fitted to the first screen */
const WIDE = 900;

const clamp = (n: number, low: number, high: number) =>
  Math.max(low, Math.min(high, n));

export function PassportScene({
  header,
  backdrop,
  cover,
  pages,
  end,
  id,
}: {
  header: ReactNode;
  backdrop: ReactNode;
  cover: ReactNode;
  pages: ReactNode[];
  end: ReactNode;
  /** The anchor the section answers to, such as "passport" on the home page */
  id?: string;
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

  // Opening the book brings the whole of it into view
  useEffect(() => {
    if (place.open && !wasOpen.current) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
      stage.current?.scrollIntoView({
        behavior: reduce.matches ? "auto" : "smooth",
        block: "start",
      });
    }
    wasOpen.current = place.open;
  }, [place.open]);
  const pageHeight = usePageHeight(stage, place.open);

  const lit = place.shown.map((page) => `pp-lit-${page}`);

  return (
    <section
      aria-label="Passport"
      className={cn("pp-book", PASSPORT_FONTS)}
      id={id}
    >
      {header}
      <div
        className={cn("pp-stage", place.open && "pp-stage-open", lit)}
        ref={stage}
      >
        <div aria-hidden="true" className="pp-stage-map">
          {backdrop}
        </div>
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
