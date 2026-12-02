"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  type ReactNode,
  useCallback,
  useEffect,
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

/** The tallest a page may be so the book, its tabs and some map all fit */
function usePageHeight() {
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    const measure = () =>
      setHeight(Math.max(360, Math.min(640, window.innerHeight - 200)));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  return height;
}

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
  const pageHeight = usePageHeight();

  const current = chapters.findIndex((chapter) =>
    chapter.pages.some((page) => place.shown.includes(page))
  );
  const lit = place.shown.map((page) => `pp-lit-${page}`);

  return (
    <div className={cn("pp-book", PASSPORT_FONTS)}>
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
      </div>
    </div>
  );
}
