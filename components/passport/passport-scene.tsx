"use client";

import { ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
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

/* The stage the passport lies on: the header, the map under the book, and
   the chapters that jump through it. The map lights the pins of the stamps
   in view. */

export interface Chapter {
  label: string;
  /** The pages it covers, counted from 0 */
  pages: number[];
}

/** A page's height over its width, a passport's own proportions */
const ASPECT = 125 / 88;

/** The tallest a page may be. Shut on a wide screen, the cover fits under
    the header so it and its button show on the first screen. Open, the
    stage scrolls to the top and the spread takes the screen. Phones are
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
      const shut = wide ? clamp(Math.round(screen - top - 170), 340, 640) : 640;
      const open = clamp(screen - 200, 360, 640);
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

/** The page the identity card is printed on, counted from 0 */
const DATA_PAGE = 1;

/** How much the book must shrink to lie turned a quarter in the room it
    has: its spread stood on end must keep to the height it had and to the
    stage's width. Measured from the pages, before the turn. */
function turnScale(stage: HTMLElement) {
  const data = stage.querySelector(".pp-data")?.getBoundingClientRect();
  if (!data?.width) {
    return 1;
  }
  const notice = stage.querySelector(".pp-notice")?.getBoundingClientRect();
  const twoUp =
    notice && notice.width > 0 && Math.abs(notice.right - data.left) < 4;
  const spread = twoUp && notice ? data.right - notice.left : data.width;
  const room = stage.clientWidth - 32;
  return Math.min(1, data.height / spread, room / data.height);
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
  chapters,
}: {
  header: ReactNode;
  backdrop: ReactNode;
  cover: ReactNode;
  pages: ReactNode[];
  end: ReactNode;
  chapters: Chapter[];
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

  // Opening the book brings the whole of it, and its tabs, into view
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

  // Turned a quarter to the right, the identity page reads the right way up
  const [turn, setTurn] = useState(0);
  const dataShown = place.open && place.shown.includes(DATA_PAGE);
  useEffect(() => {
    if (!dataShown) {
      setTurn(0);
    }
  }, [dataShown]);
  const toggleTurn = () =>
    setTurn((was) => (was || !stage.current ? 0 : turnScale(stage.current)));

  const current = chapters.findIndex((chapter) =>
    chapter.pages.some((page) => place.shown.includes(page))
  );
  const lit = place.shown.map((page) => `pp-lit-${page}`);

  return (
    <div className={cn("pp-book", PASSPORT_FONTS)}>
      {header}
      <div
        className={cn("pp-stage", place.open && "pp-stage-open", lit)}
        data-turned={turn ? "" : undefined}
        ref={stage}
        style={
          turn ? ({ "--pp-turn": turn } as React.CSSProperties) : undefined
        }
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
        <nav aria-label="Passport chapters" className="pp-bar" data-book-keep>
          <button
            aria-label="Turn back a page"
            className="pp-turn"
            disabled={!place.open}
            onClick={() => book.current?.prev()}
            type="button"
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          {place.open ? (
            <ol className="pp-chapters">
              {chapters.map((chapter, i) => (
                <li key={chapter.label}>
                  <button
                    aria-current={i === current ? "page" : undefined}
                    className="pp-chapter"
                    onClick={() =>
                      book.current?.showPage(chapter.pages[0] ?? 0)
                    }
                    type="button"
                  >
                    <span className="pp-chapter-no">{i + 1}</span>
                    <span className="pp-chapter-label">{chapter.label}</span>
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <button
              className="pp-open"
              onClick={() => book.current?.showPage(0)}
              type="button"
            >
              Open the passport
            </button>
          )}
          <button
            aria-label={place.open ? "Turn the page" : "Open the passport"}
            className="pp-turn"
            disabled={place.atEnd}
            onClick={() =>
              place.open ? book.current?.next() : book.current?.showPage(0)
            }
            type="button"
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </nav>
        {dataShown && (
          <button
            aria-pressed={turn > 0}
            className="pp-turn-read"
            data-book-keep
            onClick={toggleTurn}
            type="button"
          >
            <RotateCw aria-hidden="true" />
            {turn ? "Turn it back" : "Turn to read"}
          </button>
        )}
      </div>
    </div>
  );
}
